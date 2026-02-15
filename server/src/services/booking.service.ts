import { BookingStatus } from '@prisma/client';
import prisma from '../config/database';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import { calculatePrice, datesOverlap } from '../utils/dateUtils';

export class BookingService {
  async create(guestId: string, data: {
    propertyId: string;
    checkIn: string;
    checkOut: string;
    numberOfGuests: number;
    guestNote?: string;
  }) {
    const checkIn = new Date(data.checkIn);
    const checkOut = new Date(data.checkOut);

    if (checkIn >= checkOut) {
      throw new BadRequestError('Check-out must be after check-in');
    }

    if (checkIn < new Date()) {
      throw new BadRequestError('Check-in date must be in the future');
    }

    const property = await prisma.property.findUnique({
      where: { id: data.propertyId },
    });

    if (!property) throw new NotFoundError('Property');
    if (property.status !== 'APPROVED')
      throw new BadRequestError('Property is not available for booking');
    if (property.landlordId === guestId)
      throw new BadRequestError('You cannot book your own property');
    if (data.numberOfGuests > property.maxGuests)
      throw new BadRequestError(`Maximum ${property.maxGuests} guests allowed`);

    // Check availability
    const isAvailable = await this.checkAvailability(
      data.propertyId,
      checkIn,
      checkOut
    );

    if (!isAvailable) {
      throw new BadRequestError('Property is not available for selected dates');
    }

    // Calculate price
    const pricing = calculatePrice(
      checkIn,
      checkOut,
      property.pricePerNight,
      property.pricePerWeek,
      property.pricePerMonth,
      property.cleaningFee
    );

    const booking = await prisma.booking.create({
      data: {
        guestId,
        propertyId: data.propertyId,
        checkIn,
        checkOut,
        numberOfGuests: data.numberOfGuests,
        nightlyRate: pricing.nightlyRate,
        numberOfNights: pricing.numberOfNights,
        subtotal: pricing.subtotal,
        cleaningFee: pricing.cleaningFeeAmount,
        totalPrice: pricing.totalPrice,
        guestNote: data.guestNote,
        status: 'PENDING',
      },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            slug: true,
            city: true,
            photos: { where: { isPrimary: true }, take: 1 },
          },
        },
        guest: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return booking;
  }

  async getGuestBookings(guestId: string, status?: string) {
    const where: any = { guestId };
    if (status) where.status = status as BookingStatus;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        property: {
          select: {
            id: true,
            title: true,
            slug: true,
            city: true,
            address: true,
            photos: { where: { isPrimary: true }, take: 1 },
            landlord: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        review: { select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return bookings;
  }

  async getById(bookingId: string, userId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        property: {
          include: {
            photos: { where: { isPrimary: true }, take: 1 },
            landlord: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
                phone: true,
                email: true,
              },
            },
          },
        },
        guest: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            phone: true,
            email: true,
          },
        },
        review: true,
      },
    });

    if (!booking) throw new NotFoundError('Booking');

    // Only the guest or the property landlord can view
    if (booking.guestId !== userId && booking.property.landlordId !== userId) {
      throw new ForbiddenError('Access denied');
    }

    return booking;
  }

  async confirm(bookingId: string, landlordId: string, note?: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { property: true },
    });

    if (!booking) throw new NotFoundError('Booking');
    if (booking.property.landlordId !== landlordId)
      throw new ForbiddenError('Only the property owner can confirm bookings');
    if (booking.status !== 'PENDING')
      throw new BadRequestError('Only pending bookings can be confirmed');

    // Re-check availability before confirming
    const isAvailable = await this.checkAvailability(
      booking.propertyId,
      booking.checkIn,
      booking.checkOut,
      bookingId
    );

    if (!isAvailable) {
      throw new BadRequestError('Dates are no longer available');
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date(),
        landlordNote: note,
      },
    });

    return updated;
  }

  async reject(bookingId: string, landlordId: string, note?: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { property: true },
    });

    if (!booking) throw new NotFoundError('Booking');
    if (booking.property.landlordId !== landlordId)
      throw new ForbiddenError('Only the property owner can reject bookings');
    if (booking.status !== 'PENDING')
      throw new BadRequestError('Only pending bookings can be rejected');

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancelledBy: landlordId,
        cancellationReason: note || 'Rejected by landlord',
      },
    });

    return updated;
  }

  async cancel(bookingId: string, userId: string, reason?: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { property: true },
    });

    if (!booking) throw new NotFoundError('Booking');

    const isGuest = booking.guestId === userId;
    const isLandlord = booking.property.landlordId === userId;

    if (!isGuest && !isLandlord) {
      throw new ForbiddenError('Access denied');
    }

    if (booking.status !== 'PENDING' && booking.status !== 'CONFIRMED') {
      throw new BadRequestError('Only pending or confirmed bookings can be cancelled');
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancelledBy: userId,
        cancellationReason: reason,
      },
    });

    return updated;
  }

  async complete(bookingId: string, landlordId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { property: true },
    });

    if (!booking) throw new NotFoundError('Booking');
    if (booking.property.landlordId !== landlordId)
      throw new ForbiddenError('Only the property owner can complete bookings');
    if (booking.status !== 'CONFIRMED')
      throw new BadRequestError('Only confirmed bookings can be completed');

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });

    return updated;
  }

  async getPropertyBookings(propertyId: string, landlordId: string, status?: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');
    if (property.landlordId !== landlordId)
      throw new ForbiddenError('Access denied');

    const where: any = { propertyId };
    if (status) where.status = status as BookingStatus;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        guest: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return bookings;
  }

  async getLandlordBookings(landlordId: string, status?: string) {
    const where: any = {
      property: { landlordId },
    };
    if (status) where.status = status as BookingStatus;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        property: {
          select: {
            id: true,
            title: true,
            slug: true,
            city: true,
            photos: { where: { isPrimary: true }, take: 1 },
          },
        },
        guest: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return bookings;
  }

  async checkAvailability(
    propertyId: string,
    checkIn: Date,
    checkOut: Date,
    excludeBookingId?: string
  ): Promise<boolean> {
    // Check for conflicting bookings
    const conflictingBookings = await prisma.booking.findMany({
      where: {
        propertyId,
        status: { in: ['CONFIRMED', 'PENDING'] },
        id: excludeBookingId ? { not: excludeBookingId } : undefined,
        checkIn: { lt: checkOut },
        checkOut: { gt: checkIn },
      },
    });

    if (conflictingBookings.length > 0) return false;

    // Check for blocked dates
    const blockedDates = await prisma.blockedDate.findMany({
      where: {
        propertyId,
        startDate: { lt: checkOut },
        endDate: { gt: checkIn },
      },
    });

    return blockedDates.length === 0;
  }

  async calculatePriceForDates(propertyId: string, checkIn: string, checkOut: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');

    const pricing = calculatePrice(
      new Date(checkIn),
      new Date(checkOut),
      property.pricePerNight,
      property.pricePerWeek,
      property.pricePerMonth,
      property.cleaningFee
    );

    return {
      ...pricing,
      nightlyRate: pricing.nightlyRate.toNumber(),
      subtotal: pricing.subtotal.toNumber(),
      cleaningFee: pricing.cleaningFeeAmount.toNumber(),
      totalPrice: pricing.totalPrice.toNumber(),
    };
  }
}

export const bookingService = new BookingService();
