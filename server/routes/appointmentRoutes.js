import { Router } from 'express';
import { body } from 'express-validator';
import {
  createAppointment,
  listAppointments,
  getAppointmentById,
  updateAppointment,
} from '../controllers/appointmentController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.get('/appointments', authenticate, listAppointments);
router.get('/appointments/:id', authenticate, getAppointmentById);

router.post(
  '/appointments',
  authenticate,
  authorizeRoles('patient'),
  [
    body('doctorId').notEmpty().withMessage('Doctor selection is required.'),
    body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Valid date (YYYY-MM-DD) is required.'),
    body('timeSlot').notEmpty().withMessage('Time slot is required.'),
  ],
  validateRequest,
  createAppointment
);

router.patch('/appointments/:id', authenticate, updateAppointment);

export default router;
