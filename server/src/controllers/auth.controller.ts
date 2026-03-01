import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';
import { AppError } from '../middleware/errorHandler.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(12),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  company: z.string().optional(),
});

export async function login(req: Request, res: Response) {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid email or password format', 400);
  }

  const { email, password } = result.data;

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    throw new AppError('Incorrect email or password', 401);
  }

  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) {
    throw new AppError('Incorrect email or password', 401);
  }

  if (user.status !== 'active') {
    throw new AppError('Your account is not active. Contact support.', 403);
  }

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const token = generateToken(user.id);

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'login',
      entityType: 'user',
      entityId: user.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    },
  });

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      displayName: user.displayName || `${user.firstName} ${user.lastName}`,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
      phone: user.phone,
      jobTitle: user.jobTitle,
      company: user.company,
      mfaEnabled: user.mfaEnabled,
      createdAt: user.createdAt,
    },
  });
}

export async function register(req: Request, res: Response) {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid registration data', 400);
  }

  const { email, password, firstName, lastName, company } = result.data;

  const existing = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash,
      firstName,
      lastName,
      displayName: `${firstName} ${lastName}`,
      company,
      role: 'client',
      status: 'pending', // Requires manager approval
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'register',
      entityType: 'user',
      entityId: user.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    },
  });

  res.status(201).json({
    message: 'Registration submitted. You will receive an email once your account is approved.',
    userId: user.id,
  });
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      displayName: true,
      role: true,
      status: true,
      avatar: true,
      phone: true,
      jobTitle: true,
      company: true,
      bio: true,
      mfaEnabled: true,
      createdAt: true,
      lastLoginAt: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json(user);
}

export async function logout(req: Request, res: Response) {
  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'logout',
      entityType: 'user',
      entityId: req.user!.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    },
  });

  res.json({ message: 'Logged out successfully' });
}

export async function changePassword(req: Request, res: Response) {
  const schema = z.object({
    currentPassword: z.string(),
    newPassword: z.string().min(12),
  });

  const result = schema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid password format', 400);
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isValid = await comparePassword(result.data.currentPassword, user.passwordHash);
  if (!isValid) {
    throw new AppError('Current password is incorrect', 401);
  }

  const passwordHash = await hashPassword(result.data.newPassword);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'change_password',
      entityType: 'user',
      entityId: user.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    },
  });

  res.json({ message: 'Password changed successfully' });
}
