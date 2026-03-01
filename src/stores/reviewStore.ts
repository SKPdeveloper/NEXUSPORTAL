import { create } from 'zustand';
import { api } from '../services/api';

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface Review {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorCompany: string;
  authorAvatar?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  projectId?: string;
  projectName?: string;
  status: ReviewStatus;
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

interface ReviewStore {
  reviews: Review[];
  isLoading: boolean;
  error: string | null;

  // Fetch reviews from API
  fetchReviews: () => Promise<void>;

  // Fetch published reviews (public endpoint)
  fetchPublishedReviews: () => Promise<void>;

  // Create review
  createReview: (data: { rating: number; text: string; projectId?: string }) => Promise<Review>;

  // Moderation
  approveReview: (id: string) => Promise<void>;
  rejectReview: (id: string) => Promise<void>;

  // Delete
  deleteReview: (id: string) => Promise<void>;

  // Getters (local)
  getReviewsByStatus: (status: ReviewStatus) => Review[];
  getPublishedReviews: () => Review[];
  getUserReviews: (userId: string) => Review[];
  getPendingCount: () => number;
}

// Helper to transform API response to local format
function mapApiReview(apiReview: any): Review {
  return {
    id: apiReview.id,
    authorId: apiReview.author.id,
    authorName: `${apiReview.author.firstName} ${apiReview.author.lastName}`,
    authorRole: apiReview.author.jobTitle || apiReview.author.role || '',
    authorCompany: apiReview.author.company || '',
    authorAvatar: apiReview.author.avatar || undefined,
    rating: apiReview.rating as 1 | 2 | 3 | 4 | 5,
    text: apiReview.text,
    projectId: apiReview.project?.id,
    projectName: apiReview.project?.name,
    status: apiReview.status as ReviewStatus,
    createdAt: apiReview.createdAt,
    reviewedBy: apiReview.reviewedBy
      ? `${apiReview.reviewedBy.firstName} ${apiReview.reviewedBy.lastName}`
      : undefined,
    reviewedAt: apiReview.reviewedAt || undefined,
  };
}

export const useReviewStore = create<ReviewStore>((set, get) => ({
  reviews: [],
  isLoading: false,
  error: null,

  fetchReviews: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getReviews();
      const reviews = data.reviews.map(mapApiReview);
      set({ reviews, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchPublishedReviews: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getPublishedReviews();
      const reviews = data.reviews.map(mapApiReview);
      set({ reviews, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createReview: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.createReview(data);
      const review = mapApiReview(response.review);
      set((state) => ({
        reviews: [review, ...state.reviews],
        isLoading: false,
      }));
      return review;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  approveReview: async (id) => {
    try {
      await api.moderateReview(id, 'approve');
      set((state) => ({
        reviews: state.reviews.map((r) =>
          r.id === id ? { ...r, status: 'approved' as const, reviewedAt: new Date().toISOString() } : r
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  rejectReview: async (id) => {
    try {
      await api.moderateReview(id, 'reject');
      set((state) => ({
        reviews: state.reviews.map((r) =>
          r.id === id ? { ...r, status: 'rejected' as const, reviewedAt: new Date().toISOString() } : r
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteReview: async (id) => {
    try {
      await api.deleteReview(id);
      set((state) => ({
        reviews: state.reviews.filter((r) => r.id !== id),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  getReviewsByStatus: (status) => {
    return get().reviews.filter((r) => r.status === status);
  },

  getPublishedReviews: () => {
    return get().reviews.filter((r) => r.status === 'approved');
  },

  getUserReviews: (userId) => {
    return get().reviews.filter((r) => r.authorId === userId);
  },

  getPendingCount: () => {
    return get().reviews.filter((r) => r.status === 'pending').length;
  },
}));
