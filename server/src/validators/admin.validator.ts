import { z } from 'zod';

export const changeRoleSchema = z.object({
  role: z.enum(['GUEST', 'LANDLORD', 'ADMIN']),
});

export const banUserSchema = z.object({
  isBanned: z.boolean(),
  banReason: z.string().max(500).optional(),
});

export const rejectPropertySchema = z.object({
  rejectionReason: z.string().min(1, 'Rejection reason is required').max(500),
});

export const contactSubmissionSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email'),
  subject: z.string().min(1, 'Subject is required').max(200),
  message: z.string().min(1, 'Message is required').max(5000),
});
