import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

const shareDocumentSchema = z.object({
  userIds: z.array(z.string()).min(1),
  expiresAt: z.string().datetime().optional(),
});

export async function getDocuments(req: Request, res: Response) {
  const { category, page = '1', limit = '20' } = req.query;

  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const take = parseInt(limit as string);

  let where: any = {};

  if (req.user!.role === 'client') {
    // Clients see their own documents OR documents shared with them
    where = {
      OR: [
        { ownerId: req.user!.id },
        { accessGrants: { some: { userId: req.user!.id } } },
      ],
    };
  }

  if (category) {
    where.category = category;
  }

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where,
      include: {
        owner: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
        _count: { select: { accessGrants: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.document.count({ where }),
  ]);

  res.json({
    documents,
    pagination: {
      page: parseInt(page as string),
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    },
  });
}

export async function getDocument(req: Request, res: Response) {
  const { id } = req.params;

  const document = await prisma.document.findUnique({
    where: { id },
    include: {
      owner: {
        select: { id: true, firstName: true, lastName: true, avatar: true },
      },
      accessGrants: {
        include: {
          user: {
            select: { id: true, firstName: true, lastName: true, email: true, avatar: true },
          },
        },
      },
      versions: {
        orderBy: { version: 'desc' },
      },
    },
  });

  if (!document) {
    throw new AppError('Document not found', 404);
  }

  // Check access
  if (req.user!.role === 'client') {
    const hasAccess = document.accessGrants.some(g => g.userId === req.user!.id);
    if (!hasAccess) {
      throw new AppError('Access denied', 403);
    }
  }

  res.json(document);
}

export async function createDocument(req: Request, res: Response) {
  // Both clients and managers can upload documents
  const file = req.file;

  if (!file) {
    throw new AppError('File is required', 400);
  }

  const { title, description, category, tags, watermark } = req.body;

  // Parse tags if it's a string
  let parsedTags: string[] = [];
  if (tags) {
    try {
      parsedTags = typeof tags === 'string' ? JSON.parse(tags) : tags;
    } catch {
      parsedTags = typeof tags === 'string' ? tags.split(',').map((t: string) => t.trim()) : [];
    }
  }

  const document = await prisma.document.create({
    data: {
      title: title || file.originalname,
      description,
      filename: file.originalname,
      filepath: file.path,
      mimeType: file.mimetype,
      size: file.size,
      category: category || 'other',
      tags: parsedTags,
      watermark: watermark === 'true' || watermark === true,
      ownerId: req.user!.id,
    },
    include: {
      owner: {
        select: { id: true, firstName: true, lastName: true, avatar: true },
      },
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'upload_document',
      entityType: 'document',
      entityId: document.id,
      changes: { title: document.title },
      ipAddress: req.ip,
    },
  });

  res.status(201).json(document);
}

export async function shareDocument(req: Request, res: Response) {
  const { id } = req.params;

  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const result = shareDocumentSchema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid share data', 400);
  }

  const document = await prisma.document.findUnique({ where: { id } });
  if (!document) {
    throw new AppError('Document not found', 404);
  }

  const { userIds, expiresAt } = result.data;

  // Create access grants
  const grants = await Promise.all(
    userIds.map(userId =>
      prisma.documentAccess.upsert({
        where: { documentId_userId: { documentId: id, userId } },
        create: {
          documentId: id,
          userId,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
        },
        update: {
          expiresAt: expiresAt ? new Date(expiresAt) : null,
        },
      })
    )
  );

  // Notify users
  await prisma.notification.createMany({
    data: userIds.map(userId => ({
      userId,
      type: 'document' as const,
      title: `New document shared with you`,
      message: document.title,
      link: `/documents/${id}`,
    })),
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'share_document',
      entityType: 'document',
      entityId: id,
      changes: { sharedWith: userIds },
      ipAddress: req.ip,
    },
  });

  res.json({ grants, sharedCount: grants.length });
}

export async function revokeAccess(req: Request, res: Response) {
  const { id, userId } = req.params;

  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  await prisma.documentAccess.delete({
    where: { documentId_userId: { documentId: id, userId } },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'revoke_document_access',
      entityType: 'document',
      entityId: id,
      changes: { revokedFrom: userId },
      ipAddress: req.ip,
    },
  });

  res.json({ message: 'Access revoked' });
}

export async function deleteDocument(req: Request, res: Response) {
  const { id } = req.params;

  const document = await prisma.document.findUnique({ where: { id } });
  if (!document) {
    throw new AppError('Document not found', 404);
  }

  // Clients can only delete their own documents
  if (req.user!.role === 'client' && document.ownerId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  // Delete access grants first
  await prisma.documentAccess.deleteMany({ where: { documentId: id } });
  await prisma.document.delete({ where: { id } });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'delete_document',
      entityType: 'document',
      entityId: id,
      changes: { title: document.title },
      ipAddress: req.ip,
    },
  });

  res.json({ message: 'Document deleted' });
}
