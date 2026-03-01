// API client for backend communication

const API_BASE = 'http://localhost:3001/api/v1';

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string) {
    const data = await this.request<{
      token: string;
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        displayName: string | null;
        role: string;
        status: string;
        avatar: string | null;
        phone: string | null;
        jobTitle: string | null;
        company: string | null;
        mfaEnabled: boolean;
        createdAt: string;
      };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    this.setToken(data.token);
    return data;
  }

  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    company?: string;
    inviteToken?: string;
  }) {
    const data = await this.request<{
      token: string;
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        displayName: string | null;
        role: string;
        status: string;
        avatar: string | null;
        phone: string | null;
        jobTitle: string | null;
        company: string | null;
        mfaEnabled: boolean;
        createdAt: string;
      };
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    this.setToken(data.token);
    return data;
  }

  async getMe() {
    return this.request<{
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        displayName: string | null;
        role: string;
        status: string;
        avatar: string | null;
        phone: string | null;
        jobTitle: string | null;
        company: string | null;
        mfaEnabled: boolean;
        createdAt: string;
        lastLoginAt: string | null;
      };
    }>('/auth/me');
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } finally {
      this.setToken(null);
    }
  }

  // Wallet
  async getWallet() {
    return this.request<{
      balance: number;
      totalDeposited: number;
      totalSpent: number;
      totalRefunded: number;
      transactions: Array<{
        id: string;
        type: string;
        amount: number;
        description: string;
        orderId: string | null;
        projectId: string | null;
        createdAt: string;
      }>;
    }>('/wallet');
  }

  async deposit(amount: number, description?: string) {
    return this.request<{
      transaction: {
        id: string;
        type: string;
        amount: number;
        description: string;
        createdAt: string;
      };
      newBalance: number;
    }>('/wallet/deposit', {
      method: 'POST',
      body: JSON.stringify({ amount, description }),
    });
  }

  async getWalletBalance() {
    return this.request<{ balance: number }>('/wallet/balance');
  }

  // Tickets
  async getTickets() {
    return this.request<{
      tickets: Array<{
        id: string;
        number: string;
        subject: string;
        description: string;
        status: string;
        priority: string;
        category: string;
        createdAt: string;
        updatedAt: string;
        slaDeadline: string | null;
        resolvedAt: string | null;
        closedAt: string | null;
        client: {
          id: string;
          firstName: string;
          lastName: string;
          email: string;
        };
        assignedTo: {
          id: string;
          firstName: string;
          lastName: string;
          email: string;
        } | null;
        _count: {
          comments: number;
          attachments: number;
        };
      }>;
    }>('/tickets');
  }

  async getTicket(id: string) {
    return this.request<{
      id: string;
      number: string;
      subject: string;
      description: string;
      status: string;
      priority: string;
      category: string;
      createdAt: string;
      updatedAt: string;
      slaDeadline: string | null;
      resolvedAt: string | null;
      closedAt: string | null;
      client: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        avatar: string | null;
      };
      assignedTo: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        avatar: string | null;
      } | null;
      comments: Array<{
        id: string;
        content: string;
        isInternal: boolean;
        createdAt: string;
        author: {
          id: string;
          firstName: string;
          lastName: string;
          avatar: string | null;
          role: string;
        };
      }>;
      attachments: Array<{
        id: string;
        filename: string;
        mimeType: string;
        size: number;
        createdAt: string;
      }>;
    }>(`/tickets/${id}`);
  }

  async createTicket(data: {
    subject: string;
    description: string;
    priority?: string;
    category?: string;
  }) {
    return this.request<{
      id: string;
      number: string;
      subject: string;
      description: string;
      status: string;
      priority: string;
      category: string;
      createdAt: string;
      updatedAt: string;
      client: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
      };
    }>('/tickets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTicket(ticketId: string, data: {
    status?: string;
    priority?: string;
    assignedToId?: string | null;
  }) {
    return this.request<{
      id: string;
      status: string;
      priority: string;
      assignedToId: string | null;
      updatedAt: string;
    }>(`/tickets/${ticketId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async addTicketComment(ticketId: string, content: string, isInternal = false) {
    return this.request<{
      id: string;
      content: string;
      isInternal: boolean;
      createdAt: string;
      author: {
        id: string;
        firstName: string;
        lastName: string;
        avatar: string | null;
        role: string;
      };
    }>(`/tickets/${ticketId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content, isInternal }),
    });
  }

  async updateTicketComment(ticketId: string, commentId: string, content: string) {
    return this.request<{
      id: string;
      content: string;
      updatedAt: string;
    }>(`/tickets/${ticketId}/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  }

  async deleteTicketComment(ticketId: string, commentId: string) {
    return this.request<{ success: boolean }>(`/tickets/${ticketId}/comments/${commentId}`, {
      method: 'DELETE',
    });
  }

  async uploadTicketAttachments(ticketId: string, files: File[]) {
    const token = this.getToken();
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await fetch(`${API_BASE}/tickets/${ticketId}/attachments`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return response.json() as Promise<{
      attachments: Array<{
        id: string;
        filename: string;
        mimeType: string;
        size: number;
        createdAt: string;
      }>;
    }>;
  }

  getAttachmentUrl(ticketId: string, attachmentId: string) {
    const token = this.getToken();
    return `${API_BASE}/tickets/${ticketId}/attachments/${attachmentId}?token=${token}`;
  }

  async deleteTicketAttachment(ticketId: string, attachmentId: string) {
    return this.request<{ success: boolean }>(
      `/tickets/${ticketId}/attachments/${attachmentId}`,
      { method: 'DELETE' }
    );
  }

  // Projects
  async getProjects() {
    return this.request<{
      projects: Array<{
        id: string;
        name: string;
        description: string | null;
        status: string;
        budget: number | null;
        startDate: string | null;
        endDate: string | null;
        createdAt: string;
        client: {
          id: string;
          firstName: string;
          lastName: string;
        };
        manager: {
          id: string;
          firstName: string;
          lastName: string;
        } | null;
        _count: {
          milestones: number;
        };
      }>;
    }>('/projects');
  }

  async getProject(id: string) {
    return this.request<{
      id: string;
      name: string;
      description: string | null;
      status: string;
      budget: number | null;
      startDate: string | null;
      endDate: string | null;
      createdAt: string;
      updatedAt: string;
      progress: number;
      completedMilestones: number;
      totalMilestones: number;
      client: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        company: string | null;
        avatar: string | null;
        phone: string | null;
      };
      manager: {
        id: string;
        firstName: string;
        lastName: string;
        avatar: string | null;
      } | null;
      milestones: Array<{
        id: string;
        title: string;
        description: string | null;
        status: string;
        dueDate: string | null;
        completedAt: string | null;
        order: number;
      }>;
      comments: Array<{
        id: string;
        content: string;
        authorId: string;
        clientVisible: boolean;
        createdAt: string;
      }>;
      documents: Array<{
        documentId: string;
        addedAt: string;
        document: {
          id: string;
          title: string;
          filename: string;
          mimeType: string;
          size: number;
        };
      }>;
    }>(`/projects/${id}`);
  }

  async createProject(data: {
    name: string;
    description?: string;
    clientId: string;
    budget?: number;
    startDate?: string;
    endDate?: string;
    milestones?: Array<{
      title: string;
      description?: string;
      dueDate?: string;
      order: number;
    }>;
  }) {
    return this.request<{
      id: string;
      name: string;
      status: string;
      client: { id: string; firstName: string; lastName: string };
      milestones: Array<{ id: string; title: string; status: string }>;
    }>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProject(id: string, data: {
    name?: string;
    description?: string;
    status?: string;
    budget?: number;
    startDate?: string;
    endDate?: string;
  }) {
    return this.request<{
      id: string;
      name: string;
      status: string;
    }>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updateMilestone(projectId: string, milestoneId: string, data: {
    status?: string;
    title?: string;
    description?: string;
    dueDate?: string;
  }) {
    return this.request<{
      id: string;
      title: string;
      status: string;
    }>(`/projects/${projectId}/milestones/${milestoneId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProject(id: string, reason?: string) {
    return this.request<{ message: string }>(`/projects/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({ reason }),
    });
  }

  async addMilestone(projectId: string, data: {
    title: string;
    description?: string;
    dueDate?: string;
    order: number;
  }) {
    return this.request<{
      id: string;
      title: string;
      status: string;
    }>(`/projects/${projectId}/milestones`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteMilestone(projectId: string, milestoneId: string) {
    return this.request<{ message: string }>(`/projects/${projectId}/milestones/${milestoneId}`, {
      method: 'DELETE',
    });
  }

  async addProjectComment(projectId: string, content: string, clientVisible = true) {
    return this.request<{
      id: string;
      content: string;
      authorId: string;
      clientVisible: boolean;
      createdAt: string;
    }>(`/projects/${projectId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content, clientVisible }),
    });
  }

  async attachDocumentToProject(projectId: string, documentId: string) {
    return this.request<{
      id: string;
      projectId: string;
      documentId: string;
      addedAt: string;
      document: {
        id: string;
        title: string;
        filename: string;
        mimeType: string;
        size: number;
      };
    }>(`/projects/${projectId}/documents`, {
      method: 'POST',
      body: JSON.stringify({ documentId }),
    });
  }

  async detachDocumentFromProject(projectId: string, documentId: string) {
    return this.request<{ message: string }>(`/projects/${projectId}/documents/${documentId}`, {
      method: 'DELETE',
    });
  }

  // Documents
  async getDocuments() {
    return this.request<{
      documents: Array<{
        id: string;
        title: string;
        description: string | null;
        filename: string;
        mimeType: string;
        size: number;
        category: string;
        version: number;
        createdAt: string;
        updatedAt: string;
        owner: {
          id: string;
          firstName: string;
          lastName: string;
        };
      }>;
    }>('/documents');
  }

  async getDocument(id: string) {
    return this.request<{
      document: {
        id: string;
        title: string;
        description: string | null;
        filename: string;
        filepath: string;
        mimeType: string;
        size: number;
        category: string;
        version: number;
        watermark: boolean;
        expiresAt: string | null;
        createdAt: string;
        owner: {
          id: string;
          firstName: string;
          lastName: string;
        };
        versions: Array<{
          id: string;
          version: number;
          filename: string;
          size: number;
          createdAt: string;
        }>;
      };
    }>(`/documents/${id}`);
  }

  async uploadDocument(file: File, data: {
    title?: string;
    description?: string;
    category?: string;
    tags?: string[];
    watermark?: boolean;
  }) {
    const token = this.getToken();
    const formData = new FormData();
    formData.append('file', file);
    if (data.title) formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    if (data.category) formData.append('category', data.category);
    if (data.tags) formData.append('tags', JSON.stringify(data.tags));
    if (data.watermark !== undefined) formData.append('watermark', String(data.watermark));

    const response = await fetch(`${API_BASE}/documents`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return response.json() as Promise<{
      id: string;
      title: string;
      filename: string;
      mimeType: string;
      size: number;
      category: string;
      createdAt: string;
      owner: {
        id: string;
        firstName: string;
        lastName: string;
      };
    }>;
  }

  async deleteDocument(id: string) {
    return this.request<{ message: string }>(`/documents/${id}`, {
      method: 'DELETE',
    });
  }

  // Notifications
  async getNotifications() {
    return this.request<{
      notifications: Array<{
        id: string;
        type: string;
        title: string;
        message: string;
        link: string | null;
        read: boolean;
        createdAt: string;
      }>;
      unreadCount: number;
    }>('/notifications');
  }

  async markNotificationRead(id: string) {
    return this.request<{ success: boolean }>(`/notifications/${id}/read`, {
      method: 'PUT',
    });
  }

  async markAllNotificationsRead() {
    return this.request<{ count: number }>('/notifications/read-all', {
      method: 'PUT',
    });
  }

  // Announcements
  async getAnnouncements() {
    return this.request<{
      announcements: Array<{
        id: string;
        title: string;
        content: string;
        pinned: boolean;
        publishedAt: string | null;
        expiresAt: string | null;
      }>;
    }>('/announcements');
  }

  // Users (admin/manager)
  async getUsers() {
    return this.request<{
      users: Array<{
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        displayName: string | null;
        role: string;
        status: string;
        createdAt: string;
        lastLoginAt: string | null;
      }>;
    }>('/users/clients');
  }

  async getUser(id: string) {
    return this.request<{
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        displayName: string | null;
        role: string;
        status: string;
        phone: string | null;
        jobTitle: string | null;
        company: string | null;
        bio: string | null;
        mfaEnabled: boolean;
        createdAt: string;
        lastLoginAt: string | null;
      };
    }>(`/users/clients/${id}`);
  }

  // Orders
  async getOrders() {
    return this.request<{
      orders: Array<{
        id: string;
        number: string;
        items: unknown;
        subtotal: number;
        discount: number;
        total: number;
        status: string;
        paymentMethod: string | null;
        createdAt: string;
      }>;
    }>('/orders');
  }

  async createOrder(data: {
    items: Array<{ productId: string; name: string; price: number; quantity: number }>;
    paymentMethod: string;
  }) {
    return this.request<{
      id: string;
      number: string;
      items: unknown;
      subtotal: number;
      discount: number;
      total: number;
      status: string;
      paymentMethod: string;
      createdAt: string;
    }>('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateOrderStatus(id: string, status: string) {
    return this.request<{
      id: string;
      number: string;
      status: string;
      subtotal: number;
      discount: number;
      total: number;
    }>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // Reviews
  async getReviews() {
    return this.request<{
      reviews: Array<{
        id: string;
        rating: number;
        text: string;
        status: string;
        createdAt: string;
        reviewedAt: string | null;
        author: {
          id: string;
          firstName: string;
          lastName: string;
          avatar: string | null;
          jobTitle: string | null;
          company: string | null;
          role: string;
        };
        project: {
          id: string;
          name: string;
        } | null;
        reviewedBy: {
          id: string;
          firstName: string;
          lastName: string;
        } | null;
      }>;
    }>('/reviews');
  }

  async getPublishedReviews() {
    return this.request<{
      reviews: Array<{
        id: string;
        rating: number;
        text: string;
        createdAt: string;
        author: {
          id: string;
          firstName: string;
          lastName: string;
          avatar: string | null;
          jobTitle: string | null;
          company: string | null;
        };
        project: {
          id: string;
          name: string;
        } | null;
      }>;
    }>('/reviews/published');
  }

  async createReview(data: { rating: number; text: string; projectId?: string }) {
    return this.request<{
      review: {
        id: string;
        rating: number;
        text: string;
        status: string;
        createdAt: string;
        author: {
          id: string;
          firstName: string;
          lastName: string;
          avatar: string | null;
          jobTitle: string | null;
          company: string | null;
        };
        project: {
          id: string;
          name: string;
        } | null;
      };
    }>('/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async moderateReview(id: string, action: 'approve' | 'reject') {
    return this.request<{
      review: {
        id: string;
        status: string;
        reviewedAt: string;
        author: {
          id: string;
          firstName: string;
          lastName: string;
        };
      };
    }>(`/reviews/${id}/moderate`, {
      method: 'PUT',
      body: JSON.stringify({ action }),
    });
  }

  async deleteReview(id: string) {
    return this.request<{ success: boolean }>(`/reviews/${id}`, {
      method: 'DELETE',
    });
  }

  async getPendingReviewsCount() {
    return this.request<{ count: number }>('/reviews/pending/count');
  }

  // Analytics
  async getAnalytics(period: '7d' | '30d' | '90d' | '12m' = '30d') {
    return this.request<{
      period: string;
      summary: {
        totalClients: number;
        totalTickets: number;
        openTickets: number;
        resolvedTickets: number;
        avgResponseTime: string;
        resolutionRate: string;
      };
      ticketsByStatus: Array<{ status: string; count: number }>;
      ticketsByCategory: Array<{ category: string; count: number; percentage: number }>;
      ticketsByPriority: Array<{ priority: string; count: number }>;
      topClients: Array<{
        id: string;
        name: string;
        company: string;
        ticketCount: number;
      }>;
      managerStats: Array<{
        id: string;
        name: string;
        ticketsHandled: number;
        resolved: number;
        resolutionRate: number;
      }>;
      recentActivity: Array<{
        id: string;
        type: string;
        description: string;
        client: string;
        company: string | null;
        timestamp: string;
      }>;
      ticketTrend: Array<{
        date: string;
        created: number;
        resolved: number;
      }>;
    }>(`/analytics?period=${period}`);
  }
}

export const api = new ApiClient();
