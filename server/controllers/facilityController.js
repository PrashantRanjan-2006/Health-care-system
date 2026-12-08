import { Hospital } from '../models/Hospital.js';
import { Department } from '../models/Department.js';
import { Feedback } from '../models/Feedback.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listHospitals = asyncHandler(async (req, res) => {
  const { city, search, emergencyOnly } = req.query;
  const filter = { isActive: true };

  if (city) {
    filter.city = { $regex: city, $options: 'i' };
  }
  if (emergencyOnly === 'true') {
    filter.hasEmergency = true;
  }

  let hospitals = await Hospital.find(filter).sort({ rating: -1, name: 1 });

  if (search) {
    const q = search.toLowerCase();
    hospitals = hospitals.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.address.toLowerCase().includes(q) ||
        h.departments.some((d) => d.toLowerCase().includes(q))
    );
  }

  res.json({ success: true, count: hospitals.length, data: hospitals });
});

export const listDepartments = asyncHandler(async (_req, res) => {
  const departments = await Department.find({ isActive: true }).sort({ name: 1 });
  res.json({ success: true, count: departments.length, data: departments });
});

export const submitFeedback = asyncHandler(async (req, res) => {
  const { name, email, subject, message, rating } = req.body;
  const feedback = await Feedback.create({
    user: req.user?._id || undefined,
    name,
    email,
    subject,
    message,
    rating: rating || 5,
  });
  res.status(201).json({
    success: true,
    message: 'Thank you for your message. Our team will review it shortly.',
    data: feedback,
  });
});
