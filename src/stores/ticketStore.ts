import { create } from 'zustand';
import { api } from '../services/api';
import type { TicketStatus, TicketPriority, TicketCategory, Attachment, TicketComment } from '@/types';

export interface StoreTicket {
  id: string;
  number: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientAvatar?: string;
  companyName?: string;
  assignedToId?: string;
  assignedToName?: string;
  assignedToAvatar?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
  slaDeadline?: string;
  slaPaused: boolean;
  attachments: Attachment[];
  comments: TicketComment[];
  commentCount: number;
  attachmentCount: number;
}

interface TicketStore {
  tickets: StoreTicket[];
  currentTicket: StoreTicket | null;
  isLoading: boolean;
  error: string | null;

  // Fetch all tickets
  fetchTickets: () => Promise<void>;

  // Fetch a single ticket
  fetchTicket: (id: string) => Promise<void>;

  // Create ticket
  createTicket: (data: {
    subject: string;
    description: string;
    priority?: string;
    category?: string;
  }) => Promise<StoreTicket>;

  // Add comment
  addComment: (ticketId: string, content: string, isInternal?: boolean) => Promise<void>;

  // Edit comment
  updateComment: (ticketId: string, commentId: string, content: string) => Promise<void>;

  // Delete comment
  deleteComment: (ticketId: string, commentId: string) => Promise<void>;

  // Upload attachments
  uploadAttachments: (ticketId: string, files: File[]) => Promise<void>;

  // Delete attachment
  deleteAttachment: (ticketId: string, attachmentId: string) => Promise<void>;

  // Update ticket (status, priority, assignee)
  updateTicket: (ticketId: string, data: {
    status?: string;
    priority?: string;
    assignedToId?: string | null;
  }) => Promise<void>;

  // Getters (local for quick access)
  getTicketsByClientId: (clientId: string) => StoreTicket[];
  getAllTickets: () => StoreTicket[];
  getTicketById: (id: string) => StoreTicket | undefined;
  getOpenTicketCount: () => number;
}

// Helper to transform API response to local format
function mapApiTicket(apiTicket: any): StoreTicket {
  return {
    id: apiTicket.id,
    number: apiTicket.number,
    subject: apiTicket.subject,
    description: apiTicket.description,
    status: apiTicket.status as TicketStatus,
    priority: apiTicket.priority as TicketPriority,
    category: apiTicket.category as TicketCategory,
    clientId: apiTicket.client?.id || apiTicket.clientId,
    clientName: apiTicket.client ? `${apiTicket.client.firstName} ${apiTicket.client.lastName}` : '',
    clientEmail: apiTicket.client?.email || '',
    clientAvatar: apiTicket.client?.avatar || undefined,
    companyName: apiTicket.client?.company || undefined,
    assignedToId: apiTicket.assignedTo?.id || undefined,
    assignedToName: apiTicket.assignedTo
      ? `${apiTicket.assignedTo.firstName} ${apiTicket.assignedTo.lastName}`
      : undefined,
    assignedToAvatar: apiTicket.assignedTo?.avatar || undefined,
    createdAt: apiTicket.createdAt,
    updatedAt: apiTicket.updatedAt,
    resolvedAt: apiTicket.resolvedAt || undefined,
    closedAt: apiTicket.closedAt || undefined,
    slaDeadline: apiTicket.slaDeadline || undefined,
    slaPaused: false,
    attachments: (apiTicket.attachments || []).map((a: any) => ({
      id: a.id,
      fileName: a.filename,
      fileType: a.mimeType,
      fileSize: a.size,
      url: `/api/v1/tickets/${apiTicket.id}/attachments/${a.id}`,
      uploadedAt: a.createdAt,
    })),
    comments: apiTicket.comments
      ? apiTicket.comments.map((c: any) => ({
          id: c.id,
          ticketId: apiTicket.id,
          authorId: c.author?.id,
          authorName: c.author ? `${c.author.firstName} ${c.author.lastName}` : '',
          authorRole: c.author?.role || 'client',
          authorAvatar: c.author?.avatar || undefined,
          content: c.content,
          isInternal: c.isInternal,
          createdAt: c.createdAt,
          attachments: [],
        }))
      : [],
    commentCount: apiTicket._count?.comments || 0,
    attachmentCount: apiTicket._count?.attachments || 0,
  };
}

export const useTicketStore = create<TicketStore>((set, get) => ({
  tickets: [],
  currentTicket: null,
  isLoading: false,
  error: null,

  fetchTickets: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getTickets();
      const tickets = data.tickets.map(mapApiTicket);
      set({ tickets, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchTicket: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getTicket(id);
      // Backend returns ticket directly, not wrapped
      const ticket = mapApiTicket(data);
      set({ currentTicket: ticket, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createTicket: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.createTicket(data);
      // Reload ticket list
      await get().fetchTickets();
      set({ isLoading: false });
      // Backend returns ticket directly, not wrapped
      return mapApiTicket(response);
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  addComment: async (ticketId, content, isInternal = false) => {
    try {
      await api.addTicketComment(ticketId, content, isInternal);
      // Reload current ticket
      if (get().currentTicket?.id === ticketId) {
        await get().fetchTicket(ticketId);
      }
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  updateComment: async (ticketId, commentId, content) => {
    try {
      await api.updateTicketComment(ticketId, commentId, content);
      // Reload current ticket
      if (get().currentTicket?.id === ticketId) {
        await get().fetchTicket(ticketId);
      }
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteComment: async (ticketId, commentId) => {
    try {
      await api.deleteTicketComment(ticketId, commentId);
      // Reload current ticket
      if (get().currentTicket?.id === ticketId) {
        await get().fetchTicket(ticketId);
      }
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  uploadAttachments: async (ticketId, files) => {
    try {
      await api.uploadTicketAttachments(ticketId, files);
      // Reload current ticket
      if (get().currentTicket?.id === ticketId) {
        await get().fetchTicket(ticketId);
      }
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteAttachment: async (ticketId, attachmentId) => {
    try {
      await api.deleteTicketAttachment(ticketId, attachmentId);
      // Reload current ticket
      if (get().currentTicket?.id === ticketId) {
        await get().fetchTicket(ticketId);
      }
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  updateTicket: async (ticketId, data) => {
    try {
      await api.updateTicket(ticketId, data);
      // Reload current ticket
      if (get().currentTicket?.id === ticketId) {
        await get().fetchTicket(ticketId);
      }
      // Also reload tickets list if present
      if (get().tickets.length > 0) {
        await get().fetchTickets();
      }
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  getTicketsByClientId: (clientId) => {
    return get().tickets.filter((ticket) => ticket.clientId === clientId);
  },

  getAllTickets: () => {
    return get().tickets;
  },

  getTicketById: (id) => {
    return get().tickets.find((ticket) => ticket.id === id);
  },

  getOpenTicketCount: () => {
    return get().tickets.filter(
      (ticket) => ticket.status === 'open' || ticket.status === 'in_progress'
    ).length;
  },
}));
