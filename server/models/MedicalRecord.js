import mongoose from 'mongoose';

const medicalRecordSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    recordType: {
      type: String,
      enum: ['Lab Report', 'Imaging', 'Consultation Note', 'Discharge Summary', 'Vaccination', 'Other'],
      default: 'Lab Report',
    },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    diagnosis: { type: String, trim: true, maxlength: 500, default: '' },
    vitals: {
      bloodPressure: { type: String, default: '' },
      heartRate: { type: String, default: '' },
      temperature: { type: String, default: '' },
      oxygenLevel: { type: String, default: '' },
    },
    fileName: { type: String, default: '' },
    fileMimeType: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    // Stored as external URL (if Cloudinary/S3 configured) or base64 data URI in demo mode
    fileDataUrl: { type: String, default: '' },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const MedicalRecord =
  mongoose.models.MedicalRecord || mongoose.model('MedicalRecord', medicalRecordSchema);
