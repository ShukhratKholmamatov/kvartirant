import { z } from 'zod';

export const createBookingSchema = z.object({
  propertyId: z.string().uuid('Invalid property ID'),
  checkIn: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid check-in date'),
  checkOut: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid check-out date'),
  numberOfGuests: z.number().int().min(1, 'At least 1 guest required'),
  guestNote: z.string().max(500).optional(),
});

export const cancelBookingSchema = z.object({
  reason: z.string().max(500).optional(),
});

export const checkAvailabilitySchema = z.object({
  propertyId: z.string().uuid('Invalid property ID'),
  checkIn: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid check-in date'),
  checkOut: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid check-out date'),
});

export const calculatePriceSchema = z.object({
  propertyId: z.string().uuid('Invalid property ID'),
  checkIn: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid check-in date'),
  checkOut: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid check-out date'),
});
