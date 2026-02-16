import { Prisma, UserRole, PropertyStatus } from '@prisma/client';
import prisma from '../config/database';
import { NotFoundError } from '../utils/errors';

export class AdminService {
  // ========================
  // DASHBOARD
  // ========================
  async getDashboard() {
    const [
      totalUsers,
      totalGuests,
      totalLandlords,
      totalProperties,
      approvedProperties,
      pendingProperties,
      totalBookings,
      confirmedBookings,
      completedBookings,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'GUEST' } }),
      prisma.user.count({ where: { role: 'LANDLORD' } }),
      prisma.property.count(),
      prisma.property.count({ where: { status: 'APPROVED' } }),
      prisma.property.count({ where: { status: 'PENDING_APPROVAL' } }),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'CONFIRMED' } }),
      prisma.booking.count({ where: { status: 'COMPLETED' } }),
    ]);

    // Top cities
    const topCities = await prisma.property.groupBy({
      by: ['city'],
      where: { status: 'APPROVED' },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    });

    return {
      users: { total: totalUsers, guests: totalGuests, landlords: totalLandlords },
      properties: { total: totalProperties, approved: approvedProperties, pending: pendingProperties },
      bookings: { total: totalBookings, confirmed: confirmedBookings, completed: completedBookings },
      topCities: topCities.map((c) => ({ city: c.city, count: c._count.id })),
    };
  }

  // ========================
  // USER MANAGEMENT
  // ========================
  async getUsers(params: {
    role?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};
    if (params.role) where.role = params.role as UserRole;
    if (params.search) {
      where.OR = [
        { email: { contains: params.search, mode: 'insensitive' } },
        { firstName: { contains: params.search, mode: 'insensitive' } },
        { lastName: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          avatarUrl: true,
          emailVerified: true,
          isIdentityVerified: true,
          verifiedBadge: true,
          isBanned: true,
          banReason: true,
          createdAt: true,
          lastLoginAt: true,
          _count: {
            select: {
              properties: true,
              bookings: true,
              reviews: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total, page, limit };
  }

  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        bio: true,
        emailVerified: true,
        phoneVerified: true,
        idDocumentUrl: true,
        isIdentityVerified: true,
        verifiedBadge: true,
        isBanned: true,
        banReason: true,
        isActive: true,
        createdAt: true,
        lastLoginAt: true,
        _count: {
          select: {
            properties: true,
            bookings: true,
            reviews: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundError('User');
    return user;
  }

  async changeUserRole(userId: string, role: UserRole) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: { id: true, email: true, role: true },
    });

    return user;
  }

  async banUser(userId: string, isBanned: boolean, banReason?: string) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isBanned, banReason: isBanned ? banReason : null },
      select: { id: true, email: true, isBanned: true, banReason: true },
    });

    return user;
  }

  async verifyUser(userId: string) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isIdentityVerified: true, verifiedBadge: true },
      select: { id: true, email: true, isIdentityVerified: true, verifiedBadge: true },
    });

    return user;
  }

  // ========================
  // PROPERTY MANAGEMENT
  // ========================
  async getProperties(params: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.PropertyWhereInput = {};
    if (params.status) where.status = params.status as PropertyStatus;
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { city: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          photos: { where: { isPrimary: true }, take: 1 },
          landlord: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              verifiedBadge: true,
            },
          },
          _count: {
            select: { bookings: true, reviews: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);

    return { properties, total, page, limit };
  }

  async approveProperty(propertyId: string) {
    const property = await prisma.property.update({
      where: { id: propertyId },
      data: { status: 'APPROVED', rejectionReason: null },
    });

    return property;
  }

  async rejectProperty(propertyId: string, reason: string) {
    const property = await prisma.property.update({
      where: { id: propertyId },
      data: { status: 'REJECTED', rejectionReason: reason },
    });

    return property;
  }

  async suspendProperty(propertyId: string) {
    const property = await prisma.property.update({
      where: { id: propertyId },
      data: { status: 'SUSPENDED' },
    });

    return property;
  }

  async toggleFeatured(propertyId: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');

    const updated = await prisma.property.update({
      where: { id: propertyId },
      data: { isFeatured: !property.isFeatured },
    });

    return updated;
  }

  async deleteProperty(propertyId: string) {
    await prisma.property.delete({ where: { id: propertyId } });
    return { message: 'Property deleted' };
  }

  // ========================
  // BOOKING MANAGEMENT
  // ========================
  async getBookings(params: {
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.status) where.status = params.status;

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          property: {
            select: { id: true, title: true, city: true },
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
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.booking.count({ where }),
    ]);

    return { bookings, total, page, limit };
  }

  async adminCancelBooking(bookingId: string, reason?: string) {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancelledBy: 'ADMIN',
        cancellationReason: reason || 'Cancelled by admin',
      },
    });

    return booking;
  }

  // ========================
  // REVIEW MANAGEMENT
  // ========================
  async getReviews(params: { page?: number; limit?: number }) {
    const page = params.page || 1;
    const limit = params.limit || 20;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        include: {
          guest: {
            select: { id: true, firstName: true, lastName: true },
          },
          property: {
            select: { id: true, title: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.review.count(),
    ]);

    return { reviews, total, page, limit };
  }

  async toggleReviewPublished(reviewId: string) {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) throw new NotFoundError('Review');

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: { isPublished: !review.isPublished },
    });

    return updated;
  }

  async deleteReview(reviewId: string) {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) throw new NotFoundError('Review');

    await prisma.review.delete({ where: { id: reviewId } });

    // Update property rating
    const result = await prisma.review.aggregate({
      where: { propertyId: review.propertyId, isPublished: true },
      _avg: { overallRating: true },
      _count: { id: true },
    });

    await prisma.property.update({
      where: { id: review.propertyId },
      data: {
        averageRating: result._avg.overallRating || 0,
        totalReviews: result._count.id,
      },
    });

    return { message: 'Review deleted' };
  }

  // ========================
  // ANALYTICS
  // ========================
  async getAnalytics(period: string = 'month') {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        break;
      default: // month
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    }

    const [
      newUsers, newBookings, newProperties,
      totalUsers, totalGuests, totalLandlords, totalAdmins,
      totalProperties, approvedProperties, pendingProperties, rejectedProperties, suspendedProperties,
      totalBookings, pendingBookings, confirmedBookings, completedBookings, cancelledBookings,
      totalReviews,
    ] = await Promise.all([
      prisma.user.count({ where: { createdAt: { gte: startDate } } }),
      prisma.booking.count({ where: { createdAt: { gte: startDate } } }),
      prisma.property.count({ where: { createdAt: { gte: startDate } } }),
      prisma.user.count(),
      prisma.user.count({ where: { role: 'GUEST' } }),
      prisma.user.count({ where: { role: 'LANDLORD' } }),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.property.count(),
      prisma.property.count({ where: { status: 'APPROVED' } }),
      prisma.property.count({ where: { status: 'PENDING_APPROVAL' } }),
      prisma.property.count({ where: { status: 'REJECTED' } }),
      prisma.property.count({ where: { status: 'SUSPENDED' } }),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.booking.count({ where: { status: 'CONFIRMED' } }),
      prisma.booking.count({ where: { status: 'COMPLETED' } }),
      prisma.booking.count({ where: { status: 'CANCELLED' } }),
      prisma.review.count(),
    ]);

    // Top cities
    const topCities = await prisma.property.groupBy({
      by: ['city'],
      where: { status: 'APPROVED' },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 8,
    });

    return {
      period, startDate, newUsers, newBookings, newProperties,
      totalUsers, totalGuests, totalLandlords, totalAdmins,
      totalProperties, approvedProperties, pendingProperties, rejectedProperties, suspendedProperties,
      totalBookings, pendingBookings, confirmedBookings, completedBookings, cancelledBookings,
      totalReviews,
      topCities: topCities.map((c) => ({ city: c.city, count: c._count.id })),
    };
  }

  // ========================
  // CONTACT SUBMISSIONS
  // ========================
  async getContactSubmissions(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [submissions, total] = await Promise.all([
      prisma.contactSubmission.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.contactSubmission.count(),
    ]);

    return { submissions, total, page, limit };
  }

  async resolveSubmission(id: string) {
    await prisma.contactSubmission.update({
      where: { id },
      data: { isResolved: true },
    });
    return { message: 'Marked as resolved' };
  }
}

export const adminService = new AdminService();
