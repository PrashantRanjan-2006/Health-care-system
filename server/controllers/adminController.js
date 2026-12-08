import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Doctor } from '../models/Doctor.js';
import { Administrator } from '../models/Administrator.js';
import { Hospital } from '../models/Hospital.js';
import { Department } from '../models/Department.js';
import { Appointment } from '../models/Appointment.js';
import { Feedback } from '../models/Feedback.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../services/activityService.js';

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalPatients,
    totalDoctors,
    totalHospitals,
    totalAppointments,
    pendingDoctors,
    appointmentsByStatus,
    appointmentsByDepartment,
    recentLogs,
  ] = await Promise.all([
    User.countDocuments({ role: 'patient' }),
    Doctor.countDocuments(),
    Hospital.countDocuments({ isActive: true }),
    Appointment.countDocuments(),
    Doctor.countDocuments({ isApproved: false }),
    Appointment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Appointment.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    ActivityLog.find().sort({ createdAt: -1 }).limit(20),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalPatients,
        totalDoctors,
        totalHospitals,
        totalAppointments,
        pendingDoctors,
      },
      appointmentsByStatus: appointmentsByStatus.map((s) => ({
        status: s._id,
        count: s.count,
      })),
      appointmentsByDepartment: appointmentsByDepartment.map((d) => ({
        department: d._id || 'General',
        count: d.count,
      })),
      recentLogs,
    },
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { role, search, status } = req.query;
  const filter = {};
  if (role && role !== 'all') filter.role = role;
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;

  let users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 });
  if (search) {
    const q = search.toLowerCase();
    users = users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: users.length, data: users });
});

export const toggleUserActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot deactivate your own administrator account.');
  }

  user.isActive = !user.isActive;
  await user.save();

  await logActivity({
    actor: req.user,
    action: user.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
    targetType: 'User',
    targetId: user._id,
    details: user.email,
    req,
  });

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
    data: { id: user._id, isActive: user.isActive },
  });
});

export const listAllDoctorsAdmin = asyncHandler(async (_req, res) => {
  const doctors = await Doctor.find()
    .populate('user', 'name email phone isActive')
    .populate('hospital', 'name city')
    .sort({ isApproved: 1, createdAt: -1 });
  res.json({ success: true, data: doctors });
});

export const approveDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('user', 'name email');
  if (!doctor) throw new ApiError(404, 'Doctor not found.');

  doctor.isApproved = req.body.isApproved !== undefined ? Boolean(req.body.isApproved) : true;
  await doctor.save();

  await logActivity({
    actor: req.user,
    action: doctor.isApproved ? 'DOCTOR_APPROVED' : 'DOCTOR_REVOKED',
    targetType: 'Doctor',
    targetId: doctor._id,
    details: doctor.user?.email || '',
    req,
  });

  res.json({
    success: true,
    message: `Doctor ${doctor.isApproved ? 'approved' : 'unapproved'} successfully.`,
    data: doctor,
  });
});

export const provisionStaffUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, specialization, qualifications, experienceYears, consultationFee, location, hospitalId } = req.body;

  if (!['doctor', 'admin'].includes(role)) {
    throw new ApiError(400, 'Role must be doctor or admin.');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    throw new ApiError(409, 'Email is already registered.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash,
    role,
    phone: phone || '',
    isActive: true,
    isVerified: true,
  });

  if (role === 'doctor') {
    await Doctor.create({
      user: user._id,
      specialization: specialization || 'General Medicine',
      qualifications: qualifications || 'MBBS, MD',
      experienceYears: Number(experienceYears) || 5,
      consultationFee: Number(consultationFee) || 500,
      location: location || 'Hyderabad',
      hospital: hospitalId || undefined,
      isApproved: true,
    });
  } else {
    await Administrator.create({
      user: user._id,
      department: 'System Administration',
      accessLevel: 'operations_admin',
    });
  }

  await logActivity({
    actor: req.user,
    action: 'STAFF_PROVISIONED',
    targetType: 'User',
    targetId: user._id,
    details: `Provisioned ${role}: ${user.email}`,
    req,
  });

  res.status(201).json({
    success: true,
    message: `${role} account created successfully.`,
    data: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

export const createHospital = asyncHandler(async (req, res) => {
  const hospital = await Hospital.create(req.body);
  await logActivity({
    actor: req.user,
    action: 'HOSPITAL_CREATED',
    targetType: 'Hospital',
    targetId: hospital._id,
    details: hospital.name,
    req,
  });
  res.status(201).json({ success: true, data: hospital });
});

export const deleteHospital = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findByIdAndDelete(req.params.id);
  if (!hospital) throw new ApiError(404, 'Hospital not found.');
  await logActivity({
    actor: req.user,
    action: 'HOSPITAL_DELETED',
    targetType: 'Hospital',
    targetId: req.params.id,
    details: hospital.name,
    req,
  });
  res.json({ success: true, message: 'Hospital removed.' });
});

export const createDepartment = asyncHandler(async (req, res) => {
  const { name, description, icon } = req.body;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const dept = await Department.create({ name, slug, description, icon: icon || 'Stethoscope' });
  res.status(201).json({ success: true, data: dept });
});

export const listFeedbackAdmin = asyncHandler(async (_req, res) => {
  const items = await Feedback.find().sort({ createdAt: -1 });
  res.json({ success: true, data: items });
});

export const updateFeedbackStatus = asyncHandler(async (req, res) => {
  const item = await Feedback.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, adminNotes: req.body.adminNotes || '' },
    { new: true }
  );
  if (!item) throw new ApiError(404, 'Feedback entry not found.');
  res.json({ success: true, data: item });
});
