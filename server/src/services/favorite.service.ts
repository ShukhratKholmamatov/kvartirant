import prisma from '../config/database';

export class FavoriteService {
  async toggle(userId: string, propertyId: string) {
    const existing = await prisma.favorite.findUnique({
      where: { userId_propertyId: { userId, propertyId } },
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return { isFavorited: false };
    }

    await prisma.favorite.create({
      data: { userId, propertyId },
    });

    return { isFavorited: true };
  }

  async getUserFavorites(userId: string) {
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        property: {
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
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return favorites;
  }

  async isFavorited(userId: string, propertyId: string) {
    const favorite = await prisma.favorite.findUnique({
      where: { userId_propertyId: { userId, propertyId } },
    });
    return !!favorite;
  }
}

export const favoriteService = new FavoriteService();
