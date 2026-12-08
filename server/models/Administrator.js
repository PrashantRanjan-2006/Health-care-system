import mongoose from 'mongoose';

const administratorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    department: { type: String, trim: true, default: 'System Administration' },
    accessLevel: { type: String, enum: ['super_admin', 'operations_admin'], default: 'super_admin' },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const Administrator =
  mongoose.models.Administrator || mongoose.model('Administrator', administratorSchema);
