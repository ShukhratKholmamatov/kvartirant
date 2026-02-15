import { Router } from 'express';
import { chatController } from '../controllers/chat.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createConversationSchema,
  sendMessageSchema,
} from '../validators/chat.validator';

const router = Router();

router.get('/conversations', authenticate, chatController.getConversations);
router.post('/conversations', authenticate, validate(createConversationSchema), chatController.createConversation);
router.get('/conversations/:id', authenticate, chatController.getMessages);
router.post('/conversations/:id/messages', authenticate, validate(sendMessageSchema), chatController.sendMessage);
router.put('/messages/:id/read', authenticate, chatController.markAsRead);
router.get('/unread-count', authenticate, chatController.getUnreadCount);

export default router;
