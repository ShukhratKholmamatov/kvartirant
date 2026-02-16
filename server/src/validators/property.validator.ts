import { z } from 'zod';

// Transform 0 to undefined for optional positive number fields
const optionalPositive = z.number().optional().transform((val) => (val && val > 0 ? val : undefined));

export const createPropertySchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters').max(5000),
  city: z.string().min(1, 'City is required'),
  district: z.string().optional(),
  address: z.string().min(1, 'Address is required'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  propertyType: z.enum(['APARTMENT', 'HOUSE', 'ROOM', 'STUDIO', 'VILLA', 'HOSTEL']),
  rooms: z.number().int().min(1).max(20),
  bathrooms: z.number().int().min(1).max(10),
  maxGuests: z.number().int().min(1).max(50),
  areaSquareMeters: optionalPositive,
  pricePerNight: z.number().positive('Price per night must be positive'),
  pricePerWeek: optionalPositive,
  pricePerMonth: optionalPositive,
  cleaningFee: z.number().min(0).optional().transform((val) => (val && val > 0 ? val : undefined)),
  checkInTime: z.string().optional(),
  checkOutTime: z.string().optional(),
  houseRules: z.string().max(2000).optional(),
  cancellationPolicy: z.enum(['flexible', 'moderate', 'strict']).optional(),
  amenityIds: z.array(z.string().uuid()).optional(),
});

export const updatePropertySchema = createPropertySchema.partial();

export const blockedDateSchema = z.object({
  startDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid start date'),
  endDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid end date'),
  reason: z.string().max(200).optional(),
});
