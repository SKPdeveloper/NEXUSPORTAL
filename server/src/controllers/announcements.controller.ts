import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

const createAnnouncementSchema = z.object({
  title: z.string().min(1).max(100),
  content: z.string().min(1),
  visibility: z.enum(['public', 'client', 'internal']).default('client'),
  pinned: z.boolean().default(false),
  publishedAt: z.string().datetime().optional(),
  expiresAt: z.string().datetime().optional(),
});

export async function getAnnouncements(req: Request, res: Response) {
  const { page = '1', limit = '20' } = req.query;

  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const take = parseInt(limit as string);

  // Filter by visibility based on role
  const visibilities: string[] = ['public'];
  if (req.user) {
    visibilities.push('client');
    if (req.user.role === 'manager' || req.user.role === 'admin') {
      visibilities.push('internal');
    }
  }

  const where: any = {
    visibility: { in: visibilities },
    publishedAt: { lte: new Date() },
    OR: [
      { expiresAt: null },
      { expiresAt: { gte: new Date() } },
    ],
  };

  const [announcements, total] = await Promise.all([
    prisma.announcement.findMany({
      where,
      orderBy: [
        { pinned: 'desc' },
        { publishedAt: 'desc' },
      ],
      skip,
      take,
    }),
    prisma.announcement.count({ where }),
  ]);

  res.json({
    announcements,
    pagination: {
      page: parseInt(page as string),
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    },
  });
}

export async function getAnnouncement(req: Request, res: Response) {
  const { id } = req.params;

  const announcement = await prisma.announcement.findUnique({
    where: { id },
  });

  if (!announcement) {
    throw new AppError('Announcement not found', 404);
  }

  // Check visibility access
  if (announcement.visibility === 'internal' && req.user?.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  res.json(announcement);
}

export async function createAnnouncement(req: Request, res: Response) {
  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const result = createAnnouncementSchema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid announcement data', 400);
  }

  const { title, content, visibility, pinned, publishedAt, expiresAt } = result.data;

  // If pinning, unpin other announcements with same visibility
  if (pinned) {
    await prisma.announcement.updateMany({
      where: { visibility, pinned: true },
      data: { pinned: false },
    });
  }

  const announcement = await prisma.announcement.create({
    data: {
      title,
      content,
      visibility,
      pinned,
      authorId: req.user!.id,
      publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    },
  });

  // Create notifications for target audience
  if (!publishedAt || new Date(publishedAt) <= new Date()) {
    let userWhere: any = { status: 'active' };

    if (visibility === 'client') {
      userWhere.role = 'client';
    } else if (visibility === 'internal') {
      userWhere.role = { in: ['manager', 'admin'] };
    }

    const users = await prisma.user.findMany({
      where: userWhere,
      select: { id: true },
    });

    await prisma.notification.createMany({
      data: users.map(u => ({
        userId: u.id,
        type: 'announcement' as const,
        title: `New announcement: ${title}`,
        message: content.slice(0, 100) + (content.length > 100 ? '...' : ''),
        link: `/announcements`,
      })),
    });
  }

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'create_announcement',
      entityType: 'announcement',
      entityId: announcement.id,
      changes: { title, visibility },
      ipAddress: req.ip,
    },
  });

  res.status(201).json(announcement);
}

export async function updateAnnouncement(req: Request, res: Response) {
  const { id } = req.params;

  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const announcement = await prisma.announcement.findUnique({ where: { id } });
  if (!announcement) {
    throw new AppError('Announcement not found', 404);
  }

  const { title, content, visibility, pinned, expiresAt } = req.body;

  const data: any = {};
  if (title) data.title = title;
  if (content) data.content = content;
  if (visibility) data.visibility = visibility;
  if (pinned !== undefined) data.pinned = pinned;
  if (expiresAt !== undefined) data.expiresAt = expiresAt ? new Date(expiresAt) : null;

  // If pinning, unpin others
  if (pinned) {
    await prisma.announcement.updateMany({
      where: { visibility: visibility || announcement.visibility, pinned: true, id: { not: id } },
      data: { pinned: false },
    });
  }

  const updated = await prisma.announcement.update({
    where: { id },
    data,
  });

  res.json(updated);
}

export async function deleteAnnouncement(req: Request, res: Response) {
  const { id } = req.params;

  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  await prisma.announcement.delete({ where: { id } });

  res.json({ message: 'Announcement deleted' });
}
