import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Patient } from '../models/Patient.js';
import { Doctor } from '../models/Doctor.js';
import { Administrator } from '../models/Administrator.js';
import { Hospital } from '../models/Hospital.js';
import { Department } from '../models/Department.js';
import { Appointment } from '../models/Appointment.js';
import { MedicalRecord } from '../models/MedicalRecord.js';
import { Prescription } from '../models/Prescription.js';
import { Notification } from '../models/Notification.js';
import { Feedback } from '../models/Feedback.js';
import { ActivityLog } from '../models/ActivityLog.js';

const DEPARTMENTS_DATA = [
  { name: 'Cardiology', slug: 'cardiology', icon: 'HeartPulse', description: 'Comprehensive heart care, ECG diagnostics, hypertension, and preventive cardiology.' },
  { name: 'Neurology', slug: 'neurology', icon: 'Brain', description: 'Diagnosis and management of migraines, epilepsy, stroke recovery, and nerve disorders.' },
  { name: 'Orthopedics', slug: 'orthopedics', icon: 'Bone', description: 'Joint replacement, sports injury rehabilitation, spine care, and fracture management.' },
  { name: 'Dermatology', slug: 'dermatology', icon: 'Sparkles', description: 'Clinical skin, hair, and nail treatments, allergy testing, and dermatologic care.' },
  { name: 'Pediatrics', slug: 'pediatrics', icon: 'Baby', description: 'Compassionate infant, child, and adolescent wellness, immunizations, and growth tracking.' },
  { name: 'Dentistry', slug: 'dentistry', icon: 'Smile', description: 'Preventive dental care, restorative dentistry, orthodontics, and oral hygiene.' },
  { name: 'General Medicine', slug: 'general-medicine', icon: 'Stethoscope', description: 'Primary care, fever & infection management, chronic disease monitoring, and health checkups.' },
  { name: 'Gynecology', slug: 'gynecology', icon: 'HeartHandshake', description: 'Women’s reproductive health, prenatal guidance, and hormonal wellness.' },
  { name: 'Ophthalmology', slug: 'ophthalmology', icon: 'Eye', description: 'Vision screening, cataract evaluation, glaucoma care, and retinal diagnostics.' },
  { name: 'Psychiatry', slug: 'psychiatry', icon: 'Activity', description: 'Confidential mental health support, stress management, and behavioral therapy.' },
  { name: 'ENT', slug: 'ent', icon: 'Ear', description: 'Ear, nose, and throat care including sinusitis, hearing assessment, and voice disorders.' },
  { name: 'Physiotherapy', slug: 'physiotherapy', icon: 'Dumbbell', description: 'Post-operative mobility recovery, posture correction, and pain management therapy.' },
];

const HOSPITALS_DATA = [
  {
    name: 'HealthCare+ Jubilee Hills Medical Center (Demo)',
    type: 'Multi-Specialty',
    address: 'Road No. 36, Jubilee Hills',
    city: 'Hyderabad',
    state: 'Telangana',
    phone: '+91-40-5550-0101',
    emergencyPhone: '+91-40-5550-0911',
    email: 'jubilee@healthcareplus.demo',
    coordinates: { lat: 17.4326, lng: 78.4071 },
    departments: ['Cardiology', 'Neurology', 'Orthopedics', 'General Medicine', 'Emergency'],
    bedsAvailable: 42,
    hasEmergency: true,
    isDemoData: true,
    rating: 4.9,
  },
  {
    name: 'HealthCare+ Banjara Heart & Care Institute (Demo)',
    type: 'Specialty Clinic',
    address: 'Road No. 12, Banjara Hills',
    city: 'Hyderabad',
    state: 'Telangana',
    phone: '+91-40-5550-0102',
    emergencyPhone: '+91-40-5550-0912',
    email: 'banjara@healthcareplus.demo',
    coordinates: { lat: 17.4156, lng: 78.4347 },
    departments: ['Cardiology', 'Dermatology', 'Ophthalmology', 'ENT'],
    bedsAvailable: 28,
    hasEmergency: true,
    isDemoData: true,
    rating: 4.8,
  },
  {
    name: 'HealthCare+ Indiranagar Wellness Hospital (Demo)',
    type: 'General Hospital',
    address: '100 Feet Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    phone: '+91-80-5550-0201',
    emergencyPhone: '+91-80-5550-0921',
    email: 'indiranagar@healthcareplus.demo',
    coordinates: { lat: 12.9784, lng: 77.6408 },
    departments: ['Pediatrics', 'Gynecology', 'Dentistry', 'Physiotherapy'],
    bedsAvailable: 35,
    hasEmergency: true,
    isDemoData: true,
    rating: 4.7,
  },
  {
    name: 'HealthCare+ Bandra Metropolitan Clinic (Demo)',
    type: 'Multi-Specialty',
    address: 'Linking Road, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    phone: '+91-22-5550-0301',
    emergencyPhone: '+91-22-5550-0931',
    email: 'bandra@healthcareplus.demo',
    coordinates: { lat: 19.0596, lng: 72.8295 },
    departments: ['Neurology', 'Psychiatry', 'General Medicine', 'Cardiology'],
    bedsAvailable: 50,
    hasEmergency: true,
    isDemoData: true,
    rating: 4.8,
  },
  {
    name: 'HealthCare+ Adyar Family Care Center (Demo)',
    type: 'General Hospital',
    address: 'LB Road, Adyar',
    city: 'Chennai',
    state: 'Tamil Nadu',
    phone: '+91-44-5550-0401',
    emergencyPhone: '+91-44-5550-0941',
    email: 'adyar@healthcareplus.demo',
    coordinates: { lat: 13.0012, lng: 80.2565 },
    departments: ['Orthopedics', 'Physiotherapy', 'Pediatrics', 'ENT'],
    bedsAvailable: 22,
    hasEmergency: true,
    isDemoData: true,
    rating: 4.6,
  },
];

const DOCTORS_SEED = [
  {
    name: 'Dr. Ananya Sharma',
    email: 'doctor@healthcareplus.demo',
    specialization: 'Cardiology',
    qualifications: 'MBBS, MD, DM (Cardiology)',
    experienceYears: 14,
    consultationFee: 800,
    location: 'Hyderabad',
    languages: ['English', 'Hindi', 'Telugu'],
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80',
    bio: 'Senior interventional cardiologist specializing in preventive heart care, echocardiography, and hypertension management.',
    rating: 4.9,
  },
  {
    name: 'Dr. Vikram Rao',
    email: 'vikram.rao@healthcareplus.demo',
    specialization: 'Neurology',
    qualifications: 'MBBS, MD, DM (Neurology)',
    experienceYears: 11,
    consultationFee: 750,
    location: 'Hyderabad',
    languages: ['English', 'Telugu', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80',
    bio: 'Neurologist focused on migraine protocols, neuro-rehabilitation, and movement disorder care.',
    rating: 4.8,
  },
  {
    name: 'Dr. Arjun Mehta',
    email: 'arjun.mehta@healthcareplus.demo',
    specialization: 'Orthopedics',
    qualifications: 'MBBS, MS (Orthopedics)',
    experienceYears: 12,
    consultationFee: 700,
    location: 'Bengaluru',
    languages: ['English', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    bio: 'Specialist in arthroscopy, sports injuries, and minimally invasive joint preservation.',
    rating: 4.8,
  },
  {
    name: 'Dr. Meera Nair',
    email: 'meera.nair@healthcareplus.demo',
    specialization: 'Dermatology',
    qualifications: 'MBBS, MD (DVL)',
    experienceYears: 8,
    consultationFee: 600,
    location: 'Hyderabad',
    languages: ['English', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80',
    bio: 'Clinical dermatologist treating eczema, acne, hair disorders, and allergic skin conditions.',
    rating: 4.9,
  },
  {
    name: 'Dr. Kavitha Reddy',
    email: 'kavitha.reddy@healthcareplus.demo',
    specialization: 'Pediatrics',
    qualifications: 'MBBS, MD (Pediatrics)',
    experienceYears: 10,
    consultationFee: 550,
    location: 'Hyderabad',
    languages: ['English', 'Telugu', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=400&q=80',
    bio: 'Pediatrician dedicated to childhood nutrition, immunization schedules, and developmental milestones.',
    rating: 4.9,
  },
  {
    name: 'Dr. Rohan Kapoor',
    email: 'rohan.kapoor@healthcareplus.demo',
    specialization: 'Dentistry',
    qualifications: 'BDS, MDS (Prosthodontics)',
    experienceYears: 9,
    consultationFee: 500,
    location: 'Mumbai',
    languages: ['English', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80',
    bio: 'Restorative and cosmetic dental specialist focused on pain-free dental care.',
    rating: 4.7,
  },
  {
    name: 'Dr. Suresh Kulkarni',
    email: 'suresh.kulkarni@healthcareplus.demo',
    specialization: 'General Medicine',
    qualifications: 'MBBS, MD (Internal Medicine)',
    experienceYears: 16,
    consultationFee: 450,
    location: 'Bengaluru',
    languages: ['English', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=400&q=80',
    bio: 'Internal medicine physician managing diabetes, thyroid care, and preventive adult health.',
    rating: 4.8,
  },
  {
    name: 'Dr. Priya Iyer',
    email: 'priya.iyer@healthcareplus.demo',
    specialization: 'Gynecology',
    qualifications: 'MBBS, MS (OBG)',
    experienceYears: 13,
    consultationFee: 700,
    location: 'Chennai',
    languages: ['English', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&q=80',
    bio: 'Obstetrician and gynecologist providing holistic prenatal and women’s wellness care.',
    rating: 4.9,
  },
  {
    name: 'Dr. Siddharth Verma',
    email: 'siddharth.verma@healthcareplus.demo',
    specialization: 'Ophthalmology',
    qualifications: 'MBBS, MS (Ophthalmology)',
    experienceYears: 7,
    consultationFee: 550,
    location: 'Mumbai',
    languages: ['English', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80',
    bio: 'Comprehensive eye care specialist for vision correction, glaucoma, and diabetic eye screening.',
    rating: 4.7,
  },
  {
    name: 'Dr. Nandini Bose',
    email: 'nandini.bose@healthcareplus.demo',
    specialization: 'Psychiatry',
    qualifications: 'MBBS, MD (Psychiatry)',
    experienceYears: 10,
    consultationFee: 850,
    location: 'Mumbai',
    languages: ['English', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    bio: 'Compassionate psychiatrist specializing in anxiety, sleep disorders, and cognitive wellness.',
    rating: 4.9,
  },
  {
    name: 'Dr. Karthik Subramanian',
    email: 'karthik.s@healthcareplus.demo',
    specialization: 'ENT',
    qualifications: 'MBBS, MS (ENT)',
    experienceYears: 9,
    consultationFee: 550,
    location: 'Chennai',
    languages: ['English', 'Telugu'],
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80',
    bio: 'ENT surgeon treating chronic sinusitis, hearing loss, and pediatric tonsil care.',
    rating: 4.6,
  },
  {
    name: 'Dr. Sneha Deshmukh',
    email: 'sneha.deshmukh@healthcareplus.demo',
    specialization: 'Physiotherapy',
    qualifications: 'BPT, MPT (Musculoskeletal)',
    experienceYears: 6,
    consultationFee: 400,
    location: 'Bengaluru',
    languages: ['English', 'Hindi'],
    avatar: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80',
    bio: 'Physiotherapist focused on spine ergonomics, post-ACL rehabilitation, and mobility recovery.',
    rating: 4.8,
  },
];

const WEEK_SLOTS = [
  { day: 'Mon', slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'] },
  { day: 'Tue', slots: ['09:30 AM', '10:30 AM', '11:30 AM', '03:00 PM', '04:30 PM'] },
  { day: 'Wed', slots: ['09:00 AM', '10:00 AM', '02:00 PM', '03:00 PM', '05:00 PM'] },
  { day: 'Thu', slots: ['09:30 AM', '11:00 AM', '02:30 PM', '04:00 PM', '05:00 PM'] },
  { day: 'Fri', slots: ['09:00 AM', '10:30 AM', '11:30 AM', '02:00 PM', '04:30 PM'] },
  { day: 'Sat', slots: ['10:00 AM', '11:00 AM', '12:00 PM'] },
];

export async function seedDatabaseIfEmpty({ force = false } = {}) {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !force) {
    return { seeded: false, reason: 'Database already contains data' };
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Patient.deleteMany({}),
      Doctor.deleteMany({}),
      Administrator.deleteMany({}),
      Hospital.deleteMany({}),
      Department.deleteMany({}),
      Appointment.deleteMany({}),
      MedicalRecord.deleteMany({}),
      Prescription.deleteMany({}),
      Notification.deleteMany({}),
      Feedback.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);
  }

  const departments = await Department.insertMany(DEPARTMENTS_DATA);
  const deptMap = new Map(departments.map((d) => [d.name, d._id]));

  const hospitals = await Hospital.insertMany(HOSPITALS_DATA);

  const demoPasswordHash = await bcrypt.hash('Demo@1234', 12);

  // Admin account
  const adminUser = await User.create({
    name: 'Admin Coordinator',
    email: 'admin@healthcareplus.demo',
    passwordHash: demoPasswordHash,
    role: 'admin',
    phone: '+91-40-5550-0001',
    isActive: true,
    isVerified: true,
  });
  await Administrator.create({
    user: adminUser._id,
    department: 'Platform Operations',
    accessLevel: 'super_admin',
  });

  // Patient account
  const patientUser = await User.create({
    name: 'Rahul Verma',
    email: 'patient@healthcareplus.demo',
    passwordHash: demoPasswordHash,
    role: 'patient',
    phone: '+91-98480-12345',
    isActive: true,
    isVerified: true,
  });
  await Patient.create({
    user: patientUser._id,
    dateOfBirth: new Date('1994-06-15'),
    gender: 'male',
    bloodGroup: 'O+',
    heightCm: 175,
    weightKg: 72,
    allergies: ['Penicillin (Demo)'],
    chronicConditions: ['Mild Seasonal Allergic Rhinitis (Demo)'],
    emergencyContact: {
      name: 'Suman Verma',
      relation: 'Spouse',
      phone: '+91-98480-54321',
    },
    address: {
      street: '14-2 Madhapur Main Rd',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500081',
    },
  });

  // Create doctors
  const createdDoctors = [];
  for (let i = 0; i < DOCTORS_SEED.length; i++) {
    const doc = DOCTORS_SEED[i];
    const docUser = await User.create({
      name: doc.name,
      email: doc.email,
      passwordHash: demoPasswordHash,
      role: 'doctor',
      phone: `+91-90000-100${String(i).padStart(2, '0')}`,
      avatar: doc.avatar,
      isActive: true,
      isVerified: true,
    });

    const hospital = hospitals[i % hospitals.length];
    const doctorDoc = await Doctor.create({
      user: docUser._id,
      specialization: doc.specialization,
      department: deptMap.get(doc.specialization),
      hospital: hospital._id,
      experienceYears: doc.experienceYears,
      qualifications: doc.qualifications,
      consultationFee: doc.consultationFee,
      bio: doc.bio,
      languages: doc.languages,
      location: doc.location,
      availability: WEEK_SLOTS,
      isAvailableToday: true,
      isApproved: true,
      licenseNumber: `MED-DEMO-${202600 + i}`,
      rating: doc.rating,
      reviewCount: 28 + i * 5,
    });
    createdDoctors.push(doctorDoc);
  }

  // Favorite doctor for demo patient
  patientUser.favoriteDoctors = [createdDoctors[0]._id, createdDoctors[1]._id];
  await patientUser.save();

  const todayStr = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const lastWeek = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  const apt1 = await Appointment.create({
    appointmentCode: 'APT-DEMO-1001',
    patient: patientUser._id,
    doctor: createdDoctors[0]._id,
    hospital: hospitals[0]._id,
    department: 'Cardiology',
    date: tomorrow,
    timeSlot: '10:00 AM',
    type: 'in-person',
    status: 'confirmed',
    symptoms: 'Routine annual cardiac wellness screening (Demo)',
    fee: createdDoctors[0].consultationFee,
  });

  const apt2 = await Appointment.create({
    appointmentCode: 'APT-DEMO-1002',
    patient: patientUser._id,
    doctor: createdDoctors[1]._id,
    hospital: hospitals[0]._id,
    department: 'Neurology',
    date: todayStr,
    timeSlot: '04:00 PM',
    type: 'video',
    status: 'pending',
    symptoms: 'Occasional tension headache follow-up (Demo)',
    fee: createdDoctors[1].consultationFee,
  });

  const apt3 = await Appointment.create({
    appointmentCode: 'APT-DEMO-1000',
    patient: patientUser._id,
    doctor: createdDoctors[0]._id,
    hospital: hospitals[0]._id,
    department: 'Cardiology',
    date: lastWeek,
    timeSlot: '11:00 AM',
    type: 'in-person',
    status: 'completed',
    symptoms: 'Baseline blood pressure & lipid check (Demo)',
    consultationNotes: 'Vitals stable. Continue brisk walking 30 mins daily.',
    fee: createdDoctors[0].consultationFee,
  });

  await MedicalRecord.create({
    patient: patientUser._id,
    doctor: createdDoctors[0]._id,
    appointment: apt3._id,
    title: 'Comprehensive Lipid & ECG Screening (Demo)',
    recordType: 'Lab Report',
    description: 'Fictional demonstration report showing normal sinus rhythm and healthy lipid profile.',
    diagnosis: 'Normal Cardiovascular Screening',
    vitals: {
      bloodPressure: '118/76 mmHg',
      heartRate: '72 bpm',
      temperature: '98.4 °F',
      oxygenLevel: '99%',
    },
    uploadedBy: createdDoctors[0].user,
    isDemo: true,
  });

  await Prescription.create({
    prescriptionCode: 'RX-DEMO-202601',
    patient: patientUser._id,
    doctor: createdDoctors[0]._id,
    appointment: apt3._id,
    diagnosis: 'Preventive Wellness & Vitamin D Support (Demo)',
    medications: [
      {
        name: 'Cholecalciferol (Vitamin D3)',
        dosage: '60,000 IU',
        frequency: 'Once weekly',
        duration: '8 weeks',
        instructions: 'Take after breakfast with water (Demo sample)',
      },
      {
        name: 'Omega-3 Fish Oil',
        dosage: '1000 mg',
        frequency: 'Once daily',
        duration: '30 days',
        instructions: 'Take after dinner (Demo sample)',
      },
    ],
    advice: 'Maintain hydration, 30 minutes daily cardio, and low-sodium balanced meals.',
    followUpDate: tomorrow,
    isDemo: true,
  });

  await Notification.insertMany([
    {
      user: patientUser._id,
      title: 'Appointment Confirmed',
      message: `Your appointment ${apt1.appointmentCode} with Dr. Ananya Sharma is confirmed for ${tomorrow} at 10:00 AM.`,
      type: 'appointment',
      link: '/dashboard/patient',
    },
    {
      user: patientUser._id,
      title: 'Prescription Available',
      message: 'Prescription RX-DEMO-202601 is ready for PDF download.',
      type: 'prescription',
      link: '/dashboard/patient',
    },
  ]);

  await Feedback.create({
    user: patientUser._id,
    name: 'Rahul Verma',
    email: 'patient@healthcareplus.demo',
    subject: 'Smooth booking experience',
    message: 'Sample feedback: Booking an appointment and downloading the prescription PDF was super fast.',
    rating: 5,
    status: 'reviewed',
  });

  await ActivityLog.create({
    actor: adminUser._id,
    actorEmail: adminUser.email,
    actorRole: 'admin',
    action: 'SYSTEM_SEEDED',
    targetType: 'System',
    details: 'Initialized HealthCare+ demonstration dataset',
  });

  return { seeded: true, doctors: createdDoctors.length, hospitals: hospitals.length };
}
