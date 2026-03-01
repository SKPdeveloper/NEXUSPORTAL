import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateOrderNumber } from '../utils/ticketNumber.js';
import { processWalletPurchase } from './wallet.controller.js';

const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    name: z.string(),
    price: z.number(),
    quantity: z.number().default(1),
  })),
  paymentMethod: z.enum(['wallet', 'card']),
});

export async function getOrders(req: Request, res: Response) {
  const { status, page = '1', limit = '20' } = req.query;

  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const take = parseInt(limit as string);

  const where: any = {};

  if (req.user!.role === 'client') {
    where.userId = req.user!.id;
  }

  if (status) {
    where.status = status;
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true, company: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.order.count({ where }),
  ]);

  res.json({
    orders: orders.map(o => ({
      ...o,
      subtotal: o.subtotal.toNumber(),
      discount: o.discount.toNumber(),
      total: o.total.toNumber(),
    })),
    pagination: {
      page: parseInt(page as string),
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    },
  });
}

export async function getOrder(req: Request, res: Response) {
  const { id } = req.params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true, email: true, company: true },
      },
    },
  });

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (req.user!.role === 'client' && order.userId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  res.json({
    ...order,
    subtotal: order.subtotal.toNumber(),
    discount: order.discount.toNumber(),
    total: order.total.toNumber(),
  });
}

export async function createOrder(req: Request, res: Response) {
  const result = createOrderSchema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid order data', 400);
  }

  const { items, paymentMethod } = result.data;

  if (items.length === 0) {
    throw new AppError('Order must have at least one item', 400);
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = 0; // Can implement discount logic
  const total = subtotal - discount;

  const number = await generateOrderNumber();

  // If paying with wallet, check balance
  if (paymentMethod === 'wallet') {
    const success = await processWalletPurchase(
      req.user!.id,
      total,
      number,
      `Order ${number}`
    );

    if (!success) {
      throw new AppError('Insufficient wallet balance', 400);
    }
  }

  const order = await prisma.order.create({
    data: {
      number,
      userId: req.user!.id,
      items,
      subtotal,
      discount,
      total,
      status: paymentMethod === 'wallet' ? 'completed' : 'pending',
      paymentMethod,
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'create_order',
      entityType: 'order',
      entityId: order.id,
      changes: { number, total, paymentMethod },
      ipAddress: req.ip,
    },
  });

  res.status(201).json({
    ...order,
    subtotal: order.subtotal.toNumber(),
    discount: order.discount.toNumber(),
    total: order.total.toNumber(),
  });
}

export async function updateOrderStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status } = req.body;

  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const order = await prisma.order.update({
    where: { id },
    data: { status },
  });

  // If order completed, add deposit to wallet (for services that add balance)
  if (status === 'completed' && order.paymentMethod === 'card') {
    const items = order.items as any[];
    const depositItems = items.filter(i => i.addsBalance);

    for (const item of depositItems) {
      await prisma.walletTransaction.create({
        data: {
          userId: order.userId,
          type: 'deposit',
          amount: item.price * item.quantity,
          description: item.name,
          orderId: order.id,
        },
      });
    }
  }

  res.json({
    ...order,
    subtotal: order.subtotal.toNumber(),
    discount: order.discount.toNumber(),
    total: order.total.toNumber(),
  });
}
