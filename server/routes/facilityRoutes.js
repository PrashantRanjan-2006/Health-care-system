import { Router } from 'express';
import { body } from 'express-validator';
import {
  listHospitals,
  listDepartments,
  submitFeedback,
} from '../controllers/facilityController.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.get('/hospitals', listHospitals);
router.get('/departments', listDepartments);

router.post(
  '/feedback',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('message').trim().isLength({ min: 5 }).withMessage('Message must be at least 5 characters.'),
  ],
  validateRequest,
  submitFeedback
);

export default router;
