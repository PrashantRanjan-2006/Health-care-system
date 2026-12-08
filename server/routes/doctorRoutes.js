import { Router } from 'express';
import {
  listDoctors,
  getDoctorById,
  getDoctorAvailability,
  updateDoctorAvailability,
} from '../controllers/doctorController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/doctors', listDoctors);
router.get('/doctors/:id', getDoctorById);
router.get('/doctors/:id/availability', getDoctorAvailability);
router.patch(
  '/doctors/:id/availability',
  authenticate,
  authorizeRoles('doctor', 'admin'),
  updateDoctorAvailability
);

export default router;
