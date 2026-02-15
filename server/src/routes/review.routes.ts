import { Router } from 'express';
import { reviewController } from '../controllers/review.controller';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/roles';
import { validate } from '../middleware/validate';
import {
  createReviewSchema,
  updateReviewSchema,
  reviewReplySchema,
} from '../validators/review.validator';

const router = Router();

// Public
router.get('/property/:propertyId', reviewController.getByProperty);

// Guest routes
router.post('/', authenticate, requireRole('GUEST'), validate(createReviewSchema), reviewController.create);
router.put('/:id', authenticate, requireRole('GUEST'), validate(updateReviewSchema), reviewController.update);
router.delete('/:id', authenticate, requireRole('GUEST'), reviewController.delete);

// Landlord routes
router.post('/:id/reply', authenticate, requireRole('LANDLORD'), validate(reviewReplySchema), reviewController.reply);
router.put('/replies/:replyId', authenticate, requireRole('LANDLORD'), validate(reviewReplySchema), reviewController.updateReply);

export default router;
