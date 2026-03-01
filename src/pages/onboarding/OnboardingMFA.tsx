import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import { Shield, Copy, Download, Check, AlertCircle } from 'lucide-react'
import { toast } from '@/stores/uiStore'

// Demo QR code (base64 SVG)
const DEMO_QR_CODE = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0id2hpdGUiLz48cmVjdCB4PSIyMCIgeT0iMjAiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgZmlsbD0iYmxhY2siLz48cmVjdCB4PSI3MCIgeT0iMjAiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0iYmxhY2siLz48cmVjdCB4PSIxNDAiIHk9IjIwIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIGZpbGw9ImJsYWNrIi8+PHJlY3QgeD0iMjAiIHk9IjcwIiB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIGZpbGw9ImJsYWNrIi8+PHJlY3QgeD0iOTAiIHk9IjcwIiB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIGZpbGw9ImJsYWNrIi8+PHJlY3QgeD0iMTQwIiB5PSI3MCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjIwIiBmaWxsPSJibGFjayIvPjxyZWN0IHg9IjIwIiB5PSI5MCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjIwIiBmaWxsPSJibGFjayIvPjxyZWN0IHg9IjYwIiB5PSI5MCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjIwIiBmaWxsPSJibGFjayIvPjxyZWN0IHg9IjEwMCIgeT0iOTAiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0iYmxhY2siLz48cmVjdCB4PSIxNjAiIHk9IjkwIiB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIGZpbGw9ImJsYWNrIi8+PHJlY3QgeD0iMjAiIHk9IjE0MCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSJibGFjayIvPjxyZWN0IHg9IjkwIiB5PSIxNDAiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0iYmxhY2siLz48cmVjdCB4PSIxNDAiIHk9IjE0MCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSJibGFjayIvPjwvc3ZnPg==`

// Demo secret key
const DEMO_SECRET = 'JBSWY3DPEHPK3PXP'

// Demo recovery codes
const DEMO_RECOVERY_CODES = [
  'ABCD-1234-EFGH',
  'IJKL-5678-MNOP',
  'QRST-9012-UVWX',
  'YZAB-3456-CDEF',
  'GHIJ-7890-KLMN',
  'OPQR-1234-STUV',
  'WXYZ-5678-ABCD',
  'EFGH-9012-IJKL',
]

type Step = 'setup' | 'verify' | 'recovery'

export function OnboardingMFAPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('setup')
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState('')
  const [savedCodes, setSavedCodes] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Focus first input on mount
  useEffect(() => {
    if (step === 'verify') {
      inputRefs.current[0]?.focus()
    }
  }, [step])

  const handleCodeChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return

    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)
    setError('')

    // Auto-advance to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    // Auto-verify when all 6 digits entered
    if (value && index === 5 && newCode.every((c) => c)) {
      verifyCode(newCode.join(''))
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    // Backspace — move to previous input
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pastedData.length === 6) {
      const newCode = pastedData.split('')
      setCode(newCode)
      verifyCode(pastedData)
    }
  }

  const verifyCode = async (codeString: string) => {
    setIsVerifying(true)
    setError('')

    // Simulate verification
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // For demo: accept any 6-digit code
    if (codeString.length === 6) {
      setStep('recovery')
    } else {
      setError('Invalid code. Check the time on your device and try again.')
      setCode(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    }

    setIsVerifying(false)
  }

  const copySecret = () => {
    navigator.clipboard.writeText(DEMO_SECRET)
    toast.success('Copied')
  }

  const copyRecoveryCodes = () => {
    navigator.clipboard.writeText(DEMO_RECOVERY_CODES.join('\n'))
    toast.success('Codes copied')
  }

  const downloadRecoveryCodes = () => {
    const content = `Veltora Portal - Recovery Codes\n${'='.repeat(40)}\n\n${DEMO_RECOVERY_CODES.join('\n')}\n\nStore these codes in a safe place.\nEach code can only be used once.`
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'veltora-recovery-codes.txt'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('File downloaded')
  }

  const handleContinue = () => {
    // Navigate to setup checklist (for manager)
    navigate('/onboarding/setup-checklist')
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-2 w-2 rounded-full bg-brand-500" />
          <div className="h-2 w-2 rounded-full bg-brand-500" />
          <div className="h-2 w-2 rounded-full bg-neutral-300" />
          <span className="ml-2 text-sm text-neutral-500">Step 2 of 3</span>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-neutral-200 p-8">
          {/* Icon */}
          <div className="h-14 w-14 bg-brand-100 rounded-xl flex items-center justify-center mx-auto mb-6">
            <Shield className="h-7 w-7 text-brand-600" />
          </div>

          {step === 'setup' && (
            <>
              {/* Header */}
              <h1 className="text-2xl font-bold text-neutral-900 text-center mb-2">
                Protect your account
              </h1>
              <p className="text-neutral-500 text-center mb-8">
                Two-factor authentication is required for manager accounts. This protects client data.
              </p>

              {/* Instructions */}
              <div className="space-y-6">
                {/* Step 1: Apps */}
                <div>
                  <p className="text-sm font-medium text-neutral-700 mb-2">
                    1. Download an authenticator app
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['Google Authenticator', 'Authy', '1Password', 'Bitwarden'].map((app) => (
                      <span
                        key={app}
                        className="px-3 py-1.5 bg-neutral-100 rounded-full text-sm text-neutral-600"
                      >
                        {app}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Step 2: QR code */}
                <div>
                  <p className="text-sm font-medium text-neutral-700 mb-3">
                    2. Scan this QR code
                  </p>
                  <div className="flex justify-center">
                    <div className="p-4 bg-white border-2 border-neutral-200 rounded-xl">
                      <img
                        src={DEMO_QR_CODE}
                        alt="QR Code"
                        className="w-48 h-48"
                      />
                    </div>
                  </div>

                  {/* Manual entry */}
                  <div className="mt-4">
                    <p className="text-sm text-neutral-500 text-center mb-2">
                      Can't scan? Enter the code manually:
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <code className="px-3 py-2 bg-neutral-100 rounded-lg font-mono text-sm tracking-wider">
                        {DEMO_SECRET}
                      </code>
                      <button
                        onClick={copySecret}
                        className="p-2 text-neutral-400 hover:text-neutral-600 transition-colors"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Continue button */}
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => setStep('verify')}
                >
                  I've added the code, continue
                </Button>
              </div>
            </>
          )}

          {step === 'verify' && (
            <>
              {/* Header */}
              <h1 className="text-2xl font-bold text-neutral-900 text-center mb-2">
                Enter code from app
              </h1>
              <p className="text-neutral-500 text-center mb-8">
                Enter the 6-digit code from your authenticator
              </p>

              {/* Code inputs */}
              <div className="flex justify-center gap-2 mb-6" onPaste={handlePaste}>
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => { inputRefs.current[index] = el }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleCodeChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={isVerifying}
                    className={cn(
                      'w-12 h-14 text-center text-2xl font-bold rounded-lg border-2 transition-all',
                      'focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20',
                      error
                        ? 'border-danger-300 bg-danger-50'
                        : digit
                          ? 'border-brand-300 bg-brand-50'
                          : 'border-neutral-200'
                    )}
                  />
                ))}
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 text-danger-600 text-sm mb-4 justify-center">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              {/* Status */}
              {isVerifying && (
                <p className="text-sm text-neutral-500 text-center mb-4">
                  Verifying code...
                </p>
              )}

              {/* Back button */}
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setStep('setup')
                  setCode(['', '', '', '', '', ''])
                  setError('')
                }}
              >
                Back to QR code
              </Button>
            </>
          )}

          {step === 'recovery' && (
            <>
              {/* Success */}
              <div className="flex items-center justify-center mb-4">
                <div className="h-12 w-12 bg-success-100 rounded-full flex items-center justify-center">
                  <Check className="h-6 w-6 text-success-600" />
                </div>
              </div>

              <h1 className="text-2xl font-bold text-neutral-900 text-center mb-2">
                Two-factor authentication enabled
              </h1>
              <p className="text-neutral-500 text-center mb-6">
                Save these recovery codes. If you lose access to your device, you'll need them to sign in.
              </p>

              {/* Recovery codes */}
              <div className="bg-neutral-50 rounded-lg p-4 mb-4">
                <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                  {DEMO_RECOVERY_CODES.map((recoveryCode, index) => (
                    <div
                      key={index}
                      className="px-3 py-2 bg-white rounded border border-neutral-200 text-center"
                    >
                      {recoveryCode}
                    </div>
                  ))}
                </div>
              </div>

              {/* Code actions */}
              <div className="flex gap-2 mb-6">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  leftIcon={<Download className="h-4 w-4" />}
                  onClick={downloadRecoveryCodes}
                >
                  Download .txt
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  leftIcon={<Copy className="h-4 w-4" />}
                  onClick={copyRecoveryCodes}
                >
                  Copy
                </Button>
              </div>

              {/* Confirmation */}
              <label className="flex items-start gap-3 mb-6 cursor-pointer">
                <input
                  type="checkbox"
                  checked={savedCodes}
                  onChange={(e) => setSavedCodes(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="text-sm text-neutral-600">
                  I have saved the recovery codes in a safe place
                </span>
              </label>

              {/* Continue button */}
              <Button
                className="w-full"
                size="lg"
                disabled={!savedCodes}
                onClick={handleContinue}
              >
                Continue
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
