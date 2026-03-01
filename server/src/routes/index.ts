import { Router } from 'express';
import authRoutes from './auth.routes.js';
import ticketsRoutes from './tickets.routes.js';
import documentsRoutes from './documents.routes.js';
import projectsRoutes from './projects.routes.js';
import walletRoutes from './wallet.routes.js';
import usersRoutes from './users.routes.js';
import notificationsRoutes from './notifications.routes.js';
import ordersRoutes from './orders.routes.js';
import announcementsRoutes from './announcements.routes.js';
import reviewsRoutes from './reviews.routes.js';
import analyticsRoutes from './analytics.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tickets', ticketsRoutes);
router.use('/documents', documentsRoutes);
router.use('/projects', projectsRoutes);
router.use('/wallet', walletRoutes);
router.use('/users', usersRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/orders', ordersRoutes);
router.use('/announcements', announcementsRoutes);
router.use('/reviews', reviewsRoutes);
router.use('/analytics', analyticsRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
