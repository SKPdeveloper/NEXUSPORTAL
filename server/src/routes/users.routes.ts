import { Router } from 'express';
import { getClients, getClient, updateProfile, updateClientStatus, getManagers } from '../controllers/users.controller.js';
import { authenticate, requireManager } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);

router.get('/clients', requireManager, asyncHandler(getClients));
router.get('/clients/:id', asyncHandler(getClient));
router.patch('/clients/:id/status', requireManager, asyncHandler(updateClientStatus));
router.get('/managers', asyncHandler(getManagers));
router.patch('/profile', asyncHandler(updateProfile));

export default router;
