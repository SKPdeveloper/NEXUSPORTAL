import { create } from 'zustand';
import { api } from '../services/api';

export type DocumentCategory = 'contracts' | 'reports' | 'technical' | 'design' | 'other';
export type DocumentStatus = 'active' | 'archived' | 'expired';

export interface Document {
  id: string;
  title: string;
  description?: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl?: string;
  category: DocumentCategory;
  status: DocumentStatus;
  uploadedById: string;
  uploadedByName: string;
  sharedWithIds?: string[];
  tags?: string[];
  version: number;
  isWatermarked: boolean;
  downloadCount: number;
  expiresAt?: string;
  versions?: Array<{ version: number; notes?: string; uploadedAt: string }>;
  createdAt: string;
  updatedAt: string;
}

interface DocumentStore {
  documents: Document[];
  currentDocument: Document | null;
  isLoading: boolean;
  error: string | null;

  // Fetch all documents
  fetchDocuments: () => Promise<void>;

  // Fetch a single document
  fetchDocument: (id: string) => Promise<void>;

  // Upload document
  uploadDocument: (file: File, data: {
    title?: string;
    description?: string;
    category?: DocumentCategory;
    tags?: string[];
    watermark?: boolean;
  }) => Promise<Document>;

  // Delete document
  deleteDocument: (id: string) => Promise<void>;

  // Update document (local only for now)
  updateDocument: (id: string, data: Partial<Document>) => void;

  // Increment download count (local)
  incrementDownloadCount: (id: string) => void;

  // Getters (local)
  getDocumentsByUserId: (userId: string) => Document[];
  getAllDocuments: () => Document[];
  getDocumentById: (id: string) => Document | undefined;
}

// Helper to transform API response to local format
function mapApiDocument(apiDoc: any): Document {
  return {
    id: apiDoc.id,
    title: apiDoc.title,
    description: apiDoc.description || undefined,
    fileName: apiDoc.filename,
    fileType: apiDoc.mimeType,
    fileSize: apiDoc.size,
    fileUrl: apiDoc.filepath || undefined,
    category: (apiDoc.category || 'other') as DocumentCategory,
    status: 'active',
    uploadedById: apiDoc.owner?.id || apiDoc.ownerId || '',
    uploadedByName: apiDoc.owner ? `${apiDoc.owner.firstName} ${apiDoc.owner.lastName}` : '',
    sharedWithIds: [],
    tags: apiDoc.tags || [],
    version: apiDoc.version || 1,
    isWatermarked: apiDoc.watermark || false,
    downloadCount: 0,
    expiresAt: apiDoc.expiresAt || undefined,
    versions: apiDoc.versions || [],
    createdAt: apiDoc.createdAt,
    updatedAt: apiDoc.updatedAt || apiDoc.createdAt,
  };
}

export const useDocumentStore = create<DocumentStore>((set, get) => ({
  documents: [],
  currentDocument: null,
  isLoading: false,
  error: null,

  fetchDocuments: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getDocuments();
      const documents = data.documents.map(mapApiDocument);
      set({ documents, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchDocument: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getDocument(id);
      const document = mapApiDocument(data.document);
      set({ currentDocument: document, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  uploadDocument: async (file, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.uploadDocument(file, data);
      const document = mapApiDocument(response);
      set((state) => ({
        documents: [document, ...state.documents],
        isLoading: false,
      }));
      return document;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteDocument: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteDocument(id);
      set((state) => ({
        documents: state.documents.filter((d) => d.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateDocument: (id, data) => {
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === id ? { ...d, ...data } : d
      ),
    }));
  },

  incrementDownloadCount: (id) => {
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === id ? { ...d, downloadCount: d.downloadCount + 1 } : d
      ),
    }));
  },

  getDocumentsByUserId: (_userId) => {
    // API returns only documents the user has access to
    return get().documents.filter((doc) => doc.status === 'active');
  },

  getAllDocuments: () => {
    return get().documents;
  },

  getDocumentById: (id) => {
    return get().documents.find((doc) => doc.id === id);
  },
}));

// Helper to format file size
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
