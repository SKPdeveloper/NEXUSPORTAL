import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { Decimal } from '@prisma/client/runtime/library';

const depositSchema = z.object({
  amount: z.number().min(10).max(100000),
  description: z.string().optional(),
});

export async function getWallet(req: Request, res: Response) {
  const userId = req.user!.id;

  const transactions = await prisma.walletTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  // Calculate totals
  let totalDeposited = new Decimal(0);
  let totalSpent = new Decimal(0);
  let totalRefunded = new Decimal(0);

  for (const t of transactions) {
    if (t.type === 'deposit') {
      totalDeposited = totalDeposited.plus(t.amount);
    } else if (t.type === 'purchase' || t.type === 'project_reserve') {
      totalSpent = totalSpent.plus(t.amount.abs());
    } else if (t.type === 'refund' || t.type === 'project_release') {
      totalRefunded = totalRefunded.plus(t.amount);
    }
  }

  const balance = totalDeposited.plus(totalRefunded).minus(totalSpent);

  res.json({
    balance: balance.toNumber(),
    totalDeposited: totalDeposited.toNumber(),
    totalSpent: totalSpent.toNumber(),
    totalRefunded: totalRefunded.toNumber(),
    transactions: transactions.map(t => ({
      id: t.id,
      type: t.type,
      amount: t.amount.toNumber(),
      description: t.description,
      orderId: t.orderId,
      projectId: t.projectId,
      createdAt: t.createdAt,
    })),
  });
}

export async function deposit(req: Request, res: Response) {
  const result = depositSchema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid deposit amount', 400);
  }

  const { amount, description } = result.data;

  const transaction = await prisma.walletTransaction.create({
    data: {
      userId: req.user!.id,
      type: 'deposit',
      amount,
      description: description || `Balance deposit of $${amount.toLocaleString()}`,
    },
  });

  // Calculate new balance
  const allTransactions = await prisma.walletTransaction.findMany({
    where: { userId: req.user!.id },
    select: { type: true, amount: true },
  });

  let newBalance = new Decimal(0);
  for (const t of allTransactions) {
    if (t.type === 'deposit' || t.type === 'refund' || t.type === 'project_release') {
      newBalance = newBalance.plus(t.amount);
    } else {
      newBalance = newBalance.minus(t.amount.abs());
    }
  }

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'wallet_deposit',
      entityType: 'wallet',
      entityId: transaction.id,
      changes: { amount },
      ipAddress: req.ip,
    },
  });

  res.status(201).json({
    transaction: {
      id: transaction.id,
      type: transaction.type,
      amount: transaction.amount.toNumber(),
      description: transaction.description,
      createdAt: transaction.createdAt,
    },
    newBalance: newBalance.toNumber(),
  });
}

export async function getBalance(req: Request, res: Response) {
  const userId = req.user!.id;

  const transactions = await prisma.walletTransaction.findMany({
    where: { userId },
    select: { type: true, amount: true },
  });

  let balance = new Decimal(0);
  for (const t of transactions) {
    if (t.type === 'deposit' || t.type === 'refund' || t.type === 'project_release') {
      balance = balance.plus(t.amount);
    } else {
      balance = balance.minus(t.amount.abs());
    }
  }

  res.json({ balance: balance.toNumber() });
}

// Internal function for purchases
export async function processWalletPurchase(
  userId: string,
  amount: number,
  orderId: string,
  description: string
): Promise<boolean> {
  const transactions = await prisma.walletTransaction.findMany({
    where: { userId },
    select: { type: true, amount: true },
  });

  let balance = new Decimal(0);
  for (const t of transactions) {
    if (t.type === 'deposit' || t.type === 'refund' || t.type === 'project_release') {
      balance = balance.plus(t.amount);
    } else {
      balance = balance.minus(t.amount.abs());
    }
  }

  if (balance.lessThan(amount)) {
    return false;
  }

  await prisma.walletTransaction.create({
    data: {
      userId,
      type: 'purchase',
      amount: -amount,
      description,
      orderId,
    },
  });

  return true;
}

// Reserve funds for project
export async function reserveForProject(
  userId: string,
  amount: number,
  projectId: string,
  projectName: string
): Promise<boolean> {
  const transactions = await prisma.walletTransaction.findMany({
    where: { userId },
    select: { type: true, amount: true },
  });

  let balance = new Decimal(0);
  for (const t of transactions) {
    if (t.type === 'deposit' || t.type === 'refund' || t.type === 'project_release') {
      balance = balance.plus(t.amount);
    } else {
      balance = balance.minus(t.amount.abs());
    }
  }

  if (balance.lessThan(amount)) {
    return false;
  }

  await prisma.walletTransaction.create({
    data: {
      userId,
      type: 'project_reserve',
      amount: -amount,
      description: `${projectName} (reserved)`,
      projectId,
    },
  });

  return true;
}

// Release reserved funds
export async function releaseProjectReserve(projectId: string): Promise<void> {
  const reserve = await prisma.walletTransaction.findFirst({
    where: { projectId, type: 'project_reserve' },
  });

  if (!reserve) return;

  await prisma.walletTransaction.create({
    data: {
      userId: reserve.userId,
      type: 'project_release',
      amount: reserve.amount.abs(),
      description: reserve.description.replace(' (reserved)', ' - released'),
      projectId,
    },
  });
}
