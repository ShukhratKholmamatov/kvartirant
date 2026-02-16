import { Request, Response, NextFunction } from 'express';
import { propertyService } from '../services/property.service';
import { sendSuccess, sendPaginated } from '../utils/apiResponse';

export class PropertyController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await propertyService.create(req.user!.userId, req.body);
      sendSuccess(res, property, 'Property created', 201);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await propertyService.update(
        req.params.id,
        req.user!.userId,
        req.body
      );
      sendSuccess(res, property, 'Property updated');
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await propertyService.delete(req.params.id, req.user!.userId);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await propertyService.getBySlug(req.params.slug, req.user?.userId);
      sendSuccess(res, property);
    } catch (error) {
      next(error);
    }
  }

  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await propertyService.search({
        city: req.query.city as string,
        checkIn: req.query.checkIn as string,
        checkOut: req.query.checkOut as string,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        guests: req.query.guests ? Number(req.query.guests) : undefined,
        propertyType: req.query.propertyType as string,
        amenities: req.query.amenities as string,
        rooms: req.query.rooms ? Number(req.query.rooms) : undefined,
        sort: req.query.sort as string,
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
      });
      sendPaginated(res, result.properties, result.total, result.page, result.limit);
    } catch (error) {
      next(error);
    }
  }

  async getFeatured(req: Request, res: Response, next: NextFunction) {
    try {
      const properties = await propertyService.getFeatured();
      sendSuccess(res, properties);
    } catch (error) {
      next(error);
    }
  }

  async getMyProperties(req: Request, res: Response, next: NextFunction) {
    try {
      const properties = await propertyService.getMyProperties(
        req.user!.userId,
        req.query.status as string
      );
      sendSuccess(res, properties);
    } catch (error) {
      next(error);
    }
  }

  async submitForApproval(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await propertyService.submitForApproval(
        req.params.id,
        req.user!.userId
      );
      sendSuccess(res, property, 'Property submitted for approval');
    } catch (error) {
      next(error);
    }
  }

  async addPhotos(req: Request, res: Response, next: NextFunction) {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ success: false, message: 'No files uploaded' });
      }
      const photos = await propertyService.addPhotos(
        req.params.id,
        req.user!.userId,
        files
      );
      sendSuccess(res, photos, 'Photos uploaded');
    } catch (error) {
      next(error);
    }
  }

  async deletePhoto(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await propertyService.deletePhoto(
        req.params.id,
        req.params.photoId,
        req.user!.userId
      );
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await propertyService.getAvailability(req.params.id);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async addBlockedDate(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await propertyService.addBlockedDate(
        req.params.id,
        req.user!.userId,
        req.body.startDate,
        req.body.endDate,
        req.body.reason
      );
      sendSuccess(res, result, 'Dates blocked', 201);
    } catch (error) {
      next(error);
    }
  }

  async removeBlockedDate(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await propertyService.removeBlockedDate(
        req.params.id,
        req.params.dateId,
        req.user!.userId
      );
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getCities(req: Request, res: Response, next: NextFunction) {
    try {
      const cities = await propertyService.getCities();
      sendSuccess(res, cities);
    } catch (error) {
      next(error);
    }
  }

  async getAmenities(req: Request, res: Response, next: NextFunction) {
    try {
      const amenities = await propertyService.getAmenities();
      sendSuccess(res, amenities);
    } catch (error) {
      next(error);
    }
  }
}

export const propertyController = new PropertyController();
