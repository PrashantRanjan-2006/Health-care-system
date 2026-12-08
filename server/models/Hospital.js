import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    type: {
      type: String,
      enum: ['Multi-Specialty', 'General Hospital', 'Specialty Clinic', 'Emergency Center'],
      default: 'Multi-Specialty',
    },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true, index: true },
    state: { type: String, trim: true, default: '' },
    phone: { type: String, required: true, trim: true },
    emergencyPhone: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, default: '' },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    departments: [{ type: String, trim: true }],
    bedsAvailable: { type: Number, min: 0, default: 25 },
    hasEmergency: { type: Boolean, default: true },
    isDemoData: { type: Boolean, default: true },
    rating: { type: Number, min: 0, max: 5, default: 4.6 },
    image: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Hospital = mongoose.models.Hospital || mongoose.model('Hospital', hospitalSchema);
