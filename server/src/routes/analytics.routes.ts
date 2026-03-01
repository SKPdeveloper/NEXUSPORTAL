import { Router } from 'express';
import { getAnalytics } from '../controllers/analytics.controller.js';
import { authenticate, requireManager } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);
router.use(requireManager);

router.get('/', asyncHandler(getAnalytics));

export default router;
