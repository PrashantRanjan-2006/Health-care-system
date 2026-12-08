import mongoose from 'mongoose';

const availabilitySlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      required: true,
    },
    slots: [{ type: String, trim: true }],
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    specialization: { type: String, required: true, trim: true, index: true },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      index: true,
    },
    hospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      index: true,
    },
    experienceYears: { type: Number, required: true, min: 0, max: 70, default: 5 },
    qualifications: { type: String, required: true, trim: true },
    consultationFee: { type: Number, required: true, min: 0, default: 500 },
    bio: { type: String, trim: true, maxlength: 1200, default: '' },
    languages: [{ type: String, trim: true }],
    location: { type: String, trim: true, default: 'Hyderabad', index: true },
    availability: [availabilitySlotSchema],
    isAvailableToday: { type: Boolean, default: true, index: true },
    isApproved: { type: Boolean, default: true, index: true },
    licenseNumber: { type: String, trim: true, default: '' },
    rating: { type: Number, min: 0, max: 5, default: 4.8 },
    reviewCount: { type: Number, min: 0, default: 24 },
  },
  { timestamps: true }
);

doctorSchema.index({ specialization: 'text', qualifications: 'text', location: 'text' });

export const Doctor = mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);
