import { Request, Response, NextFunction } from 'express';
import { reviewService } from '../services/review.service';
import { sendSuccess, sendPaginated } from '../utils/apiResponse';

export class ReviewController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await reviewService.create(req.user!.userId, req.body);
      sendSuccess(res, review, 'Review submitted', 201);
    } catch (error) {
      next(error);
    }
  }

  async getByProperty(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await reviewService.getByProperty(
        req.params.propertyId,
        Number(req.query.page) || 1,
        Number(req.query.limit) || 10
      );
      sendPaginated(res, result.reviews, result.total, result.page, result.limit);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await reviewService.update(
        req.params.id,
        req.user!.userId,
        req.body
      );
      sendSuccess(res, review, 'Review updated');
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await reviewService.delete(req.params.id, req.user!.userId);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async reply(req: Request, res: Response, next: NextFunction) {
    try {
      const reply = await reviewService.reply(
        req.params.id,
        req.user!.userId,
        req.body.comment
      );
      sendSuccess(res, reply, 'Reply posted', 201);
    } catch (error) {
      next(error);
    }
  }

  async updateReply(req: Request, res: Response, next: NextFunction) {
    try {
      const reply = await reviewService.updateReply(
        req.params.replyId,
        req.user!.userId,
        req.body.comment
      );
      sendSuccess(res, reply, 'Reply updated');
    } catch (error) {
      next(error);
    }
  }
}

export const reviewController = new ReviewController();
