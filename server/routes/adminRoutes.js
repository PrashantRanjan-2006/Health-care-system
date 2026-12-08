import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAdminDashboard,
  listUsers,
  toggleUserActive,
  listAllDoctorsAdmin,
  approveDoctor,
  provisionStaffUser,
  createHospital,
  deleteHospital,
  createDepartment,
  listFeedbackAdmin,
  updateFeedbackStatus,
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();
const adminOnly = [authenticate, authorizeRoles('admin')];

router.get('/admin/dashboard', ...adminOnly, getAdminDashboard);
router.get('/admin/users', ...adminOnly, listUsers);
router.patch('/admin/users/:id/toggle-active', ...adminOnly, toggleUserActive);
router.get('/admin/doctors', ...adminOnly, listAllDoctorsAdmin);
router.patch('/admin/doctors/:id/approve', ...adminOnly, approveDoctor);
router.post(
  '/admin/staff',
  ...adminOnly,
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
    body('role').isIn(['doctor', 'admin']).withMessage('Role must be doctor or admin.'),
  ],
  validateRequest,
  provisionStaffUser
);

router.post('/admin/hospitals', ...adminOnly, createHospital);
router.delete('/admin/hospitals/:id', ...adminOnly, deleteHospital);
router.post('/admin/departments', ...adminOnly, createDepartment);
router.get('/admin/feedback', ...adminOnly, listFeedbackAdmin);
router.patch('/admin/feedback/:id', ...adminOnly, updateFeedbackStatus);

export default router;
