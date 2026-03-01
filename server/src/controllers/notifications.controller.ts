import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';

export async function getNotifications(req: Request, res: Response) {
  const { unreadOnly = 'false', limit = '20' } = req.query;

  const where: any = { userId: req.user!.id };
  if (unreadOnly === 'true') {
    where.read = false;
  }

  const notifications = await prisma.notification.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: parseInt(limit as string),
  });

  const unreadCount = await prisma.notification.count({
    where: { userId: req.user!.id, read: false },
  });

  res.json({
    notifications,
    unreadCount,
  });
}

export async function markAsRead(req: Request, res: Response) {
  const { id } = req.params;

  await prisma.notification.updateMany({
    where: { id, userId: req.user!.id },
    data: { read: true },
  });

  res.json({ success: true });
}

export async function markAllAsRead(req: Request, res: Response) {
  await prisma.notification.updateMany({
    where: { userId: req.user!.id, read: false },
    data: { read: true },
  });

  res.json({ success: true });
}

export async function deleteNotification(req: Request, res: Response) {
  const { id } = req.params;

  await prisma.notification.deleteMany({
    where: { id, userId: req.user!.id },
  });

  res.json({ success: true });
}
