import { Router } from 'express';
import { favoriteController } from '../controllers/favorite.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, favoriteController.getAll);
router.post('/:propertyId', authenticate, favoriteController.toggle);
router.delete('/:propertyId', authenticate, favoriteController.toggle);

export default router;
