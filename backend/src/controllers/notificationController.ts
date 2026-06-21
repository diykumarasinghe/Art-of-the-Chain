import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';

/**
 * @desc    Get currently logged in user's notifications
 * @route   GET /api/notifications
 * @access  Private
 */
export const getMyNotifications = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const isUserAdmin = req.user?.role === 'ADMIN';
    let query: any = {};

    if (isUserAdmin) {
      query = { recipientRole: 'ADMIN' };
    } else {
      query = { recipientId: req.user!._id, recipientRole: 'USER' };
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50); // limit to recent 50 notifications

    res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark a specific notification as read
 * @route   PATCH /api/notifications/:id/read
 * @access  Private
 */
export const markNotificationAsRead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const notification = await Notification.findById(id);

    if (!notification) {
      res.status(404).json({ message: 'Notification not found.' });
      return;
    }

    // Authorization check
    if (notification.recipientRole === 'ADMIN') {
      if (req.user?.role !== 'ADMIN') {
        res.status(403).json({ message: 'Not authorized to read this notification.' });
        return;
      }
    } else {
      if (notification.recipientId?.toString() !== req.user!._id.toString()) {
        res.status(403).json({ message: 'Not authorized to read this notification.' });
        return;
      }
    }

    notification.read = true;
    await notification.save();

    res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all of current user's notifications as read
 * @route   PATCH /api/notifications/read-all
 * @access  Private
 */
export const markAllNotificationsAsRead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const isUserAdmin = req.user?.role === 'ADMIN';
    let query: any = {};

    if (isUserAdmin) {
      query = { recipientRole: 'ADMIN', read: false };
    } else {
      query = { recipientId: req.user!._id, recipientRole: 'USER', read: false };
    }

    await Notification.updateMany(query, { $set: { read: true } });

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read.',
    });
  } catch (error) {
    next(error);
  }
};
