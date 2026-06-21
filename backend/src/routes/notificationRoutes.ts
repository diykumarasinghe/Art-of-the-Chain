import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../controllers/notificationController.js';

const router = Router();

router.use(authenticate as any);

router.get('/', getMyNotifications as any);
router.patch('/read-all', markAllNotificationsAsRead as any);
router.patch('/:id/read', markNotificationAsRead as any);

export default router;
