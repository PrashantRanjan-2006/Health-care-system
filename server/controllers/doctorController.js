import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const DEFAULT_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const listDoctors = asyncHandler(async (req, res) => {
  const {
    search = '',
    specialization = '',
    location = '',
    maxFee = '',
    minExperience = '',
    availableToday = '',
  } = req.query;

  const filter = { isApproved: true };
  if (specialization) {
    filter.specialization = { $regex: specialization, $options: 'i' };
  }
  if (location) {
    filter.location = { $regex: location, $options: 'i' };
  }
  if (maxFee) {
    filter.consultationFee = { $lte: Number(maxFee) };
  }
  if (minExperience) {
    filter.experienceYears = { $gte: Number(minExperience) };
  }
  if (availableToday === 'true') {
    filter.isAvailableToday = true;
  }

  let doctors = await Doctor.find(filter)
    .populate('user', 'name email phone avatar isActive')
    .populate('hospital', 'name city address phone')
    .populate('department', 'name slug icon')
    .sort({ rating: -1, experienceYears: -1 });

  doctors = doctors.filter((d) => d.user && d.user.isActive);

  if (search) {
    const q = search.toLowerCase();
    doctors = doctors.filter(
      (d) =>
        d.user.name.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        d.qualifications.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    count: doctors.length,
    data: doctors,
  });
});

export const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id)
    .populate('user', 'name email phone avatar')
    .populate('hospital', 'name city address phone coordinates')
    .populate('department', 'name slug description');

  if (!doctor) {
    throw new ApiError(404, 'Doctor not found.');
  }

  res.json({ success: true, data: doctor });
});

export const getDoctorAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date } = req.query;

  const doctor = await Doctor.findById(id);
  if (!doctor) {
    throw new ApiError(404, 'Doctor not found.');
  }

  const targetDate = date || new Date().toISOString().slice(0, 10);
  const parsedDate = new Date(`${targetDate}T00:00:00`);
  const dayName = WEEKDAYS[parsedDate.getDay()];

  const daySchedule = doctor.availability?.find((a) => a.day === dayName);
  const configuredSlots =
    daySchedule && daySchedule.slots.length > 0 ? daySchedule.slots : DEFAULT_SLOTS;

  const existingBookings = await Appointment.find({
    doctor: doctor._id,
    date: targetDate,
    status: { $in: ['pending', 'confirmed'] },
  }).select('timeSlot');

  const bookedSet = new Set(existingBookings.map((b) => b.timeSlot));

  const slots = configuredSlots.map((slot) => ({
    time: slot,
    available: !bookedSet.has(slot),
  }));

  res.json({
    success: true,
    data: {
      doctorId: doctor._id,
      date: targetDate,
      day: dayName,
      slots,
    },
  });
});

export const updateDoctorAvailability = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    throw new ApiError(404, 'Doctor not found.');
  }

  if (req.user.role !== 'admin' && String(doctor.user) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only update your own availability.');
  }

  const { availability, isAvailableToday } = req.body;
  if (Array.isArray(availability)) {
    doctor.availability = availability;
  }
  if (typeof isAvailableToday === 'boolean') {
    doctor.isAvailableToday = isAvailableToday;
  }

  await doctor.save();
  res.json({
    success: true,
    message: 'Availability updated successfully.',
    data: doctor,
  });
});
