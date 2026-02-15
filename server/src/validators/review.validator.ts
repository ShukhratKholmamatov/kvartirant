import { z } from 'zod';

const ratingField = z.number().int().min(1).max(5);

export const createReviewSchema = z.object({
  bookingId: z.string().uuid('Invalid booking ID'),
  overallRating: ratingField,
  cleanlinessRating: ratingField.optional(),
  locationRating: ratingField.optional(),
  valueRating: ratingField.optional(),
  communicationRating: ratingField.optional(),
  comment: z.string().min(5, 'Review must be at least 5 characters').max(2000),
});

export const updateReviewSchema = z.object({
  overallRating: ratingField.optional(),
  cleanlinessRating: ratingField.optional(),
  locationRating: ratingField.optional(),
  valueRating: ratingField.optional(),
  communicationRating: ratingField.optional(),
  comment: z.string().min(5).max(2000).optional(),
});

export const reviewReplySchema = z.object({
  comment: z.string().min(1, 'Reply cannot be empty').max(1000),
});
