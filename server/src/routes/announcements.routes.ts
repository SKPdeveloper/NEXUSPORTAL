import { Router } from 'express';
import { getAnnouncements, getAnnouncement, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../controllers/announcements.controller.js';
import { authenticate, requireManager } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// Public can view announcements (filtered by visibility)
router.get('/', asyncHandler(getAnnouncements));
router.get('/:id', asyncHandler(getAnnouncement));

// Protected routes
router.use(authenticate);
router.post('/', requireManager, asyncHandler(createAnnouncement));
router.patch('/:id', requireManager, asyncHandler(updateAnnouncement));
router.delete('/:id', requireManager, asyncHandler(deleteAnnouncement));

export default router;
