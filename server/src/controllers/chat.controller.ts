import { Request, Response, NextFunction } from 'express';
import { chatService } from '../services/chat.service';
import { sendSuccess, sendPaginated } from '../utils/apiResponse';

export class ChatController {
  async getConversations(req: Request, res: Response, next: NextFunction) {
    try {
      const conversations = await chatService.getConversations(req.user!.userId);
      sendSuccess(res, conversations);
    } catch (error) {
      next(error);
    }
  }

  async createConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const { receiverId, message, propertyId } = req.body;
      const conversation = await chatService.createConversation(
        req.user!.userId,
        receiverId,
        message,
        propertyId
      );
      sendSuccess(res, conversation, 'Conversation started', 201);
    } catch (error) {
      next(error);
    }
  }

  async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await chatService.getMessages(
        req.params.id,
        req.user!.userId,
        Number(req.query.page) || 1,
        Number(req.query.limit) || 50
      );
      sendPaginated(res, result.messages, result.total, result.page, result.limit);
    } catch (error) {
      next(error);
    }
  }

  async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const message = await chatService.sendMessage(
        req.params.id,
        req.user!.userId,
        req.body.content
      );
      sendSuccess(res, message, 'Message sent', 201);
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await chatService.markAsRead(
        req.params.id,
        req.user!.userId
      );
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getUnreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await chatService.getUnreadCount(req.user!.userId);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }
}

export const chatController = new ChatController();
