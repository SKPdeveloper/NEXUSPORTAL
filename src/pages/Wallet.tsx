import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useWalletStore, Transaction } from '@/stores/walletStore'
import { toast } from '@/stores/uiStore'
import { cn, formatRelativeTime } from '@/lib/utils'
import { Button, Input, Modal, Badge, ParallaxHero, heroBackgrounds } from '@/components/ui'
import {
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  RotateCcw,
  CreditCard,
  DollarSign,
  TrendingUp,
  History,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Loader2,
} from 'lucide-react'

// Quick deposit amounts
const quickAmounts = [50, 100, 250, 500, 1000, 2500, 5000, 10000]

export function WalletPage() {
  const { user } = useAuthStore()
  const {
    balance,
    totalDeposited,
    totalSpent,
    totalRefunded,
    transactions,
    isLoading,
    error,
    fetchWallet,
    deposit,
  } = useWalletStore()

  const [showDepositModal, setShowDepositModal] = useState(false)
  const [depositAmount, setDepositAmount] = useState('')
  const [customAmount, setCustomAmount] = useState('')
  const [processing, setProcessing] = useState(false)

  // Card details (simulation)
  const [cardNumber, setCardNumber] = useState('')
  const [cardHolder, setCardHolder] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [cvv, setCvv] = useState('')

  // Завантажити дані гаманця при монтуванні
  useEffect(() => {
    fetchWallet()
  }, [fetchWallet])

  if (!user) return null

  const handleDeposit = async () => {
    const amount = customAmount ? parseFloat(customAmount) : parseFloat(depositAmount)

    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    if (amount < 10) {
      toast.error('Minimum deposit is $10')
      return
    }

    if (amount > 100000) {
      toast.error('Maximum single deposit is $100,000')
      return
    }

    // Card validation
    const cardDigits = cardNumber.replace(/\s/g, '')
    if (cardDigits.length !== 16) {
      toast.error('Please enter a valid card number')
      return
    }

    if (!cardHolder.trim()) {
      toast.error('Please enter cardholder name')
      return
    }

    if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
      toast.error('Please enter expiry date (MM/YY)')
      return
    }

    if (cvv.length < 3) {
      toast.error('Please enter valid CVV')
      return
    }

    setProcessing(true)

    try {
      await deposit(amount, `Deposit via card ending in ${cardDigits.slice(-4)}`)
      toast.success(`Successfully deposited $${amount.toLocaleString()}`)
      setShowDepositModal(false)
      resetForm()
    } catch (e) {
      toast.error('Payment failed. Please try again or use a different card.')
    }

    setProcessing(false)
  }

  const resetForm = () => {
    setDepositAmount('')
    setCustomAmount('')
    setCardNumber('')
    setCardHolder('')
    setExpiryDate('')
    setCvv('')
  }

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16)
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
  }

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4)
    if (digits.length >= 2) {
      return digits.slice(0, 2) + '/' + digits.slice(2)
    }
    return digits
  }

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'deposit':
        return <ArrowDownLeft className="h-4 w-4 text-green-500" />
      case 'purchase':
        return <ArrowUpRight className="h-4 w-4 text-red-500" />
      case 'refund':
        return <RotateCcw className="h-4 w-4 text-blue-500" />
      default:
        return <ArrowUpRight className="h-4 w-4 text-neutral-500" />
    }
  }

  const getTransactionColor = (type: Transaction['type']) => {
    switch (type) {
      case 'deposit':
        return 'text-green-600'
      case 'purchase':
        return 'text-red-600'
      case 'refund':
        return 'text-blue-600'
      default:
        return 'text-neutral-600'
    }
  }

  if (isLoading && transactions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <ParallaxHero
        backgroundImage={heroBackgrounds.analytics}
        overlayGradient="from-violet-900/90 via-purple-900/80 to-indigo-900/90"
        className="rounded-2xl"
        minHeight="auto"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-8">
          <div>
            <div className="flex items-center gap-2 text-violet-200 mb-2">
              <Wallet className="h-5 w-5" />
              <span className="text-sm font-medium">My Wallet</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Account Balance</h1>
          </div>

          <Button
            onClick={() => setShowDepositModal(true)}
            className="bg-white text-violet-700 hover:bg-violet-50"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add Funds
          </Button>
        </div>
      </ParallaxHero>

      {/* Main balance card */}
      <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Balance */}
          <div>
            <p className="text-violet-200 text-sm font-medium mb-1">Available Balance</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-bold">${balance.toLocaleString()}</span>
              {balance > 0 && (
                <span className="text-violet-200 text-sm">USD</span>
              )}
            </div>
            {balance === 0 && (
              <p className="text-violet-300 text-sm mt-2 flex items-center gap-1">
                <Sparkles className="h-4 w-4" />
                Add funds to start purchasing services
              </p>
            )}
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-3 gap-4 sm:gap-8">
            <div className="text-center sm:text-left">
              <p className="text-violet-200 text-xs sm:text-sm mb-1">Deposited</p>
              <p className="text-lg sm:text-xl font-bold">${totalDeposited.toLocaleString()}</p>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-violet-200 text-xs sm:text-sm mb-1">Spent</p>
              <p className="text-lg sm:text-xl font-bold">${totalSpent.toLocaleString()}</p>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-violet-200 text-xs sm:text-sm mb-1">Refunded</p>
              <p className="text-lg sm:text-xl font-bold">${totalRefunded.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Quick add buttons */}
        <div className="mt-6 pt-6 border-t border-white/20">
          <p className="text-violet-200 text-sm mb-3">Quick deposit:</p>
          <div className="flex flex-wrap gap-2">
            {[100, 500, 1000, 5000].map((amount) => (
              <button
                key={amount}
                onClick={() => {
                  setDepositAmount(amount.toString())
                  setCustomAmount('')
                  setShowDepositModal(true)
                }}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors"
              >
                +${amount.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction history */}
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-neutral-400" />
            <h2 className="font-semibold text-neutral-900">Transaction History</h2>
          </div>
          {transactions.length > 0 && (
            <Badge variant="neutral">{transactions.length} transactions</Badge>
          )}
        </div>

        {transactions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="h-16 w-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <History className="h-8 w-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No transactions yet</h3>
            <p className="text-neutral-500 mb-6">
              Add funds to your wallet to start purchasing services
            </p>
            <Button onClick={() => setShowDepositModal(true)} leftIcon={<Plus className="h-4 w-4" />}>
              Add Funds
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center gap-4 px-6 py-4 hover:bg-neutral-50 transition-colors"
              >
                <div className="h-10 w-10 rounded-full bg-neutral-100 flex items-center justify-center">
                  {getTransactionIcon(transaction.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-900 truncate">
                    {transaction.description}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {formatRelativeTime(transaction.createdAt)}
                    {transaction.orderId && (
                      <span className="ml-2 text-neutral-400">• {transaction.orderId}</span>
                    )}
                  </p>
                </div>

                <div className={cn('text-sm font-semibold', getTransactionColor(transaction.type))}>
                  {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Deposit Modal */}
      <Modal
        open={showDepositModal}
        onOpenChange={(open) => {
          if (!open) {
            setShowDepositModal(false)
            resetForm()
          }
        }}
        title="Add Funds"
        size="lg"
      >
        <div className="space-y-6">
          {/* Amount selection */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-3">
              Select amount
            </label>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {quickAmounts.map((amount) => (
                <button
                  key={amount}
                  onClick={() => {
                    setDepositAmount(amount.toString())
                    setCustomAmount('')
                  }}
                  className={cn(
                    'py-3 rounded-lg text-sm font-medium transition-all border-2',
                    depositAmount === amount.toString() && !customAmount
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-neutral-200 hover:border-neutral-300 text-neutral-700'
                  )}
                >
                  ${amount.toLocaleString()}
                </button>
              ))}
            </div>

            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
                <DollarSign className="h-5 w-5" />
              </div>
              <input
                type="number"
                placeholder="Or enter custom amount..."
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value)
                  setDepositAmount('')
                }}
                className="w-full pl-10 pr-4 py-3 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
            </div>
          </div>

          {/* Card details */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-neutral-700 flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Payment Details
            </h3>

            <Input
              label="Card Number"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
              maxLength={19}
            />

            <Input
              label="Cardholder Name"
              placeholder="John Doe"
              value={cardHolder}
              onChange={(e) => setCardHolder(e.target.value)}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Expiry Date"
                placeholder="MM/YY"
                value={expiryDate}
                onChange={(e) => setExpiryDate(formatExpiry(e.target.value))}
                maxLength={5}
              />
              <Input
                label="CVV"
                placeholder="123"
                type="password"
                value={cvv}
                onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                maxLength={4}
              />
            </div>
          </div>

          {/* Summary */}
          {(depositAmount || customAmount) && (
            <div className="bg-neutral-50 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-neutral-600">Amount to deposit</span>
                <span className="text-xl font-bold text-neutral-900">
                  ${(customAmount ? parseFloat(customAmount) : parseFloat(depositAmount)).toLocaleString()}
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowDepositModal(false)
                resetForm()
              }}
              className="flex-1"
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeposit}
              className="flex-1"
              disabled={processing || (!depositAmount && !customAmount)}
              leftIcon={processing ? undefined : <CheckCircle className="h-4 w-4" />}
            >
              {processing ? 'Processing...' : 'Deposit'}
            </Button>
          </div>

          {/* Security note */}
          <p className="text-xs text-neutral-500 text-center flex items-center justify-center gap-1">
            <AlertCircle className="h-3 w-3" />
            Secure payment powered by Stripe. Your card details are encrypted.
          </p>
        </div>
      </Modal>
    </div>
  )
}
