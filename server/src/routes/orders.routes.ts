import { Router } from 'express';
import { getOrders, getOrder, createOrder, updateOrderStatus } from '../controllers/orders.controller.js';
import { authenticate, requireManager } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(getOrders));
router.get('/:id', asyncHandler(getOrder));
router.post('/', asyncHandler(createOrder));
router.patch('/:id/status', requireManager, asyncHandler(updateOrderStatus));

export default router;
