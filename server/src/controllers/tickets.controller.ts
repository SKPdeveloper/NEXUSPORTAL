import { Request, Response } from 'express';
import { z } from 'zod';
import path from 'path';
import fs from 'fs';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateTicketNumber } from '../utils/ticketNumber.js';
import { config } from '../config/index.js';

const createTicketSchema = z.object({
  subject: z.string().min(1).max(120),
  description: z.string().min(1),
  category: z.enum(['account_billing', 'technical_issue', 'data_privacy', 'feature_question', 'other']),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
});

export async function getTickets(req: Request, res: Response) {
  const { status, priority, assignee, page = '1', limit = '20' } = req.query;

  const where: any = {};

  // Clients see only their tickets
  if (req.user!.role === 'client') {
    where.clientId = req.user!.id;
  } else if (assignee === 'me') {
    where.assignedToId = req.user!.id;
  } else if (assignee === 'unassigned') {
    where.assignedToId = null;
  }

  if (status) {
    where.status = status;
  }
  if (priority) {
    where.priority = priority;
  }

  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const take = parseInt(limit as string);

  const [tickets, total] = await Promise.all([
    prisma.ticket.findMany({
      where,
      include: {
        client: {
          select: { id: true, firstName: true, lastName: true, email: true, company: true, avatar: true },
        },
        assignedTo: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
        _count: { select: { comments: true, attachments: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.ticket.count({ where }),
  ]);

  res.json({
    tickets,
    pagination: {
      page: parseInt(page as string),
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    },
  });
}

export async function getTicket(req: Request, res: Response) {
  const { id } = req.params;

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      client: {
        select: { id: true, firstName: true, lastName: true, email: true, company: true, avatar: true, phone: true },
      },
      assignedTo: {
        select: { id: true, firstName: true, lastName: true, avatar: true },
      },
      comments: {
        include: {
          author: {
            select: { id: true, firstName: true, lastName: true, avatar: true, role: true },
          },
        },
        orderBy: { createdAt: 'asc' },
      },
      attachments: true,
    },
  });

  if (!ticket) {
    throw new AppError('Ticket not found', 404);
  }

  // Clients can only see their own tickets
  if (req.user!.role === 'client' && ticket.clientId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  // Filter internal comments for clients
  if (req.user!.role === 'client') {
    ticket.comments = ticket.comments.filter(c => !c.isInternal);
  }

  res.json(ticket);
}

export async function createTicket(req: Request, res: Response) {
  const result = createTicketSchema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid ticket data', 400);
  }

  const { subject, description, category, priority } = result.data;
  const number = await generateTicketNumber();

  // Calculate SLA deadline
  const slaMs = config.sla[priority as keyof typeof config.sla];
  const slaDeadline = new Date(Date.now() + slaMs);

  const ticket = await prisma.ticket.create({
    data: {
      number,
      subject,
      description,
      category,
      priority,
      clientId: req.user!.id,
      slaDeadline,
    },
    include: {
      client: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'create_ticket',
      entityType: 'ticket',
      entityId: ticket.id,
      changes: { number, subject, category, priority },
      ipAddress: req.ip,
    },
  });

  // Create notification for managers
  const managers = await prisma.user.findMany({
    where: { role: { in: ['manager', 'admin'] }, status: 'active' },
    select: { id: true },
  });

  await prisma.notification.createMany({
    data: managers.map(m => ({
      userId: m.id,
      type: 'ticket',
      title: `New ticket: ${subject}`,
      message: `${ticket.client.firstName} ${ticket.client.lastName} submitted ticket #${number}`,
      link: `/tickets/${ticket.id}`,
    })),
  });

  res.status(201).json(ticket);
}

export async function updateTicket(req: Request, res: Response) {
  const { id } = req.params;
  const { status, priority, assignedToId } = req.body;

  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) {
    throw new AppError('Ticket not found', 404);
  }

  // Only managers can update tickets
  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const changes: any = {};
  const data: any = {};

  if (status && status !== ticket.status) {
    changes.status = { from: ticket.status, to: status };
    data.status = status;

    if (status === 'resolved') {
      data.resolvedAt = new Date();
    }
    if (status === 'closed') {
      data.closedAt = new Date();
    }
  }

  if (priority && priority !== ticket.priority) {
    changes.priority = { from: ticket.priority, to: priority };
    data.priority = priority;

    // Recalculate SLA
    const slaMs = config.sla[priority as keyof typeof config.sla];
    data.slaDeadline = new Date(Date.now() + slaMs);
  }

  if (assignedToId !== undefined) {
    changes.assignedToId = { from: ticket.assignedToId, to: assignedToId };
    data.assignedToId = assignedToId || null;
  }

  const updated = await prisma.ticket.update({
    where: { id },
    data,
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
      assignedTo: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'update_ticket',
      entityType: 'ticket',
      entityId: id,
      changes,
      ipAddress: req.ip,
    },
  });

  // Notify client of status change
  if (changes.status) {
    await prisma.notification.create({
      data: {
        userId: ticket.clientId,
        type: 'ticket',
        title: `Ticket ${ticket.number} updated`,
        message: `Status changed to ${status}`,
        link: `/tickets/${id}`,
      },
    });
  }

  res.json(updated);
}

export async function addComment(req: Request, res: Response) {
  const { id } = req.params;
  const { content, isInternal = false } = req.body;

  if (!content || content.trim().length === 0) {
    throw new AppError('Comment content is required', 400);
  }

  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) {
    throw new AppError('Ticket not found', 404);
  }

  // Clients can only comment on their own tickets and can't make internal notes
  if (req.user!.role === 'client') {
    if (ticket.clientId !== req.user!.id) {
      throw new AppError('Access denied', 403);
    }
  }

  const comment = await prisma.ticketComment.create({
    data: {
      ticketId: id,
      authorId: req.user!.id,
      content,
      isInternal: req.user!.role === 'client' ? false : isInternal,
    },
    include: {
      author: {
        select: { id: true, firstName: true, lastName: true, avatar: true, role: true },
      },
    },
  });

  // Update ticket status if client replies to awaiting_client
  if (req.user!.role === 'client' && ticket.status === 'awaiting_client') {
    await prisma.ticket.update({
      where: { id },
      data: { status: 'in_progress' },
    });
  }

  // Notify appropriate party
  if (!isInternal) {
    const notifyUserId = req.user!.role === 'client'
      ? ticket.assignedToId
      : ticket.clientId;

    if (notifyUserId) {
      await prisma.notification.create({
        data: {
          userId: notifyUserId,
          type: 'ticket',
          title: `New reply on ticket ${ticket.number}`,
          message: content.slice(0, 100) + (content.length > 100 ? '...' : ''),
          link: `/tickets/${id}`,
        },
      });
    }
  }

  res.status(201).json(comment);
}

export async function updateComment(req: Request, res: Response) {
  const { id, commentId } = req.params;
  const { content } = req.body;

  if (!content || content.trim().length === 0) {
    throw new AppError('Comment content is required', 400);
  }

  const comment = await prisma.ticketComment.findUnique({
    where: { id: commentId },
    include: { ticket: true },
  });

  if (!comment) {
    throw new AppError('Comment not found', 404);
  }

  if (comment.ticketId !== id) {
    throw new AppError('Comment does not belong to this ticket', 400);
  }

  // Only comment author can edit
  if (comment.authorId !== req.user!.id) {
    throw new AppError('You can only edit your own comments', 403);
  }

  const updated = await prisma.ticketComment.update({
    where: { id: commentId },
    data: { content },
  });

  res.json(updated);
}

export async function deleteComment(req: Request, res: Response) {
  const { id, commentId } = req.params;

  const comment = await prisma.ticketComment.findUnique({
    where: { id: commentId },
    include: { ticket: true },
  });

  if (!comment) {
    throw new AppError('Comment not found', 404);
  }

  if (comment.ticketId !== id) {
    throw new AppError('Comment does not belong to this ticket', 400);
  }

  // Only comment author or managers can delete
  const isAuthor = comment.authorId === req.user!.id;
  const isManager = req.user!.role === 'manager' || req.user!.role === 'admin';

  if (!isAuthor && !isManager) {
    throw new AppError('You can only delete your own comments', 403);
  }

  await prisma.ticketComment.delete({ where: { id: commentId } });

  res.json({ success: true });
}

// Upload attachments to a ticket
export async function uploadAttachment(req: Request, res: Response) {
  const { id } = req.params;

  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) {
    throw new AppError('Ticket not found', 404);
  }

  // Check access
  if (req.user!.role === 'client' && ticket.clientId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
    throw new AppError('No files uploaded', 400);
  }

  const attachments = await Promise.all(
    req.files.map(async (file) => {
      return prisma.ticketAttachment.create({
        data: {
          ticketId: id,
          filename: file.originalname,
          filepath: file.filename,
          mimeType: file.mimetype,
          size: file.size,
        },
      });
    })
  );

  res.status(201).json({ attachments });
}

// Download/view attachment
export async function getAttachment(req: Request, res: Response) {
  const { id, attachmentId } = req.params;

  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) {
    throw new AppError('Ticket not found', 404);
  }

  // Check access
  if (req.user!.role === 'client' && ticket.clientId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  const attachment = await prisma.ticketAttachment.findFirst({
    where: { id: attachmentId, ticketId: id },
  });

  if (!attachment) {
    throw new AppError('Attachment not found', 404);
  }

  const filePath = path.join(process.cwd(), 'uploads', 'tickets', attachment.filepath);

  if (!fs.existsSync(filePath)) {
    throw new AppError('File not found on server', 404);
  }

  res.setHeader('Content-Type', attachment.mimeType);
  res.setHeader('Content-Disposition', `inline; filename="${attachment.filename}"`);
  res.sendFile(filePath);
}

// Delete attachment
export async function deleteAttachment(req: Request, res: Response) {
  const { id, attachmentId } = req.params;

  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) {
    throw new AppError('Ticket not found', 404);
  }

  // Only managers or ticket owner can delete
  if (req.user!.role === 'client' && ticket.clientId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  const attachment = await prisma.ticketAttachment.findFirst({
    where: { id: attachmentId, ticketId: id },
  });

  if (!attachment) {
    throw new AppError('Attachment not found', 404);
  }

  // Delete file from disk
  const filePath = path.join(process.cwd(), 'uploads', 'tickets', attachment.filepath);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  // Delete from DB
  await prisma.ticketAttachment.delete({ where: { id: attachmentId } });

  res.json({ success: true });
}
