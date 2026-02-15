import { Request, Response, NextFunction } from 'express';
import { bookingService } from '../services/booking.service';
import { sendSuccess } from '../utils/apiResponse';

export class BookingController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.create(req.user!.userId, req.body);
      sendSuccess(res, booking, 'Booking request created', 201);
    } catch (error) {
      next(error);
    }
  }

  async getMyBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const bookings = await bookingService.getGuestBookings(
        req.user!.userId,
        req.query.status as string
      );
      sendSuccess(res, bookings);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.getById(
        req.params.id,
        req.user!.userId
      );
      sendSuccess(res, booking);
    } catch (error) {
      next(error);
    }
  }

  async confirm(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.confirm(
        req.params.id,
        req.user!.userId,
        req.body.note
      );
      sendSuccess(res, booking, 'Booking confirmed');
    } catch (error) {
      next(error);
    }
  }

  async reject(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.reject(
        req.params.id,
        req.user!.userId,
        req.body.note
      );
      sendSuccess(res, booking, 'Booking rejected');
    } catch (error) {
      next(error);
    }
  }

  async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.cancel(
        req.params.id,
        req.user!.userId,
        req.body.reason
      );
      sendSuccess(res, booking, 'Booking cancelled');
    } catch (error) {
      next(error);
    }
  }

  async complete(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.complete(
        req.params.id,
        req.user!.userId
      );
      sendSuccess(res, booking, 'Booking completed');
    } catch (error) {
      next(error);
    }
  }

  async getPropertyBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const bookings = await bookingService.getPropertyBookings(
        req.params.propertyId,
        req.user!.userId,
        req.query.status as string
      );
      sendSuccess(res, bookings);
    } catch (error) {
      next(error);
    }
  }

  async getLandlordBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const bookings = await bookingService.getLandlordBookings(
        req.user!.userId,
        req.query.status as string
      );
      sendSuccess(res, bookings);
    } catch (error) {
      next(error);
    }
  }

  async checkAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const { propertyId, checkIn, checkOut } = req.body;
      const available = await bookingService.checkAvailability(
        propertyId,
        new Date(checkIn),
        new Date(checkOut)
      );
      sendSuccess(res, { available });
    } catch (error) {
      next(error);
    }
  }

  async calculatePrice(req: Request, res: Response, next: NextFunction) {
    try {
      const { propertyId, checkIn, checkOut } = req.body;
      const pricing = await bookingService.calculatePriceForDates(
        propertyId,
        checkIn,
        checkOut
      );
      sendSuccess(res, pricing);
    } catch (error) {
      next(error);
    }
  }
}

export const bookingController = new BookingController();
