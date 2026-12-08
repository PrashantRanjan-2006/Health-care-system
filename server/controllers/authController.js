import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Patient } from '../models/Patient.js';
import { Doctor } from '../models/Doctor.js';
import { Administrator } from '../models/Administrator.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendEmail } from '../services/emailService.js';
import { logActivity } from '../services/activityService.js';

function signToken(user) {
  if (!env.jwtSecret) {
    throw new ApiError(500, 'Server authentication configuration is incomplete.');
  }
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    avatar: user.avatar,
    isActive: user.isActive,
    isVerified: user.isVerified,
    language: user.language,
    favoriteDoctors: user.favoriteDoctors || [],
    createdAt: user.createdAt,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, dateOfBirth, gender, bloodGroup } = req.body;

  // Enforce patient-only public registration
  if (req.body.role && req.body.role !== 'patient') {
    throw new ApiError(
      403,
      'Public registration is restricted to patients. Doctor and administrator accounts must be provisioned by an administrator.'
    );
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'patient',
    phone: phone || '',
    isActive: true,
    isVerified: true,
  });

  await Patient.create({
    user: user._id,
    dateOfBirth: dateOfBirth || undefined,
    gender: gender || 'prefer_not_to_say',
    bloodGroup: bloodGroup || 'Unknown',
  });

  await logActivity({
    actor: user,
    action: 'USER_REGISTER',
    targetType: 'User',
    targetId: user._id,
    details: 'New patient registered',
    req,
  });

  const token = signToken(user);
  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: { token, user: sanitizeUser(user) },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact support.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  let roleProfile = null;
  if (user.role === 'patient') {
    roleProfile = await Patient.findOne({ user: user._id });
  } else if (user.role === 'doctor') {
    roleProfile = await Doctor.findOne({ user: user._id }).populate('hospital', 'name city');
  } else if (user.role === 'admin') {
    roleProfile = await Administrator.findOne({ user: user._id });
  }

  await logActivity({
    actor: user,
    action: 'USER_LOGIN',
    targetType: 'User',
    targetId: user._id,
    details: `${user.role} logged in`,
    req,
  });

  const token = signToken(user);
  res.json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: sanitizeUser(user),
      profile: roleProfile,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    await logActivity({
      actor: req.user,
      action: 'USER_LOGOUT',
      targetType: 'User',
      targetId: req.user._id,
      req,
    });
  }
  res.json({ success: true, message: 'Logged out successfully.' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const normalizedEmail = req.body.email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    // Generic response to prevent email enumeration
    return res.json({
      success: true,
      message: 'If an account exists for that email, a password reset link has been sent.',
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetTokenHash = tokenHash;
  user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
  const mailResult = await sendEmail({
    to: user.email,
    subject: 'HealthCare+ Password Reset Request',
    text: `Reset your HealthCare+ password using this link (valid 15 minutes): ${resetUrl}`,
    html: `<p>Click <a href="${resetUrl}">here</a> to reset your HealthCare+ password. This link expires in 15 minutes.</p>`,
  });

  res.json({
    success: true,
    message: 'If an account exists for that email, a password reset link has been sent.',
    ...(mailResult.mode === 'demo' && !env.isProd ? { demoResetToken: rawToken } : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetTokenHash: tokenHash,
    resetTokenExpires: { $gt: new Date() },
  }).select('+resetTokenHash +resetTokenExpires');

  if (!user) {
    throw new ApiError(400, 'Password reset token is invalid or has expired.');
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  await logActivity({
    actor: user,
    action: 'PASSWORD_RESET',
    targetType: 'User',
    targetId: user._id,
    req,
  });

  res.json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'favoriteDoctors',
    populate: { path: 'user', select: 'name avatar' },
  });

  let profile = null;
  if (user.role === 'patient') {
    profile = await Patient.findOne({ user: user._id });
  } else if (user.role === 'doctor') {
    profile = await Doctor.findOne({ user: user._id })
      .populate('hospital', 'name city address')
      .populate('department', 'name slug');
  } else if (user.role === 'admin') {
    profile = await Administrator.findOne({ user: user._id });
  }

  res.json({
    success: true,
    data: {
      user: sanitizeUser(user),
      profile,
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar, language, favoriteDoctorId, patientProfile, doctorProfile } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name.trim();
  if (phone !== undefined) user.phone = phone.trim();
  if (avatar !== undefined) user.avatar = avatar;
  if (language && ['en', 'hi', 'te'].includes(language)) user.language = language;

  if (favoriteDoctorId) {
    const idx = user.favoriteDoctors.findIndex((id) => String(id) === String(favoriteDoctorId));
    if (idx >= 0) {
      user.favoriteDoctors.splice(idx, 1);
    } else {
      user.favoriteDoctors.push(favoriteDoctorId);
    }
  }

  await user.save();

  let profile = null;
  if (user.role === 'patient' && patientProfile) {
    profile = await Patient.findOneAndUpdate(
      { user: user._id },
      { $set: patientProfile },
      { new: true, upsert: true }
    );
  } else if (user.role === 'doctor' && doctorProfile) {
    const allowed = {};
    const fields = ['bio', 'consultationFee', 'qualifications', 'languages', 'location', 'isAvailableToday'];
    for (const f of fields) {
      if (doctorProfile[f] !== undefined) allowed[f] = doctorProfile[f];
    }
    profile = await Doctor.findOneAndUpdate(
      { user: user._id },
      { $set: allowed },
      { new: true }
    );
  }

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: sanitizeUser(user), profile },
  });
});
