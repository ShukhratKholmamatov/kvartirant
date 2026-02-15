import { Request, Response, NextFunction } from 'express';
import { favoriteService } from '../services/favorite.service';
import { sendSuccess } from '../utils/apiResponse';

export class FavoriteController {
  async toggle(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await favoriteService.toggle(
        req.user!.userId,
        req.params.propertyId
      );
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const favorites = await favoriteService.getUserFavorites(req.user!.userId);
      sendSuccess(res, favorites);
    } catch (error) {
      next(error);
    }
  }
}

export const favoriteController = new FavoriteController();
