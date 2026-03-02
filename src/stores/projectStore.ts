import { create } from 'zustand';
import { api } from '../services/api';

export type ProjectStatus = 'draft' | 'pending_approval' | 'active' | 'on_hold' | 'completed' | 'cancelled';
export type MilestoneStatus = 'pending' | 'in_progress' | 'completed' | 'overdue';

export interface Milestone {
  id: string;
  title: string;
  description?: string;
  status: MilestoneStatus;
  dueDate?: string;
  completedAt?: string;
  order: number;
}

export interface ProjectComment {
  id: string;
  content: string;
  authorId: string;
  authorName?: string;
  clientVisible: boolean;
  createdAt: string;
}

export interface ProjectDocument {
  documentId: string;
  title: string;
  addedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  clientId: string;
  clientName: string;
  clientEmail?: string;
  clientAvatar?: string;
  managerId?: string;
  managerName?: string;
  managerAvatar?: string;
  startDate?: string;
  endDate?: string;
  completedAt?: string;
  progress: number;
  milestones: Milestone[];
  comments?: ProjectComment[];
  documents?: ProjectDocument[];
  budget?: number;
  createdAt: string;
  updatedAt: string;
}

interface ProjectStore {
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  error: string | null;

  // Fetch all projects
  fetchProjects: () => Promise<void>;

  // Fetch a single project
  fetchProject: (id: string) => Promise<void>;

  // Create a new project
  createProject: (data: {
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
  }) => Promise<Project>;

  // Update project status
  updateProjectStatus: (id: string, status: ProjectStatus) => Promise<void>;

  // Delete project (manager only)
  deleteProject: (id: string, reason?: string) => Promise<void>;

  // Update milestone (manager only)
  updateMilestone: (projectId: string, milestoneId: string, data: {
    status?: MilestoneStatus;
    title?: string;
    description?: string;
    dueDate?: string;
  }) => Promise<void>;

  // Submit project for approval (client)
  submitForApproval: (id: string) => Promise<void>;

  // Approve project (manager)
  approveProject: (id: string, managerId: string, managerName?: string) => Promise<void>;

  // Reject project (manager)
  rejectProject: (id: string, managerId: string, reason?: string) => Promise<void>;

  // Add milestone
  addMilestone: (projectId: string, milestone: { title: string; description?: string; dueDate?: string; order: number }) => Promise<void>;

  // Delete milestone
  deleteMilestone: (projectId: string, milestoneId: string) => Promise<void>;

  // Add comment to project
  addProjectComment: (projectId: string, content: string, clientVisible?: boolean) => Promise<void>;

  // Attach document to project
  attachDocument: (projectId: string, documentId: string) => Promise<void>;

  // Detach document from project
  detachDocument: (projectId: string, documentId: string) => Promise<void>;

  // Getters (local)
  getProjectsByClientId: (clientId: string) => Project[];
  getAllProjects: () => Project[];
  getProjectById: (id: string) => Project | undefined;
  getPendingApprovalCount: () => number;
}

// Helper to transform API response to local format
function mapApiProject(apiProject: any): Project {
  const milestones = (apiProject.milestones || []).map((m: any) => ({
    id: m.id,
    title: m.title,
    description: m.description || undefined,
    status: m.status as MilestoneStatus,
    dueDate: m.dueDate || undefined,
    completedAt: m.completedAt || undefined,
    order: m.order || 0,
  }));

  // Map comments if present
  const comments = (apiProject.comments || []).map((c: any) => ({
    id: c.id,
    content: c.content,
    authorId: c.authorId,
    authorName: c.author ? `${c.author.firstName} ${c.author.lastName}` : undefined,
    clientVisible: c.clientVisible,
    createdAt: c.createdAt,
  }));

  // Map documents if present
  const documents = (apiProject.documents || []).map((pd: any) => ({
    documentId: pd.document?.id || pd.documentId,
    title: pd.document?.title || pd.title,
    addedAt: pd.addedAt,
  }));

  // Calculate progress based on milestones
  const completedMilestones = milestones.filter((m: Milestone) => m.status === 'completed').length;
  const progress = milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0;

  return {
    id: apiProject.id,
    name: apiProject.name,
    description: apiProject.description || undefined,
    status: (apiProject.status === 'active' ? 'active' : apiProject.status) as ProjectStatus,
    clientId: apiProject.client?.id || apiProject.clientId,
    clientName: apiProject.client ? `${apiProject.client.firstName} ${apiProject.client.lastName}` : '',
    clientEmail: apiProject.client?.email || undefined,
    clientAvatar: apiProject.client?.avatar || undefined,
    managerId: apiProject.manager?.id || undefined,
    managerName: apiProject.manager
      ? `${apiProject.manager.firstName} ${apiProject.manager.lastName}`
      : undefined,
    managerAvatar: apiProject.manager?.avatar || undefined,
    startDate: apiProject.startDate || undefined,
    endDate: apiProject.endDate || undefined,
    completedAt: undefined,
    progress,
    milestones,
    comments: comments.length > 0 ? comments : undefined,
    documents: documents.length > 0 ? documents : undefined,
    budget: apiProject.budget ? parseFloat(apiProject.budget) : undefined,
    createdAt: apiProject.createdAt,
    updatedAt: apiProject.updatedAt,
  };
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,

  fetchProjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getProjects();
      const projects = data.projects.map(mapApiProject);
      set({ projects, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchProject: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getProject(id);
      // Server returns project directly, not wrapped in { project: ... }
      const project = mapApiProject(data);
      set({ currentProject: project, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createProject: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.createProject(data);
      const project = mapApiProject(response);
      set((state) => ({
        projects: [project, ...state.projects],
        isLoading: false,
      }));
      return project;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateProjectStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    try {
      await api.updateProject(id, { status });
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === id ? { ...p, status } : p
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteProject: async (id, reason) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteProject(id, reason);
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateMilestone: async (projectId, milestoneId, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.updateMilestone(projectId, milestoneId, data);
      const updatedMilestone = {
        ...data,
        completedAt: response.completedAt || (data.status === 'completed' ? new Date().toISOString() : undefined),
      };
      set((state) => {
        const updateMilestones = (milestones: Milestone[]) =>
          milestones.map((m) =>
            m.id === milestoneId ? { ...m, ...updatedMilestone } : m
          );

        const updatedProjects = state.projects.map((p) =>
          p.id === projectId
            ? { ...p, milestones: updateMilestones(p.milestones) }
            : p
        );

        const updatedCurrentProject = state.currentProject?.id === projectId
          ? { ...state.currentProject, milestones: updateMilestones(state.currentProject.milestones) }
          : state.currentProject;

        return {
          projects: updatedProjects,
          currentProject: updatedCurrentProject,
          isLoading: false,
        };
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  submitForApproval: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.updateProject(id, { status: 'pending_approval' });
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === id ? { ...p, status: 'pending_approval' as ProjectStatus } : p
        ),
        currentProject: state.currentProject?.id === id
          ? { ...state.currentProject, status: 'pending_approval' as ProjectStatus }
          : state.currentProject,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  approveProject: async (id, managerId, managerName) => {
    set({ isLoading: true, error: null });
    try {
      await api.updateProject(id, { status: 'active' });
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === id ? { ...p, status: 'active' as ProjectStatus, managerId, managerName } : p
        ),
        currentProject: state.currentProject?.id === id
          ? { ...state.currentProject, status: 'active' as ProjectStatus, managerId, managerName }
          : state.currentProject,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  rejectProject: async (id, managerId, reason) => {
    set({ isLoading: true, error: null });
    try {
      await api.updateProject(id, { status: 'rejected' });
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === id ? { ...p, status: 'rejected' as ProjectStatus } : p
        ),
        currentProject: state.currentProject?.id === id
          ? { ...state.currentProject, status: 'rejected' as ProjectStatus }
          : state.currentProject,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  addMilestone: async (projectId, milestone) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.addMilestone(projectId, milestone);
      const newMilestone: Milestone = {
        id: response.id,
        title: milestone.title,
        description: milestone.description,
        status: 'pending',
        dueDate: milestone.dueDate,
        order: milestone.order,
      };
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === projectId
            ? { ...p, milestones: [...p.milestones, newMilestone] }
            : p
        ),
        currentProject: state.currentProject?.id === projectId
          ? { ...state.currentProject, milestones: [...state.currentProject.milestones, newMilestone] }
          : state.currentProject,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteMilestone: async (projectId, milestoneId) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteMilestone(projectId, milestoneId);
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === projectId
            ? { ...p, milestones: p.milestones.filter((m) => m.id !== milestoneId) }
            : p
        ),
        currentProject: state.currentProject?.id === projectId
          ? { ...state.currentProject, milestones: state.currentProject.milestones.filter((m) => m.id !== milestoneId) }
          : state.currentProject,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  addProjectComment: async (projectId, content, clientVisible = true) => {
    try {
      const response = await api.addProjectComment(projectId, content, clientVisible);
      const newComment = {
        id: response.id,
        content: response.content,
        authorId: response.authorId,
        clientVisible: response.clientVisible,
        createdAt: response.createdAt,
      };
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === projectId
            ? { ...p, comments: [...(p.comments || []), newComment] }
            : p
        ),
        currentProject: state.currentProject?.id === projectId
          ? { ...state.currentProject, comments: [...(state.currentProject.comments || []), newComment] }
          : state.currentProject,
      }));
    } catch (error: any) {
      throw error;
    }
  },

  attachDocument: async (projectId, documentId) => {
    try {
      const response = await api.attachDocumentToProject(projectId, documentId);
      const newDoc = {
        documentId: response.document.id,
        title: response.document.title,
        addedAt: response.addedAt,
      };
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === projectId
            ? { ...p, documents: [...(p.documents || []), newDoc] }
            : p
        ),
        currentProject: state.currentProject?.id === projectId
          ? { ...state.currentProject, documents: [...(state.currentProject.documents || []), newDoc] }
          : state.currentProject,
      }));
    } catch (error: any) {
      throw error;
    }
  },

  detachDocument: async (projectId, documentId) => {
    try {
      await api.detachDocumentFromProject(projectId, documentId);
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === projectId
            ? { ...p, documents: (p.documents || []).filter((d) => d.documentId !== documentId) }
            : p
        ),
        currentProject: state.currentProject?.id === projectId
          ? { ...state.currentProject, documents: (state.currentProject.documents || []).filter((d) => d.documentId !== documentId) }
          : state.currentProject,
      }));
    } catch (error: any) {
      throw error;
    }
  },

  getProjectsByClientId: (clientId) => {
    return get().projects.filter((proj) => proj.clientId === clientId);
  },

  getAllProjects: () => {
    return get().projects;
  },

  getProjectById: (id) => {
    return get().projects.find((proj) => proj.id === id);
  },

  getPendingApprovalCount: () => {
    return get().projects.filter((proj) => proj.status === 'pending_approval').length;
  },
}));
