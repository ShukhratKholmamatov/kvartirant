import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { uploadSingle } from '../middleware/upload';
import { updateProfileSchema, changePasswordSchema } from '../validators/user.validator';

const router = Router();

router.get('/me', authenticate, userController.getProfile);
router.put('/me', authenticate, validate(updateProfileSchema), userController.updateProfile);
router.put('/me/password', authenticate, validate(changePasswordSchema), userController.changePassword);
router.post('/me/avatar', authenticate, uploadSingle, userController.uploadAvatar);
router.post('/me/id-document', authenticate, uploadSingle, userController.uploadIdDocument);
router.get('/:id/public', userController.getPublicProfile);

export default router;
