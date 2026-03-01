import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

const createProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  clientId: z.string().optional(),
  budget: z.number().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  milestones: z.array(z.object({
    title: z.string(),
    description: z.string().optional(),
    dueDate: z.string().optional(),
    order: z.number(),
  })).optional(),
});

export async function getProjects(req: Request, res: Response) {
  const { status, page = '1', limit = '20' } = req.query;

  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const take = parseInt(limit as string);

  let where: any = {};

  // Clients see only their projects
  // Managers and admins see all projects
  if (req.user!.role === 'client') {
    where.clientId = req.user!.id;
  }

  if (status) {
    where.status = status;
  }

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      include: {
        client: {
          select: { id: true, firstName: true, lastName: true, email: true, company: true, avatar: true },
        },
        manager: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
        milestones: {
          orderBy: { order: 'asc' },
        },
        _count: { select: { milestones: true, comments: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.project.count({ where }),
  ]);

  // Add progress calculation
  const projectsWithProgress = projects.map(p => {
    const completedMilestones = p.milestones.filter(m => m.status === 'completed').length;
    const totalMilestones = p.milestones.length;
    const progress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

    return {
      ...p,
      progress,
      completedMilestones,
      totalMilestones,
    };
  });

  res.json({
    projects: projectsWithProgress,
    pagination: {
      page: parseInt(page as string),
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    },
  });
}

export async function getProject(req: Request, res: Response) {
  const { id } = req.params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      client: {
        select: { id: true, firstName: true, lastName: true, email: true, company: true, avatar: true, phone: true },
      },
      manager: {
        select: { id: true, firstName: true, lastName: true, avatar: true },
      },
      milestones: {
        orderBy: { order: 'asc' },
      },
      comments: {
        orderBy: { createdAt: 'desc' },
      },
      documents: {
        include: {
          document: {
            select: { id: true, title: true, filename: true, mimeType: true, size: true },
          },
        },
        orderBy: { addedAt: 'desc' },
      },
    },
  });

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  // Check access
  if (req.user!.role === 'client' && project.clientId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  // Filter comments for clients
  if (req.user!.role === 'client') {
    project.comments = project.comments.filter(c => c.clientVisible);
  }

  // Calculate progress
  const completedMilestones = project.milestones.filter(m => m.status === 'completed').length;
  const totalMilestones = project.milestones.length;
  const progress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  res.json({
    ...project,
    progress,
    completedMilestones,
    totalMilestones,
  });
}

export async function createProject(req: Request, res: Response) {
  const result = createProjectSchema.safeParse(req.body);
  if (!result.success) {
    throw new AppError('Invalid project data', 400);
  }

  const { name, description, clientId, budget, startDate, endDate, milestones } = result.data;

  // Clients can only create their own projects as drafts
  // Managers can create projects for any client
  const isClient = req.user!.role === 'client';
  const actualClientId = isClient ? req.user!.id : (clientId || req.user!.id);
  const initialStatus = isClient ? 'draft' : 'active';

  const project = await prisma.project.create({
    data: {
      name,
      description,
      clientId: actualClientId,
      managerId: isClient ? null : req.user!.id,
      budget,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      status: initialStatus,
      milestones: milestones ? {
        create: milestones.map(m => ({
          title: m.title,
          description: m.description,
          dueDate: m.dueDate ? new Date(m.dueDate) : null,
          order: m.order,
        })),
      } : undefined,
    },
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
      milestones: { orderBy: { order: 'asc' } },
    },
  });

  // Notify client (only if created by manager for different client)
  if (!isClient && actualClientId !== req.user!.id) {
    await prisma.notification.create({
      data: {
        userId: actualClientId,
        type: 'project',
        title: 'New project created',
        message: `Project "${name}" has been created for you`,
        link: `/projects/${project.id}`,
      },
    });
  }

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'create_project',
      entityType: 'project',
      entityId: project.id,
      changes: { name, clientId: actualClientId },
      ipAddress: req.ip,
    },
  });

  res.status(201).json(project);
}

export async function updateProject(req: Request, res: Response) {
  const { id } = req.params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const { name, description, status, budget, startDate, endDate } = req.body;

  // Clients can only submit their own drafts for approval
  if (req.user!.role === 'client') {
    if (project.clientId !== req.user!.id) {
      throw new AppError('Access denied', 403);
    }
    // Clients can only change status from draft to pending_approval
    if (status && !(project.status === 'draft' && status === 'pending_approval')) {
      throw new AppError('You can only submit draft projects for approval', 403);
    }
    // Clients cannot change other fields
    if (name || description !== undefined || budget !== undefined || startDate !== undefined || endDate !== undefined) {
      throw new AppError('Access denied', 403);
    }
  }

  const changes: any = {};
  const data: any = {};

  if (name && name !== project.name) {
    changes.name = { from: project.name, to: name };
    data.name = name;
  }
  if (status && status !== project.status) {
    changes.status = { from: project.status, to: status };
    data.status = status;
  }
  if (description !== undefined) data.description = description;
  if (budget !== undefined) data.budget = budget;
  if (startDate !== undefined) data.startDate = startDate ? new Date(startDate) : null;
  if (endDate !== undefined) data.endDate = endDate ? new Date(endDate) : null;

  const updated = await prisma.project.update({
    where: { id },
    data,
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
      milestones: { orderBy: { order: 'asc' } },
    },
  });

  // Notify client of status change
  if (changes.status) {
    await prisma.notification.create({
      data: {
        userId: project.clientId,
        type: 'project',
        title: `Project "${project.name}" updated`,
        message: `Status changed to ${status}`,
        link: `/projects/${id}`,
      },
    });
  }

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'update_project',
      entityType: 'project',
      entityId: id,
      changes,
      ipAddress: req.ip,
    },
  });

  res.json(updated);
}

export async function updateMilestone(req: Request, res: Response) {
  const { id, milestoneId } = req.params;
  const { status, title, description, dueDate } = req.body;

  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const milestone = await prisma.milestone.findUnique({
    where: { id: milestoneId },
    include: { project: true },
  });

  if (!milestone || milestone.projectId !== id) {
    throw new AppError('Milestone not found', 404);
  }

  const data: any = {};
  if (status) {
    data.status = status;
    if (status === 'completed') {
      data.completedAt = new Date();
    }
  }
  if (title) data.title = title;
  if (description !== undefined) data.description = description;
  if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;

  const updated = await prisma.milestone.update({
    where: { id: milestoneId },
    data,
  });

  // Notify client
  if (status === 'completed') {
    await prisma.notification.create({
      data: {
        userId: milestone.project.clientId,
        type: 'project',
        title: `Milestone completed: ${milestone.title}`,
        message: `Project "${milestone.project.name}"`,
        link: `/projects/${id}`,
      },
    });
  }

  res.json(updated);
}

export async function addProjectComment(req: Request, res: Response) {
  const { id } = req.params;
  const { content, clientVisible = true } = req.body;

  if (!content) {
    throw new AppError('Content is required', 400);
  }

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  // Clients can only comment on their own projects
  if (req.user!.role === 'client' && project.clientId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  const comment = await prisma.projectComment.create({
    data: {
      projectId: id,
      authorId: req.user!.id,
      content,
      clientVisible: req.user!.role === 'client' ? true : clientVisible,
    },
  });

  res.status(201).json(comment);
}

export async function deleteProject(req: Request, res: Response) {
  const { id } = req.params;

  // Only managers can delete projects
  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  // Delete related records first
  await prisma.$transaction([
    prisma.projectComment.deleteMany({ where: { projectId: id } }),
    prisma.milestone.deleteMany({ where: { projectId: id } }),
    prisma.project.delete({ where: { id } }),
  ]);

  // Notify client
  await prisma.notification.create({
    data: {
      userId: project.clientId,
      type: 'project',
      title: 'Project deleted',
      message: `Project "${project.name}" has been removed`,
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: 'delete_project',
      entityType: 'project',
      entityId: id,
      changes: { name: project.name, reason: req.body.reason || 'Policy violation' },
      ipAddress: req.ip,
    },
  });

  res.json({ message: 'Project deleted' });
}

export async function addMilestone(req: Request, res: Response) {
  const { id } = req.params;
  const { title, description, dueDate, order } = req.body;

  // Only managers can add milestones
  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const milestone = await prisma.milestone.create({
    data: {
      projectId: id,
      title,
      description,
      dueDate: dueDate ? new Date(dueDate) : null,
      order: order || 0,
    },
  });

  res.status(201).json(milestone);
}

export async function deleteMilestone(req: Request, res: Response) {
  const { id, milestoneId } = req.params;

  // Only managers can delete milestones
  if (req.user!.role === 'client') {
    throw new AppError('Access denied', 403);
  }

  const milestone = await prisma.milestone.findFirst({
    where: { id: milestoneId, projectId: id },
  });

  if (!milestone) {
    throw new AppError('Milestone not found', 404);
  }

  await prisma.milestone.delete({ where: { id: milestoneId } });

  res.json({ message: 'Milestone deleted' });
}

export async function attachDocument(req: Request, res: Response) {
  const { id } = req.params;
  const { documentId } = req.body;

  if (!documentId) {
    throw new AppError('Document ID is required', 400);
  }

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  // Access check: clients can only attach documents to their own projects
  if (req.user!.role === 'client' && project.clientId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  // Check if document belongs to the project's client or is accessible
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    include: {
      accessGrants: { where: { userId: project.clientId } },
    },
  });

  if (!document) {
    throw new AppError('Document not found', 404);
  }

  // Clients can only attach their own documents
  if (req.user!.role === 'client' && document.ownerId !== req.user!.id) {
    throw new AppError('You can only attach your own documents', 403);
  }

  // Check if document is already attached
  const existing = await prisma.projectDocument.findUnique({
    where: {
      projectId_documentId: { projectId: id, documentId },
    },
  });

  if (existing) {
    throw new AppError('Document already attached to this project', 400);
  }

  const projectDocument = await prisma.projectDocument.create({
    data: {
      projectId: id,
      documentId,
    },
    include: {
      document: {
        select: { id: true, title: true, filename: true, mimeType: true, size: true },
      },
    },
  });

  res.status(201).json(projectDocument);
}

export async function detachDocument(req: Request, res: Response) {
  const { id, documentId } = req.params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  // Access check
  if (req.user!.role === 'client' && project.clientId !== req.user!.id) {
    throw new AppError('Access denied', 403);
  }

  const projectDocument = await prisma.projectDocument.findUnique({
    where: {
      projectId_documentId: { projectId: id, documentId },
    },
  });

  if (!projectDocument) {
    throw new AppError('Document not attached to this project', 404);
  }

  await prisma.projectDocument.delete({
    where: { id: projectDocument.id },
  });

  res.json({ message: 'Document detached from project' });
}
