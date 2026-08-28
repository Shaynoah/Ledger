import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Eye, EyeOff, Lock, Mail, Sparkles, UserRound } from 'lucide-react'

export type AuthMode = 'login' | 'signup'

export interface AuthCredentials {
  name?: string
  email: string
  password: string
}

/** What the parent should do after an auth attempt. */
export type AuthResult = 'session' | 'signed-up' | 'error'

interface AuthScreenProps {
  onSubmit: (
    mode: AuthMode,
    creds: AuthCredentials,
  ) => AuthResult | Promise<AuthResult>
  busy?: boolean
  error?: string | null
}

export function AuthScreen({ onSubmit, busy = false, error = null }: AuthScreenProps) {
  const reduce = useReducedMotion()
  const [mode, setMode] = useState<AuthMode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  function switchMode(next: AuthMode) {
    setMode(next)
    setPassword('')
    setSuccess(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    setSuccess(null)
    const result = await onSubmit(mode, {
      name: mode === 'signup' ? name.trim() : undefined,
      email: email.trim(),
      password,
    })
    if (result === 'signed-up') {
      setMode('login')
      setPassword('')
      setName('')
      setSuccess('Account created. Confirm email if asked, then log in.')
    }
  }

  return (
    <div className="min-h-screen px-3 py-8 sm:px-6 sm:py-14 flex items-center justify-center">
      <motion.div
        className="w-full max-w-md"
        initial={reduce ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 pill !py-1 !px-2.5 !text-[10px] sm:!text-xs bg-white/70 text-nude-700 border border-nude-200">
            <Sparkles size={11} />
            Monthly planner
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Expenditure
            <span className="block text-nude-600">Ledger</span>
          </h1>
        </div>

        <div className="glass-card hero-card p-4 sm:p-6">
          <div
            className="flex items-center gap-1 p-1 bg-nude-100/80"
            style={{ borderRadius: '999px' }}
            role="tablist"
            aria-label="Auth mode"
          >
            {([
              { id: 'login' as const, label: 'Log in' },
              { id: 'signup' as const, label: 'Sign up' },
            ]).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => switchMode(tab.id)}
                className={`flex-1 px-3 py-2 text-sm font-semibold transition-colors
                  ${mode === tab.id ? 'bg-nude-700 text-white shadow-sm' : 'text-ink-soft hover:text-ink'}`}
                style={{ borderRadius: '999px' }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              role="tabpanel"
              onSubmit={(e) => void handleSubmit(e)}
              className="mt-5 sm:mt-6 space-y-3.5 sm:space-y-4"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1 block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-faint"
                  >
                    Name:
                  </label>
                  <div className="relative">
                    <UserRound
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
                    />
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="field !pl-10"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1 block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-faint"
                >
                  Email:
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="field !pl-10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1 block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-faint"
                >
                  Password:
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="field !pl-10 !pr-11"
                  />
                  <button
                    type="button"
                    className="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {success && (
                <p
                  className="rounded-soft bg-ok-soft px-3 py-2.5 text-xs sm:text-sm text-ok"
                  role="status"
                >
                  {success}
                </p>
              )}

              {error && (
                <p className="rounded-soft bg-danger-soft px-3 py-2.5 text-xs sm:text-sm text-danger" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="btn-primary w-full !py-3" disabled={busy}>
                {busy
                  ? mode === 'login'
                    ? 'Signing in…'
                    : 'Creating account…'
                  : mode === 'login'
                    ? 'Log in'
                    : 'Create account'}
              </button>

              <p className="text-center text-xs sm:text-sm text-ink-soft">
                {mode === 'login' ? (
                  <>
                    New here?{' '}
                    <button
                      type="button"
                      className="font-semibold text-nude-700 hover:text-nude-800"
                      onClick={() => switchMode('signup')}
                    >
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      className="font-semibold text-nude-700 hover:text-nude-800"
                      onClick={() => switchMode('login')}
                    >
                      Log in
                    </button>
                  </>
                )}
              </p>
            </motion.form>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
