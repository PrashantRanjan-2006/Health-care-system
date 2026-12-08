import mongoose from 'mongoose';

const medicationItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    frequency: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    instructions: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const prescriptionSchema = new mongoose.Schema(
  {
    prescriptionCode: { type: String, required: true, unique: true, index: true },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      index: true,
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    diagnosis: { type: String, required: true, trim: true },
    medications: {
      type: [medicationItemSchema],
      validate: [(arr) => arr.length > 0, 'At least one medication is required'],
    },
    advice: { type: String, trim: true, default: '' },
    followUpDate: { type: String, default: '' },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Prescription =
  mongoose.models.Prescription || mongoose.model('Prescription', prescriptionSchema);
