import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateUniqueCode } from '../utils/generateCode.js';
import { logActivity } from '../services/activityService.js';

export const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, type = 'in-person', symptoms = '', notes = '' } = req.body;

  const doctor = await Doctor.findById(doctorId).populate('user', 'name email');
  if (!doctor || !doctor.isApproved) {
    throw new ApiError(404, 'Selected doctor is not available.');
  }

  // Check duplicate active booking
  const conflict = await Appointment.findOne({
    doctor: doctor._id,
    date,
    timeSlot,
    status: { $in: ['pending', 'confirmed'] },
  });

  if (conflict) {
    throw new ApiError(
      409,
      'This time slot is already booked. Please choose another available slot.'
    );
  }

  const appointment = await Appointment.create({
    appointmentCode: generateUniqueCode('APT'),
    patient: req.user._id,
    doctor: doctor._id,
    hospital: doctor.hospital || undefined,
    department: doctor.specialization,
    date,
    timeSlot,
    type,
    status: 'pending',
    symptoms,
    notes,
    fee: doctor.consultationFee,
  });

  await Notification.insertMany([
    {
      user: req.user._id,
      title: 'Appointment Requested',
      message: `Your appointment (${appointment.appointmentCode}) with Dr. ${doctor.user.name} on ${date} at ${timeSlot} is pending confirmation.`,
      type: 'appointment',
      link: '/dashboard/patient',
    },
    {
      user: doctor.user._id,
      title: 'New Appointment Request',
      message: `${req.user.name} requested an appointment (${appointment.appointmentCode}) on ${date} at ${timeSlot}.`,
      type: 'appointment',
      link: '/dashboard/doctor',
    },
  ]);

  await logActivity({
    actor: req.user,
    action: 'APPOINTMENT_CREATED',
    targetType: 'Appointment',
    targetId: appointment._id,
    details: `Booked ${appointment.appointmentCode} with Dr. ${doctor.user.name}`,
    req,
  });

  const populated = await Appointment.findById(appointment._id)
    .populate('patient', 'name email phone')
    .populate({
      path: 'doctor',
      populate: [
        { path: 'user', select: 'name email avatar' },
        { path: 'hospital', select: 'name city address' },
      ],
    });

  res.status(201).json({
    success: true,
    message: 'Appointment booked successfully.',
    data: populated,
  });
});

export const listAppointments = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (req.user.role === 'patient') {
    filter.patient = req.user._id;
  } else if (req.user.role === 'doctor') {
    const doctorProfile = await Doctor.findOne({ user: req.user._id });
    if (!doctorProfile) {
      return res.json({ success: true, count: 0, data: [] });
    }
    filter.doctor = doctorProfile._id;
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  let appointments = await Appointment.find(filter)
    .populate('patient', 'name email phone avatar')
    .populate({
      path: 'doctor',
      populate: [
        { path: 'user', select: 'name email avatar' },
        { path: 'hospital', select: 'name city address' },
      ],
    })
    .sort({ date: -1, createdAt: -1 });

  if (search) {
    const q = search.toLowerCase();
    appointments = appointments.filter(
      (a) =>
        a.appointmentCode.toLowerCase().includes(q) ||
        a.patient?.name?.toLowerCase().includes(q) ||
        a.doctor?.user?.name?.toLowerCase().includes(q) ||
        a.department?.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    count: appointments.length,
    data: appointments,
  });
});

export const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('patient', 'name email phone')
    .populate({
      path: 'doctor',
      populate: [
        { path: 'user', select: 'name email avatar' },
        { path: 'hospital', select: 'name city address' },
      ],
    });

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found.');
  }

  const isPatientOwner = String(appointment.patient._id) === String(req.user._id);
  const isDoctorOwner = String(appointment.doctor?.user?._id) === String(req.user._id);

  if (req.user.role !== 'admin' && !isPatientOwner && !isDoctorOwner) {
    throw new ApiError(403, 'You are not authorized to view this appointment.');
  }

  res.json({ success: true, data: appointment });
});

export const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id).populate({
    path: 'doctor',
    populate: { path: 'user', select: 'name' },
  });

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found.');
  }

  const isPatientOwner = String(appointment.patient) === String(req.user._id);
  const isDoctorOwner = String(appointment.doctor?.user?._id) === String(req.user._id);

  if (req.user.role !== 'admin' && !isPatientOwner && !isDoctorOwner) {
    throw new ApiError(403, 'You are not authorized to modify this appointment.');
  }

  const { status, date, timeSlot, consultationNotes, notes } = req.body;

  // Role-based transition checks
  if (req.user.role === 'patient') {
    if (status && status !== 'cancelled') {
      throw new ApiError(403, 'Patients can only cancel or reschedule appointments.');
    }
    if (status === 'cancelled') {
      appointment.status = 'cancelled';
    }
    if ((date && date !== appointment.date) || (timeSlot && timeSlot !== appointment.timeSlot)) {
      const nextDate = date || appointment.date;
      const nextSlot = timeSlot || appointment.timeSlot;
      const conflict = await Appointment.findOne({
        _id: { $ne: appointment._id },
        doctor: appointment.doctor._id,
        date: nextDate,
        timeSlot: nextSlot,
        status: { $in: ['pending', 'confirmed'] },
      });
      if (conflict) {
        throw new ApiError(409, 'Selected reschedule time slot is already booked.');
      }
      appointment.date = nextDate;
      appointment.timeSlot = nextSlot;
      appointment.status = 'pending';
    }
    if (notes !== undefined) appointment.notes = notes;
  } else {
    // Doctor or Admin
    if (status) {
      if (!['pending', 'confirmed', 'completed', 'cancelled', 'rejected'].includes(status)) {
        throw new ApiError(400, 'Invalid appointment status.');
      }
      appointment.status = status;
    }
    if (consultationNotes !== undefined) {
      appointment.consultationNotes = consultationNotes;
    }
  }

  await appointment.save();

  await Notification.create({
    user: appointment.patient,
    title: 'Appointment Updated',
    message: `Appointment ${appointment.appointmentCode} status is now "${appointment.status}".`,
    type: 'appointment',
    link: '/dashboard/patient',
  });

  await logActivity({
    actor: req.user,
    action: 'APPOINTMENT_UPDATED',
    targetType: 'Appointment',
    targetId: appointment._id,
    details: `Status set to ${appointment.status}`,
    req,
  });

  res.json({
    success: true,
    message: 'Appointment updated successfully.',
    data: appointment,
  });
});
