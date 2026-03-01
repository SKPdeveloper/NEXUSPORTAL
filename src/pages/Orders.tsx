import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useOrderStore, Order, OrderStatus } from '@/stores/orderStore'
import { toast } from '@/stores/uiStore'

// Available status transitions for managers
const statusOptions: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'refunded', label: 'Refunded' },
];
import { cn, formatDate } from '@/lib/utils'
import { Button, Badge, Modal, ParallaxHero, heroBackgrounds } from '@/components/ui'
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Eye,
  ArrowRight,
  ShoppingBag,
  Calendar,
  FileText,
  Play,
} from 'lucide-react'

// Status configuration - matches API statuses
const statusConfig: Record<OrderStatus, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: Clock },
  processing: { label: 'Processing', color: 'bg-purple-100 text-purple-700', icon: Play },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
  refunded: { label: 'Refunded', color: 'bg-blue-100 text-blue-700', icon: AlertCircle },
}

// Format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Order card component - updated for API data model
function OrderCard({ order, isManager, onStatusChange }: {
  order: Order;
  isManager: boolean;
  onStatusChange?: (id: string, status: OrderStatus) => Promise<void>;
}) {
  const [showDetails, setShowDetails] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [newStatus, setNewStatus] = useState<OrderStatus>(order.status)

  const status = statusConfig[order.status]
  const StatusIcon = status.icon

  const handleStatusChange = async () => {
    if (!onStatusChange || newStatus === order.status) return;
    setIsUpdating(true);
    try {
      await onStatusChange(order.id, newStatus);
      toast.success(`Order status updated to ${statusConfig[newStatus].label}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
      setNewStatus(order.status); // Reset on error
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      <div className="bg-white border border-neutral-200 rounded-xl p-5 hover:shadow-lg transition-all">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-sm text-neutral-500">#{order.number}</span>
              <Badge className={status.color}>
                <StatusIcon className="h-3 w-3 mr-1" />
                {status.label}
              </Badge>
            </div>
            <p className="text-neutral-500 text-sm">{formatDate(order.createdAt)}</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-neutral-900">{formatCurrency(order.total)}</p>
            <p className="text-neutral-500 text-xs">{order.items.length} item(s)</p>
          </div>
        </div>

        {/* Items preview */}
        <div className="space-y-2 mb-4">
          {order.items.slice(0, 2).map((item, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div className="h-6 w-6 rounded flex items-center justify-center bg-brand-100">
                <Package className="h-3 w-3 text-brand-600" />
              </div>
              <span className="text-neutral-700">{item.name}</span>
              <span className="text-neutral-400">x{item.quantity}</span>
              <span className="text-neutral-500">{formatCurrency(item.price)}</span>
            </div>
          ))}
          {order.items.length > 2 && (
            <p className="text-neutral-500 text-sm">+{order.items.length - 2} more items</p>
          )}
        </div>

        {/* Payment method */}
        {order.paymentMethod && (
          <p className="text-neutral-500 text-sm mb-4">
            Payment: <span className="text-neutral-700">{order.paymentMethod}</span>
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-4 border-t border-neutral-100">
          <Button size="sm" variant="ghost" onClick={() => setShowDetails(true)}>
            <Eye className="h-4 w-4 mr-1" />
            View Details
          </Button>
        </div>
      </div>

      {/* Details Modal */}
      <Modal
        open={showDetails}
        onOpenChange={setShowDetails}
        title={`Order #${order.number}`}
        size="lg"
      >
        <div className="space-y-6">
          {/* Status */}
          <div className="flex items-center justify-between">
            <Badge className={cn(status.color, 'text-base px-3 py-1')}>
              <StatusIcon className="h-4 w-4 mr-2" />
              {status.label}
            </Badge>
            <span className="text-2xl font-bold text-neutral-900">{formatCurrency(order.total)}</span>
          </div>

          {/* Manager: Status Change Controls */}
          {isManager && onStatusChange && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-3">Change Order Status</h4>
              <div className="flex items-center gap-3">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                  disabled={isUpdating}
                  className="flex-1 px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <Button
                  onClick={handleStatusChange}
                  disabled={isUpdating || newStatus === order.status}
                  loading={isUpdating}
                  size="sm"
                >
                  Update
                </Button>
              </div>
            </div>
          )}

          {/* Price breakdown */}
          <div className="bg-neutral-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500">Subtotal</span>
              <span className="font-medium">{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Discount</span>
                <span className="font-medium text-green-600">-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base pt-2 border-t border-neutral-200">
              <span className="font-medium text-neutral-900">Total</span>
              <span className="font-bold text-neutral-900">{formatCurrency(order.total)}</span>
            </div>
          </div>

          {/* Items */}
          <div>
            <h4 className="font-medium text-neutral-900 mb-3">Order Items</h4>
            <div className="space-y-2">
              {order.items.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg flex items-center justify-center bg-brand-100">
                      <Package className="h-4 w-4 text-brand-600" />
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">{item.name}</p>
                      <p className="text-neutral-500 text-sm">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-medium text-neutral-900">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h4 className="font-medium text-neutral-900 mb-3">Timeline</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-neutral-400" />
                <span className="text-neutral-500">Created:</span>
                <span className="font-medium">{formatDate(order.createdAt, { dateStyle: 'full' })}</span>
              </div>
              {order.updatedAt && order.updatedAt !== order.createdAt && (
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="h-4 w-4 text-neutral-400" />
                  <span className="text-neutral-500">Updated:</span>
                  <span className="font-medium">{formatDate(order.updatedAt, { dateStyle: 'full' })}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </>
  )
}

export function OrdersPage() {
  const { user } = useAuthStore()
  const { orders, isLoading, fetchOrders, getAllOrders, updateOrderStatus } = useOrderStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all')

  const isManager = user?.role === 'manager' || user?.role === 'admin'

  // Fetch orders on mount
  useEffect(() => {
    fetchOrders()
  }, [])

  // Get all orders (API already filters by user role)
  const userOrders = getAllOrders()

  // Filter orders
  const filteredOrders = userOrders
    .filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          order.number.toLowerCase().includes(query) ||
          order.items.some((item) => item.name.toLowerCase().includes(query))
        )
      }
      return true
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  // Show loading state
  if (isLoading && userOrders.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600" />
      </div>
    )
  }

  // Statistics
  const stats = {
    total: userOrders.length,
    pending: userOrders.filter((o) => o.status === 'pending').length,
    processing: userOrders.filter((o) => o.status === 'processing').length,
    completed: userOrders.filter((o) => o.status === 'completed').length,
  }

  return (
    <div className="space-y-6">
      {/* Header with Parallax */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.orders}
        overlayGradient="from-emerald-600/90 via-teal-700/85 to-cyan-800/90"
        className="rounded-2xl"
        minHeight="auto"
      >
        <div className="p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ShoppingBag className="h-5 w-5 text-emerald-200" />
                <span className="text-emerald-200 text-sm font-medium">
                  {isManager ? 'Order Management' : 'My Orders'}
                </span>
              </div>
              <h1 className="text-3xl font-bold mb-2">
                {isManager ? 'All Orders' : 'Your Orders'}
              </h1>
              <p className="text-emerald-100">
                {isManager
                  ? 'Review and manage client orders'
                  : 'Track the status of your service orders'}
              </p>
            </div>

            {!isManager && (
              <Link to="/catalog">
                <Button className="bg-white/10 hover:bg-white/20 text-white border-0">
                  Browse Catalog
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </ParallaxHero>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-neutral-100 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-neutral-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{stats.total}</p>
              <p className="text-neutral-500 text-sm">Total Orders</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{stats.pending}</p>
              <p className="text-neutral-500 text-sm">Pending</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Play className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{stats.processing}</p>
              <p className="text-neutral-500 text-sm">Processing</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">{stats.completed}</p>
              <p className="text-neutral-500 text-sm">Completed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
          className="px-4 py-2.5 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      {/* Orders list */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
          <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-neutral-300" />
          <h3 className="text-lg font-medium text-neutral-900 mb-2">No orders found</h3>
          <p className="text-neutral-500 mb-6">
            {userOrders.length === 0
              ? isManager
                ? 'No orders have been placed yet.'
                : "You haven't placed any orders yet."
              : 'No orders match your filters.'}
          </p>
          {!isManager && userOrders.length === 0 && (
            <Link to="/catalog">
              <Button>Browse Catalog</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              isManager={isManager}
              onStatusChange={updateOrderStatus}
            />
          ))}
        </div>
      )}
    </div>
  )
}
