import { Request, Response, NextFunction } from 'express';
import { adminService } from '../services/admin.service';
import { sendSuccess, sendPaginated } from '../utils/apiResponse';
import prisma from '../config/database';

export class AdminController {
  // Dashboard
  async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await adminService.getDashboard();
      sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  // Users
  async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getUsers({
        role: req.query.role as string,
        search: req.query.search as string,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
      });
      sendPaginated(res, result.users, result.total, result.page, result.limit);
    } catch (error) {
      next(error);
    }
  }

  async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await adminService.getUserById(req.params.id);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }

  async changeRole(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await adminService.changeUserRole(req.params.id, req.body.role);
      sendSuccess(res, user, 'Role updated');
    } catch (error) {
      next(error);
    }
  }

  async banUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await adminService.banUser(
        req.params.id,
        req.body.isBanned,
        req.body.banReason
      );
      sendSuccess(res, user, req.body.isBanned ? 'User banned' : 'User unbanned');
    } catch (error) {
      next(error);
    }
  }

  async verifyUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await adminService.verifyUser(req.params.id);
      sendSuccess(res, user, 'User verified');
    } catch (error) {
      next(error);
    }
  }

  // Properties
  async getProperties(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getProperties({
        status: req.query.status as string,
        search: req.query.search as string,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
      });
      sendPaginated(res, result.properties, result.total, result.page, result.limit);
    } catch (error) {
      next(error);
    }
  }

  async approveProperty(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await adminService.approveProperty(req.params.id);
      sendSuccess(res, property, 'Property approved');
    } catch (error) {
      next(error);
    }
  }

  async rejectProperty(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await adminService.rejectProperty(
        req.params.id,
        req.body.rejectionReason
      );
      sendSuccess(res, property, 'Property rejected');
    } catch (error) {
      next(error);
    }
  }

  async suspendProperty(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await adminService.suspendProperty(req.params.id);
      sendSuccess(res, property, 'Property suspended');
    } catch (error) {
      next(error);
    }
  }

  async toggleFeatured(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await adminService.toggleFeatured(req.params.id);
      sendSuccess(res, property, 'Featured status updated');
    } catch (error) {
      next(error);
    }
  }

  async deleteProperty(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.deleteProperty(req.params.id);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  // Bookings
  async getBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getBookings({
        status: req.query.status as string,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
      });
      sendPaginated(res, result.bookings, result.total, result.page, result.limit);
    } catch (error) {
      next(error);
    }
  }

  async cancelBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await adminService.adminCancelBooking(
        req.params.id,
        req.body.reason
      );
      sendSuccess(res, booking, 'Booking cancelled');
    } catch (error) {
      next(error);
    }
  }

  // Reviews
  async getReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getReviews({
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
      });
      sendPaginated(res, result.reviews, result.total, result.page, result.limit);
    } catch (error) {
      next(error);
    }
  }

  async toggleReview(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await adminService.toggleReviewPublished(req.params.id);
      sendSuccess(res, review, 'Review visibility updated');
    } catch (error) {
      next(error);
    }
  }

  async deleteReview(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.deleteReview(req.params.id);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  // Analytics
  async getAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getAnalytics(req.query.period as string);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  // Contact submissions
  async getContactSubmissions(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getContactSubmissions(
        Number(req.query.page) || 1,
        Number(req.query.limit) || 20
      );
      sendPaginated(res, result.submissions, result.total, result.page, result.limit);
    } catch (error) {
      next(error);
    }
  }

  async resolveSubmission(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.resolveSubmission(req.params.id);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  // Contact form (public)
  async submitContact(req: Request, res: Response, next: NextFunction) {
    try {
      const submission = await prisma.contactSubmission.create({
        data: req.body,
      });
      sendSuccess(res, submission, 'Message sent successfully', 201);
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();
