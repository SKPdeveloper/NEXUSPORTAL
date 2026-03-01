import { Router } from 'express';
import { getWallet, deposit, getBalance } from '../controllers/wallet.controller.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(getWallet));
router.get('/balance', asyncHandler(getBalance));
router.post('/deposit', asyncHandler(deposit));

export default router;
