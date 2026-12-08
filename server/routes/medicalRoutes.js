import { Router } from 'express';
import multer from 'multer';
import { body } from 'express-validator';
import {
  listPatients,
  listMedicalRecords,
  createMedicalRecord,
  listPrescriptions,
  createPrescription,
} from '../controllers/medicalController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB max for demo in-DB / external storage
});

router.get('/patients', authenticate, authorizeRoles('doctor', 'admin'), listPatients);

router.get('/medical-records', authenticate, listMedicalRecords);
router.post(
  '/medical-records',
  authenticate,
  upload.single('file'),
  [body('title').trim().notEmpty().withMessage('Record title is required.')],
  validateRequest,
  createMedicalRecord
);

router.get('/prescriptions', authenticate, listPrescriptions);
router.post(
  '/prescriptions',
  authenticate,
  authorizeRoles('doctor'),
  [
    body('patientId').notEmpty().withMessage('Patient ID is required.'),
    body('diagnosis').trim().notEmpty().withMessage('Diagnosis is required.'),
    body('medications').isArray({ min: 1 }).withMessage('At least one medication is required.'),
  ],
  validateRequest,
  createPrescription
);

export default router;
