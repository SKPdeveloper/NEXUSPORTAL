import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

export async function getAnalytics(req: Request, res: Response) {
  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const { period = '30d' } = req.query;

  const now = new Date();
  let startDate: Date;
  switch (period) {
    case '7d':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '90d':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    case '12m':
      startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  const [
    totalClients,
    totalTickets,
    ticketsByStatus,
    ticketsByCategory,
    ticketsByPriority,
    recentTickets,
    topClients,
    managers,
    avgResponseTime,
    resolvedTickets,
    ticketTrend,
    totalDeposits,
    totalPayments,
    totalRefunds,
    revenueByMonth,
  ] = await Promise.all([
    prisma.user.count({
      where: { role: 'client', status: 'active' },
    }),

    prisma.ticket.count({
      where: { createdAt: { gte: startDate } },
    }),

    prisma.ticket.groupBy({
      by: ['status'],
      _count: { id: true },
      where: { createdAt: { gte: startDate } },
    }),

    prisma.ticket.groupBy({
      by: ['category'],
      _count: { id: true },
      where: { createdAt: { gte: startDate } },
    }),

    prisma.ticket.groupBy({
      by: ['priority'],
      _count: { id: true },
      where: { createdAt: { gte: startDate } },
    }),

    prisma.ticket.findMany({
      where: { createdAt: { gte: startDate } },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        client: { select: { firstName: true, lastName: true, company: true } },
        assignedTo: { select: { firstName: true, lastName: true } },
      },
    }),

    prisma.ticket.groupBy({
      by: ['clientId'],
      _count: { id: true },
      where: { createdAt: { gte: startDate } },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    }),

    prisma.user.findMany({
      where: { role: { in: ['manager', 'admin'] }, status: 'active' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        assignedTickets: {
          where: { createdAt: { gte: startDate } },
          select: {
            id: true,
            status: true,
            createdAt: true,
            resolvedAt: true,
          },
        },
      },
    }),

    prisma.$queryRaw<{ avg_minutes: number }[]>`
      SELECT AVG(EXTRACT(EPOCH FROM (c."createdAt" - t."createdAt")) / 60) as avg_minutes
      FROM "TicketComment" c
      JOIN "Ticket" t ON c."ticketId" = t.id
      WHERE c."createdAt" >= ${startDate}
      AND c."authorId" != t."clientId"
      AND c.id = (
        SELECT id FROM "TicketComment"
        WHERE "ticketId" = t.id AND "authorId" != t."clientId"
        ORDER BY "createdAt" ASC
        LIMIT 1
      )
    `,

    prisma.ticket.count({
      where: { resolvedAt: { gte: startDate } },
    }),

    prisma.$queryRaw<{ date: Date; created: bigint; resolved: bigint }[]>`
      SELECT
        DATE("createdAt") as date,
        COUNT(*) as created,
        COUNT(CASE WHEN "resolvedAt" IS NOT NULL THEN 1 END) as resolved
      FROM "Ticket"
      WHERE "createdAt" >= ${new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)}
      GROUP BY DATE("createdAt")
      ORDER BY date ASC
    `,

    // Financial: total deposits
    prisma.walletTransaction.aggregate({
      where: { type: 'deposit', createdAt: { gte: startDate } },
      _sum: { amount: true },
    }),

    // Financial: total payments (orders + projects)
    prisma.walletTransaction.aggregate({
      where: { type: 'payment', createdAt: { gte: startDate } },
      _sum: { amount: true },
    }),

    // Financial: total refunds
    prisma.walletTransaction.aggregate({
      where: { type: 'refund', createdAt: { gte: startDate } },
      _sum: { amount: true },
    }),

    // Revenue by month (last 6 months)
    prisma.$queryRaw<{ month: Date; deposits: number; payments: number }[]>`
      SELECT
        DATE_TRUNC('month', "createdAt") as month,
        SUM(CASE WHEN type = 'deposit' THEN amount ELSE 0 END) as deposits,
        SUM(CASE WHEN type = 'payment' THEN amount ELSE 0 END) as payments
      FROM "WalletTransaction"
      WHERE "createdAt" >= ${new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000)}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month ASC
    `,
  ]);

  const topClientIds = topClients.map(c => c.clientId);
  const topClientDetails = await prisma.user.findMany({
    where: { id: { in: topClientIds } },
    select: { id: true, firstName: true, lastName: true, company: true },
  });

  const managerStats = managers.map(m => {
    const tickets = m.assignedTickets;
    const resolved = tickets.filter(t => t.status === 'resolved' || t.status === 'closed');
    const resolutionRate = tickets.length > 0 ? Math.round((resolved.length / tickets.length) * 100) : 0;

    return {
      id: m.id,
      name: `${m.firstName} ${m.lastName}`,
      ticketsHandled: tickets.length,
      resolved: resolved.length,
      resolutionRate,
    };
  });

  const openTickets = ticketsByStatus.find(s => s.status === 'open')?._count.id || 0;
  const inProgressTickets = ticketsByStatus.find(s => s.status === 'in_progress')?._count.id || 0;
  const resolvedStatusTickets = ticketsByStatus.find(s => s.status === 'resolved')?._count.id || 0;
  const closedTickets = ticketsByStatus.find(s => s.status === 'closed')?._count.id || 0;

  const avgResponseMinutes = avgResponseTime[0]?.avg_minutes || 0;
  const avgResponseHours = avgResponseMinutes > 0 ? (avgResponseMinutes / 60).toFixed(1) : '0';

  const resolutionRate = totalTickets > 0
    ? Math.round(((resolvedStatusTickets + closedTickets) / totalTickets) * 100)
    : 0;

  res.json({
    period,
    summary: {
      totalClients,
      totalTickets,
      openTickets: openTickets + inProgressTickets,
      resolvedTickets,
      avgResponseTime: `${avgResponseHours} hrs`,
      resolutionRate: `${resolutionRate}%`,
    },
    ticketsByStatus: ticketsByStatus.map(s => ({
      status: s.status,
      count: s._count.id,
    })),
    ticketsByCategory: ticketsByCategory.map(c => ({
      category: c.category,
      count: c._count.id,
      percentage: totalTickets > 0 ? Math.round((c._count.id / totalTickets) * 100) : 0,
    })),
    ticketsByPriority: ticketsByPriority.map(p => ({
      priority: p.priority,
      count: p._count.id,
    })),
    topClients: topClients.map(c => {
      const details = topClientDetails.find(d => d.id === c.clientId);
      return {
        id: c.clientId,
        name: details ? `${details.firstName} ${details.lastName}` : 'Unknown',
        company: details?.company || '',
        ticketCount: c._count.id,
      };
    }),
    managerStats,
    recentActivity: recentTickets.map(t => ({
      id: t.id,
      type: t.resolvedAt ? 'ticket_resolved' : 'ticket_created',
      description: t.resolvedAt
        ? `Ticket #${t.number} resolved`
        : `New ticket from ${t.client.firstName} ${t.client.lastName}`,
      client: `${t.client.firstName} ${t.client.lastName}`,
      company: t.client.company,
      timestamp: t.resolvedAt || t.createdAt,
    })),
    ticketTrend: ticketTrend.map(t => ({
      date: t.date,
      created: Number(t.created),
      resolved: Number(t.resolved),
    })),
    financial: {
      totalDeposits: totalDeposits._sum.amount || 0,
      totalPayments: Math.abs(totalPayments._sum.amount || 0),
      totalRefunds: totalRefunds._sum.amount || 0,
      netRevenue: (totalDeposits._sum.amount || 0) - (totalRefunds._sum.amount || 0),
      revenueByMonth: revenueByMonth.map(r => ({
        month: r.month,
        deposits: Number(r.deposits) || 0,
        payments: Math.abs(Number(r.payments) || 0),
      })),
    },
  });
}
