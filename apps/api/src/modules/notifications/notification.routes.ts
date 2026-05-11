import { Router } from 'express';
import { notificationService } from './notification.service';
import { authenticate } from '../../middlewares/auth.middleware';
import { sendSuccess } from '../../utils/response';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const unreadOnly = req.query.unread === 'true';
  const notifications = await notificationService.getUserNotifications(req.user!._id, unreadOnly);
  sendSuccess(res, notifications);
}));

router.get('/count', asyncHandler(async (req, res) => {
  const count = await notificationService.getUnreadCount(req.user!._id);
  sendSuccess(res, { count });
}));

router.patch('/:id/read', asyncHandler(async (req, res) => {
  await notificationService.markRead(req.params.id, req.user!._id);
  sendSuccess(res, { message: 'Marked as read' });
}));

router.patch('/read-all', asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user!._id);
  sendSuccess(res, { message: 'All notifications marked as read' });
}));

export default router;
