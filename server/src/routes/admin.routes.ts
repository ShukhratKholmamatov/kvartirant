import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/roles';
import { validate } from '../middleware/validate';
import {
  changeRoleSchema,
  banUserSchema,
  rejectPropertySchema,
  contactSubmissionSchema,
} from '../validators/admin.validator';

const router = Router();

// Public contact form
router.post('/contact', validate(contactSubmissionSchema), adminController.submitContact);

// All admin routes below require admin role
router.use(authenticate, requireRole('ADMIN'));

// Dashboard
router.get('/dashboard', adminController.getDashboard);

// Users
router.get('/users', adminController.getUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id/role', validate(changeRoleSchema), adminController.changeRole);
router.put('/users/:id/ban', validate(banUserSchema), adminController.banUser);
router.put('/users/:id/verify', adminController.verifyUser);

// Properties
router.get('/properties', adminController.getProperties);
router.put('/properties/:id/approve', adminController.approveProperty);
router.put('/properties/:id/reject', validate(rejectPropertySchema), adminController.rejectProperty);
router.put('/properties/:id/suspend', adminController.suspendProperty);
router.put('/properties/:id/feature', adminController.toggleFeatured);
router.delete('/properties/:id', adminController.deleteProperty);

// Bookings
router.get('/bookings', adminController.getBookings);
router.put('/bookings/:id/cancel', adminController.cancelBooking);

// Reviews
router.get('/reviews', adminController.getReviews);
router.put('/reviews/:id/toggle', adminController.toggleReview);
router.delete('/reviews/:id', adminController.deleteReview);

// Analytics
router.get('/analytics', adminController.getAnalytics);

// Contact submissions
router.get('/contact-submissions', adminController.getContactSubmissions);
router.put('/contact-submissions/:id/resolve', adminController.resolveSubmission);

export default router;
