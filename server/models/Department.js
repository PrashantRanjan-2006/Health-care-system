import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    icon: { type: String, trim: true, default: 'Stethoscope' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Department =
  mongoose.models.Department || mongoose.model('Department', departmentSchema);
