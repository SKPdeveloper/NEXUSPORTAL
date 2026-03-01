import { create } from 'zustand';
import { api } from '../services/api';

// Order statuses
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  number: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentMethod?: string;
  createdAt: string;
  updatedAt?: string;
}

interface OrderStore {
  orders: Order[];
  isLoading: boolean;
  error: string | null;

  // Fetch orders from API
  fetchOrders: () => Promise<void>;

  // Create new order
  createOrder: (data: {
    items: Array<{ productId: string; name: string; price: number; quantity: number }>;
    paymentMethod: string;
  }) => Promise<Order>;

  // Update order status (manager only)
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;

  // Get orders by status
  getOrdersByStatus: (status: OrderStatus) => Order[];

  // Get all orders
  getAllOrders: () => Order[];

  // Get pending orders count
  getPendingCount: () => number;
}

// Helper to map API response to local format
function mapApiOrder(apiOrder: any): Order {
  // Parse items from JSON if needed
  let items: OrderItem[] = [];
  if (apiOrder.items) {
    if (typeof apiOrder.items === 'string') {
      try {
        items = JSON.parse(apiOrder.items);
      } catch {
        items = [];
      }
    } else if (Array.isArray(apiOrder.items)) {
      items = apiOrder.items;
    }
  }

  return {
    id: apiOrder.id,
    number: apiOrder.number,
    items,
    subtotal: parseFloat(apiOrder.subtotal) || 0,
    discount: parseFloat(apiOrder.discount) || 0,
    total: parseFloat(apiOrder.total) || 0,
    status: apiOrder.status as OrderStatus,
    paymentMethod: apiOrder.paymentMethod || undefined,
    createdAt: apiOrder.createdAt,
    updatedAt: apiOrder.updatedAt || undefined,
  };
}

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [],
  isLoading: false,
  error: null,

  fetchOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getOrders();
      const orders = data.orders.map(mapApiOrder);
      set({ orders, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createOrder: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.createOrder(data);
      const order = mapApiOrder(response);
      set((state) => ({
        orders: [order, ...state.orders],
        isLoading: false,
      }));
      return order;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateOrderStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    try {
      await api.updateOrderStatus(id, status);
      set((state) => ({
        orders: state.orders.map((order) =>
          order.id === id ? { ...order, status } : order
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  getOrdersByStatus: (status) => {
    return get().orders.filter((order) => order.status === status);
  },

  getAllOrders: () => {
    return get().orders;
  },

  getPendingCount: () => {
    return get().orders.filter((order) => order.status === 'pending').length;
  },
}));
