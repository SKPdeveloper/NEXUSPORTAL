import { prisma } from '../config/prisma.js';

export async function generateTicketNumber(): Promise<string> {
  const count = await prisma.ticket.count();
  const number = (count + 1).toString().padStart(4, '0');
  return `TKT-${number}`;
}

export async function generateOrderNumber(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const count = await prisma.order.count();
  const seq = (count + 1).toString().padStart(4, '0');
  return `ORD-${year}${month}-${seq}`;
}
