import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';

// Отримати всі відгуки (для адмінів/менеджерів - всі, для клієнтів - тільки свої та approved)
export async function getReviews(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let where: any = {};

    // Клієнти бачать тільки approved відгуки або свої власні
    if (user.role === 'client') {
      where = {
        OR: [
          { status: 'approved' },
          { authorId: userId },
        ],
      };
    }

    const reviews = await prisma.review.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            jobTitle: true,
            company: true,
            role: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        reviewedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ reviews });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Failed to get reviews' });
  }
}

// Отримати опубліковані відгуки (для публічної сторінки)
export async function getPublishedReviews(req: Request, res: Response) {
  try {
    const reviews = await prisma.review.findMany({
      where: { status: 'approved' },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            jobTitle: true,
            company: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    res.json({ reviews });
  } catch (error) {
    console.error('Get published reviews error:', error);
    res.status(500).json({ error: 'Failed to get reviews' });
  }
}

// Створити відгук
export async function createReview(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const { rating, text, projectId } = req.body;

    // Валідація
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    if (!text || text.trim().length < 10) {
      return res.status(400).json({ error: 'Review text must be at least 10 characters' });
    }

    // Перевірити, чи клієнт має доступ до проекту (якщо вказано)
    if (projectId) {
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          clientId: userId,
        },
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
    }

    const review = await prisma.review.create({
      data: {
        authorId: userId,
        rating,
        text: text.trim(),
        projectId,
        status: 'pending',
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            jobTitle: true,
            company: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json({ review });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Failed to create review' });
  }
}

// Модерація відгуку (approve/reject) - тільки для адмінів/менеджерів
export async function moderateReview(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { action } = req.body;

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user || user.role === 'client') {
      return res.status(403).json({ error: 'Only managers and admins can moderate reviews' });
    }

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be approve or reject' });
    }

    const review = await prisma.review.update({
      where: { id },
      data: {
        status: action === 'approve' ? 'approved' : 'rejected',
        reviewedById: userId,
        reviewedAt: new Date(),
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    res.json({ review });
  } catch (error) {
    console.error('Moderate review error:', error);
    res.status(500).json({ error: 'Failed to moderate review' });
  }
}

// Видалити відгук
export async function deleteReview(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const review = await prisma.review.findUnique({ where: { id } });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // Клієнт може видалити тільки свій відгук, адмін/менеджер - будь-який
    if (user?.role === 'client' && review.authorId !== userId) {
      return res.status(403).json({ error: 'You can only delete your own reviews' });
    }

    await prisma.review.delete({ where: { id } });

    res.json({ success: true });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ error: 'Failed to delete review' });
  }
}

// Отримати кількість pending відгуків (для адмінів/менеджерів)
export async function getPendingCount(req: Request, res: Response) {
  try {
    const count = await prisma.review.count({
      where: { status: 'pending' },
    });

    res.json({ count });
  } catch (error) {
    console.error('Get pending count error:', error);
    res.status(500).json({ error: 'Failed to get pending count' });
  }
}
