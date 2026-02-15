export const ROLES = {
  GUEST: 'GUEST',
  LANDLORD: 'LANDLORD',
  ADMIN: 'ADMIN',
} as const;

export const BOOKING_STATUSES = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
} as const;

export const PROPERTY_STATUSES = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SUSPENDED: 'SUSPENDED',
} as const;

export const PROPERTY_TYPES = [
  { value: 'APARTMENT', label: 'Apartment' },
  { value: 'HOUSE', label: 'House' },
  { value: 'ROOM', label: 'Room' },
  { value: 'STUDIO', label: 'Studio' },
  { value: 'VILLA', label: 'Villa' },
  { value: 'HOSTEL', label: 'Hostel' },
] as const;

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
] as const;

export const CANCELLATION_POLICIES = [
  { value: 'flexible', label: 'Flexible', description: 'Free cancellation up to 24 hours before check-in' },
  { value: 'moderate', label: 'Moderate', description: 'Free cancellation up to 5 days before check-in' },
  { value: 'strict', label: 'Strict', description: 'No refund after booking' },
] as const;
