import { Prisma, PropertyStatus } from '@prisma/client';
import prisma from '../config/database';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import slugify from 'slugify';

export class PropertyService {
  async create(landlordId: string, data: any) {
    const slug = await this.generateUniqueSlug(data.title);

    const { amenityIds, ...propertyData } = data;

    const property = await prisma.property.create({
      data: {
        ...propertyData,
        slug,
        landlordId,
        amenities: amenityIds?.length
          ? {
              create: amenityIds.map((amenityId: string) => ({
                amenityId,
              })),
            }
          : undefined,
      },
      include: {
        amenities: { include: { amenity: true } },
        photos: true,
        landlord: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            verifiedBadge: true,
          },
        },
      },
    });

    return property;
  }

  async update(propertyId: string, landlordId: string, data: any) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');
    if (property.landlordId !== landlordId)
      throw new ForbiddenError('You can only edit your own properties');

    const { amenityIds, ...updateData } = data;

    // If title changes, regenerate slug
    if (updateData.title && updateData.title !== property.title) {
      updateData.slug = await this.generateUniqueSlug(updateData.title);
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Update amenities if provided
      if (amenityIds) {
        await tx.propertyAmenity.deleteMany({
          where: { propertyId },
        });
        if (amenityIds.length > 0) {
          await tx.propertyAmenity.createMany({
            data: amenityIds.map((amenityId: string) => ({
              propertyId,
              amenityId,
            })),
          });
        }
      }

      return tx.property.update({
        where: { id: propertyId },
        data: updateData,
        include: {
          amenities: { include: { amenity: true } },
          photos: { orderBy: { sortOrder: 'asc' } },
          landlord: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatarUrl: true,
              verifiedBadge: true,
            },
          },
        },
      });
    });

    return updated;
  }

  async delete(propertyId: string, landlordId: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');
    if (property.landlordId !== landlordId)
      throw new ForbiddenError('You can only delete your own properties');

    await prisma.property.delete({ where: { id: propertyId } });
    return { message: 'Property deleted successfully' };
  }

  async getBySlug(slug: string, userId?: string) {
    const property = await prisma.property.findUnique({
      where: { slug },
      include: {
        photos: { orderBy: { sortOrder: 'asc' } },
        amenities: { include: { amenity: true } },
        landlord: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            bio: true,
            verifiedBadge: true,
            createdAt: true,
            _count: {
              select: {
                properties: { where: { status: 'APPROVED' } },
              },
            },
          },
        },
        _count: {
          select: {
            reviews: true,
            bookings: { where: { status: 'COMPLETED' } },
          },
        },
      },
    });

    if (!property) {
      throw new NotFoundError('Property');
    }

    // Allow owner to view their own property regardless of status
    const isOwner = userId && property.landlordId === userId;
    if (property.status !== 'APPROVED' && !isOwner) {
      throw new NotFoundError('Property');
    }

    return property;
  }

  async search(params: {
    city?: string;
    checkIn?: string;
    checkOut?: string;
    minPrice?: number;
    maxPrice?: number;
    guests?: number;
    propertyType?: string;
    amenities?: string;
    rooms?: number;
    sort?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(50, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.PropertyWhereInput = {
      status: 'APPROVED',
    };

    if (params.city) {
      where.city = { equals: params.city, mode: 'insensitive' };
    }

    if (params.minPrice || params.maxPrice) {
      where.pricePerNight = {};
      if (params.minPrice) where.pricePerNight.gte = params.minPrice;
      if (params.maxPrice) where.pricePerNight.lte = params.maxPrice;
    }

    if (params.guests) {
      where.maxGuests = { gte: params.guests };
    }

    if (params.propertyType) {
      where.propertyType = params.propertyType as any;
    }

    if (params.rooms) {
      where.rooms = { gte: params.rooms };
    }

    if (params.amenities) {
      const amenityNames = params.amenities.split(',');
      where.amenities = {
        some: {
          amenity: {
            name: { in: amenityNames },
          },
        },
      };
    }

    // Exclude properties that are booked for the requested dates
    if (params.checkIn && params.checkOut) {
      const checkIn = new Date(params.checkIn);
      const checkOut = new Date(params.checkOut);

      where.AND = [
        {
          bookings: {
            none: {
              status: { in: ['CONFIRMED', 'PENDING'] },
              checkIn: { lt: checkOut },
              checkOut: { gt: checkIn },
            },
          },
        },
        {
          blockedDates: {
            none: {
              startDate: { lt: checkOut },
              endDate: { gt: checkIn },
            },
          },
        },
      ];
    }

    // Sort options
    let orderBy: Prisma.PropertyOrderByWithRelationInput = { createdAt: 'desc' };
    switch (params.sort) {
      case 'price_asc':
        orderBy = { pricePerNight: 'asc' };
        break;
      case 'price_desc':
        orderBy = { pricePerNight: 'desc' };
        break;
      case 'rating':
        orderBy = { averageRating: 'desc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
    }

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          photos: { where: { isPrimary: true }, take: 1 },
          amenities: { include: { amenity: true } },
          landlord: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatarUrl: true,
              verifiedBadge: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);

    return { properties, total, page, limit };
  }

  async getFeatured() {
    const properties = await prisma.property.findMany({
      where: { status: 'APPROVED', isFeatured: true },
      include: {
        photos: { where: { isPrimary: true }, take: 1 },
        landlord: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            verifiedBadge: true,
          },
        },
      },
      take: 8,
      orderBy: { averageRating: 'desc' },
    });

    return properties;
  }

  async getMyProperties(landlordId: string, status?: string) {
    const where: Prisma.PropertyWhereInput = { landlordId };
    if (status) {
      where.status = status as PropertyStatus;
    }

    const properties = await prisma.property.findMany({
      where,
      include: {
        photos: { where: { isPrimary: true }, take: 1 },
        _count: {
          select: {
            bookings: true,
            reviews: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return properties;
  }

  async submitForApproval(propertyId: string, landlordId: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');
    if (property.landlordId !== landlordId)
      throw new ForbiddenError('You can only submit your own properties');
    if (property.status !== 'DRAFT' && property.status !== 'REJECTED')
      throw new BadRequestError('Property can only be submitted from Draft or Rejected status');

    const updated = await prisma.property.update({
      where: { id: propertyId },
      data: { status: 'PENDING_APPROVAL' },
    });

    return updated;
  }

  async addPhotos(propertyId: string, landlordId: string, files: Express.Multer.File[]) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');
    if (property.landlordId !== landlordId)
      throw new ForbiddenError('You can only add photos to your own properties');

    const existingCount = await prisma.propertyPhoto.count({
      where: { propertyId },
    });

    const photos = await prisma.propertyPhoto.createMany({
      data: files.map((file, index) => ({
        propertyId,
        url: `/uploads/${file.filename}`,
        sortOrder: existingCount + index,
        isPrimary: existingCount === 0 && index === 0,
      })),
    });

    const allPhotos = await prisma.propertyPhoto.findMany({
      where: { propertyId },
      orderBy: { sortOrder: 'asc' },
    });

    return allPhotos;
  }

  async deletePhoto(propertyId: string, photoId: string, landlordId: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');
    if (property.landlordId !== landlordId)
      throw new ForbiddenError('You can only delete photos from your own properties');

    await prisma.propertyPhoto.delete({ where: { id: photoId } });
    return { message: 'Photo deleted' };
  }

  async getAvailability(propertyId: string) {
    const [blockedDates, bookings] = await Promise.all([
      prisma.blockedDate.findMany({
        where: { propertyId },
        select: { startDate: true, endDate: true, reason: true },
      }),
      prisma.booking.findMany({
        where: {
          propertyId,
          status: { in: ['CONFIRMED', 'PENDING'] },
          checkOut: { gte: new Date() },
        },
        select: { checkIn: true, checkOut: true, status: true },
      }),
    ]);

    return { blockedDates, bookings };
  }

  async addBlockedDate(
    propertyId: string,
    landlordId: string,
    startDate: string,
    endDate: string,
    reason?: string
  ) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');
    if (property.landlordId !== landlordId)
      throw new ForbiddenError('You can only manage your own properties');

    const blocked = await prisma.blockedDate.create({
      data: {
        propertyId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
      },
    });

    return blocked;
  }

  async removeBlockedDate(propertyId: string, dateId: string, landlordId: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) throw new NotFoundError('Property');
    if (property.landlordId !== landlordId)
      throw new ForbiddenError('You can only manage your own properties');

    await prisma.blockedDate.delete({ where: { id: dateId } });
    return { message: 'Blocked date removed' };
  }

  async getCities() {
    const cities = await prisma.city.findMany({
      orderBy: { name: 'asc' },
    });

    // Count properties per city
    const citiesWithCounts = await Promise.all(
      cities.map(async (city) => {
        const count = await prisma.property.count({
          where: { city: city.name, status: 'APPROVED' },
        });
        return { ...city, propertyCount: count };
      })
    );

    return citiesWithCounts;
  }

  async getAmenities() {
    return prisma.amenity.findMany({
      orderBy: { category: 'asc' },
    });
  }

  private async generateUniqueSlug(title: string): Promise<string> {
    const baseSlug = slugify(title, { lower: true, strict: true });
    const suffix = Math.random().toString(36).substring(2, 8);
    const slug = `${baseSlug}-${suffix}`;

    const existing = await prisma.property.findUnique({ where: { slug } });
    if (existing) {
      return this.generateUniqueSlug(title);
    }

    return slug;
  }
}

export const propertyService = new PropertyService();
