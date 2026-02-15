import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/roles';
import { validate } from '../middleware/validate';
import {
  createBookingSchema,
  checkAvailabilitySchema,
  calculatePriceSchema,
} from '../validators/booking.validator';

const router = Router();

// Public
router.post('/check-availability', validate(checkAvailabilitySchema), bookingController.checkAvailability);
router.post('/calculate-price', validate(calculatePriceSchema), bookingController.calculatePrice);

// Guest routes
router.post('/', authenticate, requireRole('GUEST'), validate(createBookingSchema), bookingController.create);
router.get('/my', authenticate, requireRole('GUEST'), bookingController.getMyBookings);

// Landlord routes
router.get('/landlord/all', authenticate, requireRole('LANDLORD'), bookingController.getLandlordBookings);
router.get('/property/:propertyId', authenticate, requireRole('LANDLORD'), bookingController.getPropertyBookings);
router.post('/:id/confirm', authenticate, requireRole('LANDLORD'), bookingController.confirm);
router.post('/:id/reject', authenticate, requireRole('LANDLORD'), bookingController.reject);
router.post('/:id/complete', authenticate, requireRole('LANDLORD'), bookingController.complete);

// Shared routes
router.get('/:id', authenticate, bookingController.getById);
router.post('/:id/cancel', authenticate, bookingController.cancel);

export default router;
