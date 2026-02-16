import { Router } from 'express';
import { propertyController } from '../controllers/property.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { requireRole } from '../middleware/roles';
import { validate } from '../middleware/validate';
import { uploadMultiple } from '../middleware/upload';
import {
  createPropertySchema,
  updatePropertySchema,
  blockedDateSchema,
} from '../validators/property.validator';

const router = Router();

// Public routes
router.get('/', propertyController.search);
router.get('/featured', propertyController.getFeatured);
router.get('/cities', propertyController.getCities);
router.get('/amenities', propertyController.getAmenities);
router.get('/:slug', optionalAuth, propertyController.getBySlug);
router.get('/:id/availability', propertyController.getAvailability);

// Landlord routes
router.get('/my/list', authenticate, requireRole('LANDLORD'), propertyController.getMyProperties);
router.post('/', authenticate, requireRole('LANDLORD'), validate(createPropertySchema), propertyController.create);
router.put('/:id', authenticate, requireRole('LANDLORD'), validate(updatePropertySchema), propertyController.update);
router.delete('/:id', authenticate, requireRole('LANDLORD'), propertyController.delete);
router.post('/:id/submit', authenticate, requireRole('LANDLORD'), propertyController.submitForApproval);
router.post('/:id/photos', authenticate, requireRole('LANDLORD'), uploadMultiple, propertyController.addPhotos);
router.delete('/:id/photos/:photoId', authenticate, requireRole('LANDLORD'), propertyController.deletePhoto);
router.post('/:id/blocked-dates', authenticate, requireRole('LANDLORD'), validate(blockedDateSchema), propertyController.addBlockedDate);
router.delete('/:id/blocked-dates/:dateId', authenticate, requireRole('LANDLORD'), propertyController.removeBlockedDate);

export default router;
