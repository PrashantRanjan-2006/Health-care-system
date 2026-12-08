import { MedicalRecord } from '../models/MedicalRecord.js';
import { Prescription } from '../models/Prescription.js';
import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { Patient } from '../models/Patient.js';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateUniqueCode } from '../utils/generateCode.js';
import { logActivity } from '../services/activityService.js';

async function getDoctorAuthorizedPatientIds(doctorUserId) {
  const doctor = await Doctor.findOne({ user: doctorUserId });
  if (!doctor) return { doctor: null, patientIds: [] };
  const appointments = await Appointment.find({
    doctor: doctor._id,
    status: { $in: ['pending', 'confirmed', 'completed'] },
  }).distinct('patient');
  return { doctor, patientIds: appointments.map((id) => String(id)) };
}

export const listPatients = asyncHandler(async (req, res) => {
  if (req.user.role === 'doctor') {
    const { patientIds } = await getDoctorAuthorizedPatientIds(req.user._id);
    const patients = await Patient.find({ user: { $in: patientIds } }).populate(
      'user',
      'name email phone avatar isActive'
    );
    return res.json({ success: true, count: patients.length, data: patients });
  }

  // Admin sees all patients
  const patients = await Patient.find().populate('user', 'name email phone avatar isActive');
  res.json({ success: true, count: patients.length, data: patients });
});

export const listMedicalRecords = asyncHandler(async (req, res) => {
  const { recordType, search, patientId } = req.query;
  const filter = {};

  if (req.user.role === 'patient') {
    filter.patient = req.user._id;
  } else if (req.user.role === 'doctor') {
    const { patientIds } = await getDoctorAuthorizedPatientIds(req.user._id);
    if (patientId) {
      if (!patientIds.includes(String(patientId))) {
        throw new ApiError(403, 'You are not authorized to access records for this patient.');
      }
      filter.patient = patientId;
    } else {
      filter.patient = { $in: patientIds };
    }
  } else if (patientId) {
    filter.patient = patientId;
  }

  if (recordType && recordType !== 'all') {
    filter.recordType = recordType;
  }

  let records = await MedicalRecord.find(filter)
    .populate('patient', 'name email')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
    .sort({ createdAt: -1 });

  if (search) {
    const q = search.toLowerCase();
    records = records.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.diagnosis?.toLowerCase().includes(q) ||
        r.recordType.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: records.length, data: records });
});

export const createMedicalRecord = asyncHandler(async (req, res) => {
  const { patientId, appointmentId, title, recordType, description, diagnosis, vitals } = req.body;
  let targetPatientId = req.user._id;
  let doctorId = undefined;

  if (req.user.role === 'doctor') {
    if (!patientId) {
      throw new ApiError(400, 'patientId is required when creating a medical record.');
    }
    const { doctor, patientIds } = await getDoctorAuthorizedPatientIds(req.user._id);
    if (!patientIds.includes(String(patientId))) {
      throw new ApiError(403, 'You are only authorized to add records for your assigned patients.');
    }
    targetPatientId = patientId;
    doctorId = doctor._id;
  } else if (req.user.role === 'admin' && patientId) {
    targetPatientId = patientId;
  }

  let fileMeta = {};
  if (req.file) {
    const allowedMimes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
    if (!allowedMimes.includes(req.file.mimetype)) {
      throw new ApiError(400, 'Only PDF, PNG, JPG, and WEBP files are allowed.');
    }
    const base64 = req.file.buffer.toString('base64');
    fileMeta = {
      fileName: req.file.originalname,
      fileMimeType: req.file.mimetype,
      fileSize: req.file.size,
      fileDataUrl: `data:${req.file.mimetype};base64,${base64}`,
    };
  }

  const record = await MedicalRecord.create({
    patient: targetPatientId,
    doctor: doctorId,
    appointment: appointmentId || undefined,
    title,
    recordType: recordType || 'Lab Report',
    description: description || '',
    diagnosis: diagnosis || '',
    vitals: vitals ? (typeof vitals === 'string' ? JSON.parse(vitals) : vitals) : {},
    ...fileMeta,
    uploadedBy: req.user._id,
    isDemo: true,
  });

  await Notification.create({
    user: targetPatientId,
    title: 'New Medical Record Added',
    message: `A new record "${title}" has been added to your health profile.`,
    type: 'record',
    link: '/dashboard/patient',
  });

  await logActivity({
    actor: req.user,
    action: 'MEDICAL_RECORD_CREATED',
    targetType: 'MedicalRecord',
    targetId: record._id,
    details: title,
    req,
  });

  res.status(201).json({
    success: true,
    message: 'Medical record saved successfully.',
    data: record,
  });
});

export const listPrescriptions = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = {};

  if (req.user.role === 'patient') {
    filter.patient = req.user._id;
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.json({ success: true, count: 0, data: [] });
    filter.doctor = doctor._id;
  }

  let prescriptions = await Prescription.find(filter)
    .populate('patient', 'name email phone')
    .populate({
      path: 'doctor',
      populate: [
        { path: 'user', select: 'name email' },
        { path: 'hospital', select: 'name city address phone' },
      ],
    })
    .sort({ createdAt: -1 });

  if (search) {
    const q = search.toLowerCase();
    prescriptions = prescriptions.filter(
      (p) =>
        p.prescriptionCode.toLowerCase().includes(q) ||
        p.diagnosis.toLowerCase().includes(q) ||
        p.patient?.name?.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: prescriptions.length, data: prescriptions });
});

export const createPrescription = asyncHandler(async (req, res) => {
  const { patientId, appointmentId, diagnosis, medications, advice, followUpDate } = req.body;

  const { doctor, patientIds } = await getDoctorAuthorizedPatientIds(req.user._id);
  if (!doctor) {
    throw new ApiError(404, 'Doctor profile not found.');
  }
  if (!patientIds.includes(String(patientId))) {
    throw new ApiError(
      403,
      'You can only issue prescriptions for patients who have an active or completed appointment with you.'
    );
  }

  const prescription = await Prescription.create({
    prescriptionCode: generateUniqueCode('RX'),
    patient: patientId,
    doctor: doctor._id,
    appointment: appointmentId || undefined,
    diagnosis,
    medications,
    advice: advice || '',
    followUpDate: followUpDate || '',
    isDemo: true,
  });

  await Notification.create({
    user: patientId,
    title: 'New Prescription Issued',
    message: `Prescription ${prescription.prescriptionCode} has been issued for "${diagnosis}".`,
    type: 'prescription',
    link: '/dashboard/patient',
  });

  await logActivity({
    actor: req.user,
    action: 'PRESCRIPTION_CREATED',
    targetType: 'Prescription',
    targetId: prescription._id,
    details: prescription.prescriptionCode,
    req,
  });

  const populated = await Prescription.findById(prescription._id)
    .populate('patient', 'name email phone')
    .populate({
      path: 'doctor',
      populate: [
        { path: 'user', select: 'name email' },
        { path: 'hospital', select: 'name city address phone' },
      ],
    });

  res.status(201).json({
    success: true,
    message: 'Prescription created successfully.',
    data: populated,
  });
});
