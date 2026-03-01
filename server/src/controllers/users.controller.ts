import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

const updateProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  displayName: z.string().optional(),
  phone: z.string().optional(),
  jobTitle: z.string().optional(),
  bio: z.string().max(500).optional(),
  avatar: z.string().optional(),
});

export async function getClients(req: Request, res: Response) {
  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const { status, search, page = '1', limit = '20' } = req.query;

  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const take = parseInt(limit as string);

  const where: any = { role: 'client' };

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { firstName: { contains: search as string, mode: 'insensitive' } },
      { lastName: { contains: search as string, mode: 'insensitive' } },
      { email: { contains: search as string, mode: 'insensitive' } },
      { company: { contains: search as string, mode: 'insensitive' } },
    ];
  }

  const [clients, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        displayName: true,
        avatar: true,
        phone: true,
        jobTitle: true,
        company: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
        _count: {
          select: {
            tickets: true,
            projects: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.user.count({ where }),
  ]);

  res.json({
    clients,
    pagination: {
      page: parseInt(page as string),
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    },
  });
}

export async function getClient(req: Request, res: Response) {
  const { id } = req.params;

  if (req.user!.role === 'client' && req.user!.id !== id) {
    throw new AppError('Access denied', 403);
  }

  const client = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      displayName: true,
      avatar: true,
      phone: true,
      jobTitle: true,
      company: true,
      bio: true,
      status: true,
      createdAt: true,
      lastLoginAt: true,
      tickets: {
        select: { id: true, number: true, subject: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
      projects: {
        select: { id: true, name: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
      _count: {
        select: { tickets: true, projects: true, sharedDocuments: true },
      },
    },
  });

  if (!client) {
    throw new AppError('Client not found', 404);
  }

  res.json(client);
}

export async function updateProfile(req: Request, res: Response) {
  const result = updateProfileSchema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid profile data', 400);
  }

  const data = result.data;

  if (data.firstName && data.lastName && !data.displayName) {
    data.displayName = `${data.firstName} ${data.lastName}`;
  }

  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      displayName: true,
      avatar: true,
      phone: true,
      jobTitle: true,
      company: true,
      bio: true,
    },
  });

  res.json(user);
}

export async function updateClientStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status } = req.body;

  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  if (!['active', 'inactive'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  const user = await prisma.user.update({
    where: { id },
    data: { status },
    select: { id: true, email: true, status: true },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: status === 'active' ? 'activate_user' : 'deactivate_user',
      entityType: 'user',
      entityId: id,
      changes: { status },
      ipAddress: req.ip,
    },
  });

  res.json(user);
}

export async function getManagers(req: Request, res: Response) {
  const managers = await prisma.user.findMany({
    where: { role: { in: ['manager', 'admin'] }, status: 'active' },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      displayName: true,
      avatar: true,
      jobTitle: true,
    },
    orderBy: { firstName: 'asc' },
  });

  res.json(managers);
}
