import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useOrderStore } from '@/stores/orderStore'

// Cart types (local, not from orderStore)
type PackageType = 'starter' | 'professional' | 'enterprise'
type ServiceType = 'technical-consulting' | 'code-review' | 'seo-optimization' | 'devops-setup' | 'digital-marketing' | 'support-maintenance' | 'bug-fixing' | 'mvp-development'

interface CartItem {
  type: 'package' | 'service'
  id: string
  name: string
  price: string
  priceValue: number
  description: string
}
import { useWalletStore } from '@/stores/walletStore'
import { toast } from '@/stores/uiStore'
import { cn } from '@/lib/utils'
import { Button, Badge, Input, Modal, ParallaxHero, heroBackgrounds } from '@/components/ui'
import {
  ShoppingCart,
  Check,
  ArrowRight,
  CreditCard,
  Package,
  Zap,
  Globe,
  Smartphone,
  Palette,
  Code2,
  MessageSquare,
  FileCode,
  Search,
  Server,
  Megaphone,
  Headphones,
  Bug,
  Rocket,
  Sparkles,
  X,
  Lock,
  CheckCircle,
  AlertCircle,
  Wallet,
} from 'lucide-react'

// Pricing packages
const pricingPackages = [
  {
    id: 'starter' as PackageType,
    name: 'Starter',
    description: 'Perfect for startups and small businesses launching their first digital product.',
    price: '$5,000',
    priceValue: 5000,
    features: [
      'Single platform (web OR mobile)',
      'Up to 5 core features',
      'Basic UI design',
      'Standard integrations',
      '2 revision rounds',
      '14 days post-launch support',
      'Email support',
    ],
    popular: false,
    gradient: 'from-neutral-600 to-neutral-700',
  },
  {
    id: 'professional' as PackageType,
    name: 'Professional',
    description: 'For growing companies that need a polished product with room to scale.',
    price: '$15,000',
    priceValue: 15000,
    features: [
      'Web + Mobile platforms',
      'Up to 15 features',
      'Custom UI/UX design',
      'Advanced integrations',
      'Admin dashboard',
      'Analytics & reporting',
      'Unlimited revisions',
      '30 days post-launch support',
      'Slack channel support',
    ],
    popular: true,
    gradient: 'from-brand-500 to-brand-600',
  },
  {
    id: 'enterprise' as PackageType,
    name: 'Enterprise',
    description: 'For organizations requiring maximum flexibility, security, and dedicated resources.',
    price: 'Custom',
    priceValue: 0,
    features: [
      'Unlimited platforms',
      'Unlimited features',
      'Full design system',
      'Enterprise integrations',
      'Multi-tenant architecture',
      'Advanced security (SOC2, GDPR)',
      'Dedicated project team',
      '90 days post-launch support',
      '24/7 priority support',
      'SLA guarantees',
    ],
    popular: false,
    gradient: 'from-violet-600 to-purple-700',
  },
]

// Standalone services
const standaloneServices = [
  {
    id: 'technical-consulting' as ServiceType,
    icon: MessageSquare,
    name: 'Technical Consulting',
    description: 'Expert guidance on architecture, technology, and process.',
    price: 'From $200/hour',
    priceValue: 200,
    gradient: 'from-indigo-500 to-violet-500',
  },
  {
    id: 'code-review' as ServiceType,
    icon: FileCode,
    name: 'Code Review & Audit',
    description: 'Independent assessment of your codebase quality and security.',
    price: 'From $2,000',
    priceValue: 2000,
    gradient: 'from-red-500 to-rose-500',
  },
  {
    id: 'seo-optimization' as ServiceType,
    icon: Search,
    name: 'SEO & Performance',
    description: 'Technical optimization to improve search rankings and speed.',
    price: 'From $3,000',
    priceValue: 3000,
    gradient: 'from-teal-500 to-cyan-500',
  },
  {
    id: 'devops-setup' as ServiceType,
    icon: Server,
    name: 'DevOps & Infrastructure',
    description: 'Set up CI/CD pipelines, cloud infrastructure, and monitoring.',
    price: 'From $5,000',
    priceValue: 5000,
    gradient: 'from-slate-500 to-zinc-600',
  },
  {
    id: 'digital-marketing' as ServiceType,
    icon: Megaphone,
    name: 'Digital Marketing',
    description: 'Strategic promotion to reach your target audience.',
    price: 'From $2,000/month',
    priceValue: 2000,
    gradient: 'from-pink-500 to-fuchsia-500',
  },
  {
    id: 'support-maintenance' as ServiceType,
    icon: Headphones,
    name: 'Support & Maintenance',
    description: 'Keep your application running smoothly with ongoing support.',
    price: 'From $1,500/month',
    priceValue: 1500,
    gradient: 'from-orange-500 to-amber-500',
  },
  {
    id: 'bug-fixing' as ServiceType,
    icon: Bug,
    name: 'Emergency Bug Fixing',
    description: 'Urgent fixes for critical production issues.',
    price: 'From $300/hour',
    priceValue: 300,
    gradient: 'from-red-600 to-orange-500',
  },
  {
    id: 'mvp-development' as ServiceType,
    icon: Rocket,
    name: 'MVP Development',
    description: 'Launch your idea fast with a focused minimum viable product.',
    price: 'From $10,000',
    priceValue: 10000,
    gradient: 'from-violet-500 to-purple-600',
  },
]

type PaymentMethod = 'card' | 'balance'

export function CatalogPage() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const { createOrder } = useOrderStore()
  const { balance, fetchWallet } = useWalletStore()
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [paymentError, setPaymentError] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [notes, setNotes] = useState('')

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('balance')

  // Load balance on page open
  useEffect(() => {
    if (isAuthenticated) {
      fetchWallet()
    }
  }, [isAuthenticated, fetchWallet])

  // Payment form state
  const [cardNumber, setCardNumber] = useState('')
  const [cardHolder, setCardHolder] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [cvv, setCvv] = useState('')

  const addToCart = (item: CartItem) => {
    // Check auth - redirect to login if not authenticated
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to cart')
      navigate('/login')
      return
    }

    // Check if already in cart
    if (cart.some((i) => i.id === item.id)) {
      toast.info('This item is already in your cart.')
      return
    }
    setCart([...cart, item])
    toast.success(`${item.name} added to cart.`)
  }

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter((i) => i.id !== itemId))
  }

  const getTotalEstimate = () => {
    const total = cart.reduce((sum, item) => sum + item.priceValue, 0)
    return total > 0 ? `$${total.toLocaleString()}` : 'Contact for quote'
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = (matches && matches[0]) || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    return parts.length ? parts.join(' ') : value
  }

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4)
    }
    return v
  }

  // Get total numeric value
  const getTotalValue = () => {
    return cart.reduce((sum, item) => sum + item.priceValue, 0)
  }

  const handleCheckout = async () => {
    if (!user) return

    const totalValue = getTotalValue()

    setProcessing(true)
    setPaymentError(false)

    try {
      // Check balance when paying from wallet
      if (paymentMethod === 'balance' && balance < totalValue) {
        toast.error('Insufficient balance. Please add funds to your wallet.')
        setPaymentError(true)
        setProcessing(false)
        return
      }

      // Convert cart items to API format
      const orderItems = cart.map(item => ({
        productId: item.id,
        name: item.name,
        price: item.priceValue,
        quantity: 1,
      }))

      // Create order via API
      const order = await createOrder({
        items: orderItems,
        paymentMethod: paymentMethod === 'balance' ? 'wallet' : 'card',
      })

      setPaymentSuccess(true)
      setCart([])
      setNotes('')

      // Clear card form if needed
      if (paymentMethod === 'card') {
        setCardNumber('')
        setCardHolder('')
        setExpiryDate('')
        setCvv('')
      }

      // Refresh balance
      fetchWallet()
    } catch (err: any) {
      console.error('Checkout error:', err)
      toast.error(err.message || 'Payment failed. Please try again.')
      setPaymentError(true)
    } finally {
      setProcessing(false)
    }
  }

  const resetPaymentModal = () => {
    setShowPayment(false)
    setPaymentSuccess(false)
    setPaymentError(false)
    setPaymentMethod('balance')
  }

  return (
    <div className="space-y-8">
      {/* Header with Parallax */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.catalog}
        overlayGradient="from-brand-600/90 via-brand-700/85 to-purple-800/90"
        className="rounded-2xl"
        minHeight="auto"
      >
        <div className="p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-brand-200" />
                <span className="text-brand-200 text-sm font-medium">Service Catalog</span>
              </div>
              <h1 className="text-3xl font-bold mb-2">Choose Your Services</h1>
              <p className="text-brand-100 max-w-xl">
                Browse our packages and standalone services. Add what you need to your cart and proceed to checkout.
              </p>
          </div>

            {/* Cart button - only for authenticated users */}
            {isAuthenticated && (
              <button
                onClick={() => setShowCart(true)}
                className="relative flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-3 rounded-xl hover:bg-white/20 transition-colors"
              >
                <ShoppingCart className="h-5 w-5" />
                <span className="font-medium">Cart</span>
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 h-6 w-6 bg-white text-brand-600 rounded-full flex items-center justify-center text-sm font-bold">
                    {cart.length}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </ParallaxHero>

      {/* Packages */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 bg-brand-100 rounded-xl flex items-center justify-center">
            <Package className="h-5 w-5 text-brand-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-neutral-900">Development Packages</h2>
            <p className="text-neutral-500 text-sm">Full-cycle development solutions</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {pricingPackages.map((pkg) => (
            <div
              key={pkg.id}
              className={cn(
                'relative bg-white border rounded-2xl p-6 transition-all duration-300',
                pkg.popular
                  ? 'border-brand-500 shadow-lg shadow-brand-500/10 scale-[1.02]'
                  : 'border-neutral-200 hover:border-brand-200 hover:shadow-lg'
              )}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-brand-500 text-white border-0">Most Popular</Badge>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-lg font-bold text-neutral-900 mb-1">{pkg.name}</h3>
                <p className="text-neutral-500 text-sm mb-4">{pkg.description}</p>
                <div className="text-3xl font-bold text-neutral-900">{pkg.price}</div>
                {pkg.priceValue > 0 && <p className="text-neutral-500 text-xs">starting price</p>}
              </div>

              <div className="space-y-2 mb-6">
                {pkg.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-neutral-600 text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                onClick={() =>
                  addToCart({
                    type: 'package',
                    id: pkg.id,
                    name: pkg.name,
                    price: pkg.price,
                    priceValue: pkg.priceValue,
                    description: pkg.description,
                  })
                }
                className="w-full"
                variant={pkg.popular ? 'primary' : 'outline'}
                disabled={cart.some((i) => i.id === pkg.id)}
              >
                {cart.some((i) => i.id === pkg.id) ? 'In Cart' : 'Add to Cart'}
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Standalone Services */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 bg-purple-100 rounded-xl flex items-center justify-center">
            <Zap className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-neutral-900">Standalone Services</h2>
            <p className="text-neutral-500 text-sm">One-time services for specific needs</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {standaloneServices.map((service) => (
            <div
              key={service.id}
              className="bg-white border border-neutral-200 rounded-xl p-5 hover:border-brand-200 hover:shadow-lg transition-all"
            >
              <div
                className={cn(
                  'h-10 w-10 rounded-lg bg-gradient-to-br flex items-center justify-center mb-3',
                  service.gradient
                )}
              >
                <service.icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-semibold text-neutral-900 mb-1">{service.name}</h3>
              <p className="text-neutral-500 text-xs mb-3">{service.description}</p>
              <p className="text-brand-600 font-medium text-sm mb-4">{service.price}</p>
              <Button
                onClick={() =>
                  addToCart({
                    type: 'service',
                    id: service.id,
                    name: service.name,
                    price: service.price,
                    priceValue: service.priceValue,
                    description: service.description,
                  })
                }
                size="sm"
                variant="outline"
                className="w-full"
                disabled={cart.some((i) => i.id === service.id)}
              >
                {cart.some((i) => i.id === service.id) ? 'In Cart' : 'Add'}
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Cart Modal - only for authenticated users */}
      {isAuthenticated && (
      <Modal open={showCart} onOpenChange={setShowCart} title="Your Cart" size="md">
        <div className="space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-8 text-neutral-500">
              <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>Your cart is empty</p>
              <p className="text-sm">Add packages or services to get started</p>
            </div>
          ) : (
            <>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-neutral-900">{item.name}</p>
                      <p className="text-sm text-neutral-500">{item.price}</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 hover:bg-neutral-200 rounded"
                    >
                      <X className="h-4 w-4 text-neutral-500" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-neutral-200 pt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-medium text-neutral-700">Estimated Total</span>
                  <span className="text-xl font-bold text-neutral-900">{getTotalEstimate()}</span>
                </div>

                <Input
                  label="Project Notes (optional)"
                  placeholder="Describe your project requirements..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <Button
                  onClick={() => {
                    setShowCart(false)
                    setShowPayment(true)
                  }}
                  className="w-full mt-4"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Proceed to Payment
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
      )}

      {/* Payment Modal - only for authenticated users */}
      {isAuthenticated && (
      <Modal
        open={showPayment}
        onOpenChange={(open) => !open && resetPaymentModal()}
        title={paymentSuccess ? 'Payment Successful' : paymentError ? 'Payment Failed' : 'Payment'}
        size="md"
      >
        {paymentSuccess ? (
          <div className="text-center py-8">
            <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-neutral-900 mb-2">Order Placed Successfully!</h3>
            <p className="text-neutral-600 mb-6">
              Your order has been submitted and is pending confirmation. Our team will review it and get
              back to you within 24 hours.
            </p>
            <div className="flex gap-3 justify-center">
              <Link to="/orders">
                <Button>View My Orders</Button>
              </Link>
              <Button variant="outline" onClick={resetPaymentModal}>
                Continue Shopping
              </Button>
            </div>
          </div>
        ) : paymentError ? (
          <div className="text-center py-8">
            <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-neutral-900 mb-2">Payment Failed</h3>
            <p className="text-neutral-600 mb-6">
              We couldn't process your payment. Please check your card details and try again.
            </p>
            <Button onClick={() => setPaymentError(false)}>Try Again</Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Order summary */}
            <div className="bg-neutral-50 rounded-lg p-4">
              <h4 className="font-medium text-neutral-900 mb-2">Order Summary</h4>
              <div className="space-y-1 text-sm">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="text-neutral-600">{item.name}</span>
                    <span className="font-medium">{item.price}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-neutral-200 mt-3 pt-3 flex justify-between">
                <span className="font-medium">Total</span>
                <span className="font-bold text-brand-600">{getTotalEstimate()}</span>
              </div>
            </div>

            {/* Payment method selection */}
            <div className="space-y-3">
              <h4 className="font-medium text-neutral-900">Payment Method</h4>

              {/* Pay with balance */}
              <button
                onClick={() => setPaymentMethod('balance')}
                className={cn(
                  'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left',
                  paymentMethod === 'balance'
                    ? 'border-brand-500 bg-brand-50'
                    : 'border-neutral-200 hover:border-neutral-300'
                )}
              >
                <div className={cn(
                  'h-12 w-12 rounded-xl flex items-center justify-center',
                  paymentMethod === 'balance' ? 'bg-brand-500' : 'bg-neutral-100'
                )}>
                  <Wallet className={cn(
                    'h-6 w-6',
                    paymentMethod === 'balance' ? 'text-white' : 'text-neutral-500'
                  )} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-neutral-900">Wallet Balance</span>
                    {balance >= getTotalValue() && (
                      <Badge variant="success" size="sm">Sufficient</Badge>
                    )}
                  </div>
                  <p className={cn(
                    'text-sm',
                    balance >= getTotalValue() ? 'text-green-600' : 'text-red-500'
                  )}>
                    Available: ${balance.toLocaleString()}
                    {balance < getTotalValue() && (
                      <span className="ml-2">
                        (Need ${(getTotalValue() - balance).toLocaleString()} more)
                      </span>
                    )}
                  </p>
                </div>
                <div className={cn(
                  'h-5 w-5 rounded-full border-2 flex items-center justify-center',
                  paymentMethod === 'balance' ? 'border-brand-500 bg-brand-500' : 'border-neutral-300'
                )}>
                  {paymentMethod === 'balance' && (
                    <Check className="h-3 w-3 text-white" />
                  )}
                </div>
              </button>

              {/* Pay with card */}
              <button
                onClick={() => setPaymentMethod('card')}
                className={cn(
                  'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left',
                  paymentMethod === 'card'
                    ? 'border-brand-500 bg-brand-50'
                    : 'border-neutral-200 hover:border-neutral-300'
                )}
              >
                <div className={cn(
                  'h-12 w-12 rounded-xl flex items-center justify-center',
                  paymentMethod === 'card' ? 'bg-brand-500' : 'bg-neutral-100'
                )}>
                  <CreditCard className={cn(
                    'h-6 w-6',
                    paymentMethod === 'card' ? 'text-white' : 'text-neutral-500'
                  )} />
                </div>
                <div className="flex-1">
                  <span className="font-medium text-neutral-900">Credit/Debit Card</span>
                  <p className="text-sm text-neutral-500">Pay with Visa, Mastercard, etc.</p>
                </div>
                <div className={cn(
                  'h-5 w-5 rounded-full border-2 flex items-center justify-center',
                  paymentMethod === 'card' ? 'border-brand-500 bg-brand-500' : 'border-neutral-300'
                )}>
                  {paymentMethod === 'card' && (
                    <Check className="h-3 w-3 text-white" />
                  )}
                </div>
              </button>
            </div>

            {/* Card form (only if card selected) */}
            {paymentMethod === 'card' && (
              <div className="space-y-4 pt-2">
                <Input
                  label="Card Number"
                  placeholder="4242 4242 4242 4242"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  maxLength={19}
                  leftIcon={<CreditCard className="h-4 w-4" />}
                />

                <Input
                  label="Card Holder"
                  placeholder="John Doe"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Expiry Date"
                    placeholder="MM/YY"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                    maxLength={5}
                  />
                  <Input
                    label="CVV"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    maxLength={4}
                  />
                </div>
              </div>
            )}

            {/* Insufficient funds - link to top up */}
            {paymentMethod === 'balance' && balance < getTotalValue() && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-amber-800 text-sm mb-3">
                  You need ${(getTotalValue() - balance).toLocaleString()} more to complete this purchase.
                </p>
                <Link to="/wallet">
                  <Button size="sm" className="bg-amber-600 hover:bg-amber-700">
                    Add Funds to Wallet
                  </Button>
                </Link>
              </div>
            )}

            {/* Payment button */}
            <Button
              onClick={handleCheckout}
              loading={processing}
              disabled={
                paymentMethod === 'balance'
                  ? balance < getTotalValue()
                  : !cardNumber || !cardHolder || !expiryDate || !cvv
              }
              className="w-full"
              size="lg"
              rightIcon={paymentMethod === 'balance' ? <Wallet className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            >
              {paymentMethod === 'balance'
                ? `Pay ${getTotalEstimate()} from Wallet`
                : `Pay ${getTotalEstimate()} with Card`}
            </Button>

            {paymentMethod === 'card' && (
              <p className="text-xs text-neutral-500 text-center">
                Demo mode: Use card 4242 4242 4242 4242, any future date, any CVV.
              </p>
            )}
          </div>
        )}
      </Modal>
      )}
    </div>
  )
}
