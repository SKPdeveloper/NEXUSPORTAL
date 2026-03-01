import { Router } from 'express';
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from '../controllers/notifications.controller.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(getNotifications));
router.patch('/:id/read', asyncHandler(markAsRead));
router.post('/mark-all-read', asyncHandler(markAllAsRead));
router.delete('/:id', asyncHandler(deleteNotification));

export default router;
