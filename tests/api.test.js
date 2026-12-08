import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../server/app.js';
import { connectDB, disconnectDB } from '../server/config/db.js';
import { seedDatabaseIfEmpty } from '../server/services/seedData.js';

let patientToken = '';
let doctorToken = '';
let adminToken = '';
let firstDoctorId = '';
let patientUserId = '';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await connectDB();
  await seedDatabaseIfEmpty({ force: true });
}, 300000);

afterAll(async () => {
  await disconnectDB();
});

describe('HealthCare+ API Integration Tests', () => {
  it('GET /api/health returns ok status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/departments returns all 12 departments', async () => {
    const res = await request(app).get('/api/departments');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(12);
  });

  it('GET /api/doctors returns seeded doctors and supports filtering', async () => {
    const res = await request(app).get('/api/doctors?specialization=Cardiology');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    firstDoctorId = res.body.data[0]._id;
  });

  it('POST /api/auth/register blocks non-patient role escalation', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Hacker',
      email: 'hacker@test.demo',
      password: 'Password@123',
      role: 'admin',
    });
    expect(res.status).toBe(403);
  });

  it('POST /api/auth/register creates a new patient', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Patient',
      email: 'newpatient@test.demo',
      password: 'Password@123',
      phone: '9999999999',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('patient');
    expect(res.body.data.token).toBeTruthy();
  });

  it('Logs in Patient, Doctor, and Admin demo accounts', async () => {
    const [pRes, dRes, aRes] = await Promise.all([
      request(app).post('/api/auth/login').send({
        email: 'patient@healthcareplus.demo',
        password: 'Demo@1234',
      }),
      request(app).post('/api/auth/login').send({
        email: 'doctor@healthcareplus.demo',
        password: 'Demo@1234',
      }),
      request(app).post('/api/auth/login').send({
        email: 'admin@healthcareplus.demo',
        password: 'Demo@1234',
      }),
    ]);

    expect(pRes.status).toBe(200);
    expect(dRes.status).toBe(200);
    expect(aRes.status).toBe(200);

    patientToken = pRes.body.data.token;
    patientUserId = pRes.body.data.user.id;
    doctorToken = dRes.body.data.token;
    adminToken = aRes.body.data.token;
  });

  it('Enforces RBAC on admin and doctor endpoints', async () => {
    const unauth = await request(app).get('/api/admin/dashboard');
    expect(unauth.status).toBe(401);

    const forbidden = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${patientToken}`);
    expect(forbidden.status).toBe(403);

    const adminOk = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminOk.status).toBe(200);
    expect(adminOk.body.data.stats.totalDoctors).toBe(12);
  });

  it('Books an appointment and prevents duplicate slot booking', async () => {
    const date = '2026-12-25';
    const timeSlot = '09:00 AM';

    const book1 = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        doctorId: firstDoctorId,
        date,
        timeSlot,
        symptoms: 'Annual checkup',
      });

    expect(book1.status).toBe(201);
    expect(book1.body.data.appointmentCode).toMatch(/^APT-/);

    const book2 = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        doctorId: firstDoctorId,
        date,
        timeSlot,
        symptoms: 'Duplicate attempt',
      });

    expect(book2.status).toBe(409);

    // Doctor confirms appointment
    const confirmRes = await request(app)
      .patch(`/api/appointments/${book1.body.data._id}`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ status: 'confirmed', consultationNotes: 'Confirmed for 9 AM' });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.status).toBe('confirmed');
  });

  it('Allows authorized doctor to issue prescription for assigned patient', async () => {
    const res = await request(app)
      .post('/api/prescriptions')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({
        patientId: patientUserId,
        diagnosis: 'Seasonal checkup',
        medications: [
          { name: 'Vitamin C', dosage: '500mg', frequency: 'Once daily', duration: '14 days' },
        ],
      });
    expect(res.status).toBe(201);
    expect(res.body.data.prescriptionCode).toMatch(/^RX-/);
  });
});
