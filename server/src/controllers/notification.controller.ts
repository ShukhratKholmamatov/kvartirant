import { Request, Response, NextFunction } from 'express';
import { notificationService } from '../services/notification.service';
import { sendSuccess, sendPaginated } from '../utils/apiResponse';

export class NotificationController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.getUserNotifications(
        req.user!.userId,
        Number(req.query.page) || 1,
        Number(req.query.limit) || 20
      );
      sendPaginated(
        res,
        result.notifications,
        result.total,
        result.page,
        result.limit
      );
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.markAsRead(
        req.params.id,
        req.user!.userId
      );
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async markAllAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.markAllAsRead(req.user!.userId);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getUnreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.getUnreadCount(req.user!.userId);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }
}

export const notificationController = new NotificationController();
