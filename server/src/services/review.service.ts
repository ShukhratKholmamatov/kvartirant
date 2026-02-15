import prisma from '../config/database';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';

export class ReviewService {
  async create(guestId: string, data: {
    bookingId: string;
    overallRating: number;
    cleanlinessRating?: number;
    locationRating?: number;
    valueRating?: number;
    communicationRating?: number;
    comment: string;
  }) {
    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: { review: true },
    });

    if (!booking) throw new NotFoundError('Booking');
    if (booking.guestId !== guestId)
      throw new ForbiddenError('You can only review your own bookings');
    if (booking.status !== 'COMPLETED')
      throw new BadRequestError('You can only review completed bookings');
    if (booking.review)
      throw new BadRequestError('You have already reviewed this booking');

    const review = await prisma.review.create({
      data: {
        guestId,
        propertyId: booking.propertyId,
        bookingId: data.bookingId,
        overallRating: data.overallRating,
        cleanlinessRating: data.cleanlinessRating,
        locationRating: data.locationRating,
        valueRating: data.valueRating,
        communicationRating: data.communicationRating,
        comment: data.comment,
      },
      include: {
        guest: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Update property average rating
    await this.updatePropertyRating(booking.propertyId);

    return review;
  }

  async getByProperty(propertyId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { propertyId, isPublished: true },
        include: {
          guest: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatarUrl: true,
            },
          },
          reply: {
            include: {
              landlord: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.review.count({
        where: { propertyId, isPublished: true },
      }),
    ]);

    return { reviews, total, page, limit };
  }

  async update(reviewId: string, guestId: string, data: any) {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) throw new NotFoundError('Review');
    if (review.guestId !== guestId)
      throw new ForbiddenError('You can only edit your own reviews');

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data,
    });

    await this.updatePropertyRating(review.propertyId);

    return updated;
  }

  async delete(reviewId: string, guestId: string) {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) throw new NotFoundError('Review');
    if (review.guestId !== guestId)
      throw new ForbiddenError('You can only delete your own reviews');

    await prisma.review.delete({ where: { id: reviewId } });
    await this.updatePropertyRating(review.propertyId);

    return { message: 'Review deleted' };
  }

  async reply(reviewId: string, landlordId: string, comment: string) {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: { property: true, reply: true },
    });

    if (!review) throw new NotFoundError('Review');
    if (review.property.landlordId !== landlordId)
      throw new ForbiddenError('Only the property owner can reply');
    if (review.reply)
      throw new BadRequestError('You have already replied to this review');

    const reply = await prisma.reviewReply.create({
      data: {
        reviewId,
        landlordId,
        comment,
      },
    });

    return reply;
  }

  async updateReply(replyId: string, landlordId: string, comment: string) {
    const reply = await prisma.reviewReply.findUnique({
      where: { id: replyId },
    });

    if (!reply) throw new NotFoundError('Reply');
    if (reply.landlordId !== landlordId)
      throw new ForbiddenError('You can only edit your own replies');

    const updated = await prisma.reviewReply.update({
      where: { id: replyId },
      data: { comment },
    });

    return updated;
  }

  private async updatePropertyRating(propertyId: string) {
    const result = await prisma.review.aggregate({
      where: { propertyId, isPublished: true },
      _avg: { overallRating: true },
      _count: { id: true },
    });

    await prisma.property.update({
      where: { id: propertyId },
      data: {
        averageRating: result._avg.overallRating || 0,
        totalReviews: result._count.id,
      },
    });
  }
}

export const reviewService = new ReviewService();
