import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  getReviews,
  getPublishedReviews,
  createReview,
  moderateReview,
  deleteReview,
  getPendingCount,
} from '../controllers/reviews.controller.js';

const router = Router();

// Public endpoint - published reviews
router.get('/published', asyncHandler(getPublishedReviews));

// Protected endpoints
router.use(authenticate);

router.get('/', asyncHandler(getReviews));
router.post('/', asyncHandler(createReview));
router.put('/:id/moderate', asyncHandler(moderateReview));
router.delete('/:id', asyncHandler(deleteReview));
router.get('/pending/count', asyncHandler(getPendingCount));

export default router;
