import { z } from 'zod';

export const createConversationSchema = z.object({
  receiverId: z.string().uuid('Invalid user ID'),
  propertyId: z.string().uuid('Invalid property ID').optional(),
  message: z.string().min(1, 'Message cannot be empty').max(2000),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(2000),
});
