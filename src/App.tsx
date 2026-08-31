import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Session, User } from '@supabase/supabase-js'
import { Sparkles } from 'lucide-react'
import {
  AuthScreen,
  type AuthCredentials,
  type AuthMode,
  type AuthResult,
} from './components/AuthScreen'
import { AccountMenu } from './components/AccountMenu'
import { BalanceStrip } from './components/BalanceStrip'
import { CategoryList } from './components/CategoryList'
import { ExtraIncomeCard } from './components/ExtraIncomeCard'
import { FolderTabs, type TabId } from './components/FolderTabs'
import { MonthNav } from './components/MonthNav'
import { SalaryField } from './components/SalaryField'
import { SavingsGoalCard } from './components/SavingsGoalCard'
import { SnapshotButton } from './components/SnapshotButton'
import { TaskList } from './components/TaskList'
import { useLedger } from './hooks/useLedger'
import { readAuthCallback } from './lib/authCallback'
import { supabase } from './lib/supabase'
import { availableToBudget, formatMonthLabel } from './types'

interface AuthUser {
  id: string
  email: string
  name?: string
}

function toAuthUser(user: User): AuthUser {
  const metaName =
    typeof user.user_metadata?.name === 'string'
      ? user.user_metadata.name.trim()
      : undefined
  return {
    id: user.id,
    email: user.email ?? '',
    name: metaName || undefined,
  }
}

function sessionUser(session: Session | null): AuthUser | null {
  return session?.user ? toAuthUser(session.user) : null
}

function recoveryRedirectUrl() {
  const configured = String(import.meta.env.VITE_APP_URL ?? '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\/$/, '')
  const origin = configured || window.location.origin
  return `${origin}/`
}

function clearAuthHash() {
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
  }
}

export default function App() {
  const initialCallback = readAuthCallback()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [authReady, setAuthReady] = useState(!initialCallback.pending)
  const [authPending, setAuthPending] = useState(initialCallback.pending)
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState<string | null>(initialCallback.error)
  const [recoveryMode, setRecoveryMode] = useState(initialCallback.recovery)
  const [tab, setTab] = useState<TabId>('allocations')
  const [snapshotOpen, setSnapshotOpen] = useState(false)
  const reduce = useReducedMotion()

  const {
    monthKey,
    setMonthKey,
    month,
    updateMonth,
    monthIndex,
    loading,
    error,
    saving,
  } = useLedger(!!user && !recoveryMode)

  useEffect(() => {
    let active = true
    const startedPending = initialCallback.pending

    const timeout = window.setTimeout(() => {
      if (!active) return
      setAuthReady(true)
      setAuthPending(false)
      setAuthError((prev) =>
        prev ??
        (startedPending
          ? 'This reset link expired or could not be verified. Request a new one.'
          : null),
      )
    }, 8000)

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true)
      }
      setUser(sessionUser(session))
      setAuthReady(true)
      setAuthPending(false)
    })

    return () => {
      active = false
      window.clearTimeout(timeout)
      subscription.unsubscribe()
    }
  }, [])

  async function handleAuth(mode: AuthMode, creds: AuthCredentials): Promise<AuthResult> {
    setAuthBusy(true)
    setAuthError(null)
    try {
      const email = creds.email.trim().toLowerCase()

      if (mode === 'forgot') {
        if (!email) {
          setAuthError('Enter the email for your account.')
          return 'error'
        }
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: recoveryRedirectUrl(),
        })
        if (resetError) {
          setAuthError(resetError.message)
          return 'error'
        }
        return 'reset-sent'
      }

      if (mode === 'reset') {
        if (creds.password.length < 6) {
          setAuthError('Password must be at least 6 characters.')
          return 'error'
        }
        const { data: sessionData } = await supabase.auth.getSession()
        if (!sessionData.session) {
          setAuthError('Reset link expired. Request a new one from Forgot password.')
          return 'error'
        }
        const { error: updateError } = await supabase.auth.updateUser({
          password: creds.password,
        })
        if (updateError) {
          setAuthError(updateError.message)
          return 'error'
        }
        clearAuthHash()
        setRecoveryMode(false)
        const { data } = await supabase.auth.getUser()
        if (data.user) setUser(toAuthUser(data.user))
        return 'password-updated'
      }

      if (!email || !creds.password) {
        setAuthError('Email and password are required.')
        return 'error'
      }
      if (creds.password.length < 6) {
        setAuthError('Password must be at least 6 characters.')
        return 'error'
      }

      if (mode === 'signup') {
        if (!creds.name?.trim()) {
          setAuthError('Please enter your name.')
          return 'error'
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password: creds.password,
          options: {
            data: { name: creds.name.trim() },
          },
        })

        if (signUpError) {
          setAuthError(signUpError.message)
          return 'error'
        }

        // Email confirmation may be on — no session until they confirm / log in.
        if (!data.session) {
          return 'signed-up'
        }

        setUser(toAuthUser(data.user!))
        return 'session'
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: creds.password,
      })

      if (signInError) {
        setAuthError(signInError.message)
        return 'error'
      }

      if (!data.user) {
        setAuthError('Could not start a session.')
        return 'error'
      }

      setUser(toAuthUser(data.user))
      return 'session'
    } finally {
      setAuthBusy(false)
    }
  }

  async function signOut() {
    setAuthError(null)
    setRecoveryMode(false)
    await supabase.auth.signOut()
    setUser(null)
  }

  if (authPending && !authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-2 px-4 text-center text-sm text-ink-soft">
        <p>{recoveryMode ? 'Opening password reset…' : 'Verifying your link…'}</p>
        <p className="text-xs text-ink-faint">This may take a few seconds.</p>
      </div>
    )
  }

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-ink-soft">
        Loading…
      </div>
    )
  }

  if (recoveryMode) {
    return (
      <AuthScreen
        key="reset"
        initialMode="reset"
        onSubmit={handleAuth}
        busy={authBusy}
        error={authError}
      />
    )
  }

  if (!user) {
    return (
      <AuthScreen
        onSubmit={handleAuth}
        busy={authBusy}
        error={authError}
      />
    )
  }

  const done = month.tasks.filter((t) => t.done).length
  const total = month.tasks.length
  const budgetCeiling = availableToBudget(month)
  const displayName = user.name || user.email.split('@')[0]

  return (
    <div className="min-h-screen px-3 py-4 pb-24 sm:px-6 sm:py-10 sm:pb-28">
      <motion.div
        className="mx-auto max-w-app"
        initial={reduce ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="flex flex-col gap-3 sm:gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 pill !py-1 !px-2.5 !text-[10px] sm:!text-xs bg-white/70 text-nude-700 border border-nude-200">
              <Sparkles size={11} />
              Monthly planner
            </div>
            <h1 className="mt-2 sm:mt-3 font-display text-2xl sm:text-5xl font-extrabold tracking-tight text-ink">
              Expenditure
              <span className="block text-nude-600">Ledger</span>
            </h1>
            <p className="mt-1.5 sm:mt-2 text-xs sm:text-base text-ink-soft max-w-md leading-snug">
              Plan {formatMonthLabel(monthKey)} — salary, savings, extras, budget, and tasks.
            </p>
          </div>

          <div className="w-full sm:w-auto sm:min-w-[18rem] space-y-1.5 sm:space-y-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="min-w-0 flex-1">
                <MonthNav
                  monthKey={monthKey}
                  monthIndex={monthIndex}
                  onChange={setMonthKey}
                />
              </div>
              <SnapshotButton
                month={month}
                monthKey={monthKey}
                open={snapshotOpen}
                onOpen={() => setSnapshotOpen(true)}
                onClose={() => setSnapshotOpen(false)}
              />
            </div>
            <p
              className="text-right font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-ink-faint"
              aria-live="polite"
            >
              {saving ? 'Saving…' : error ? 'Sync issue' : 'Autosaved'}
            </p>
          </div>
        </header>

        {error && (
          <p className="mt-3 sm:mt-4 rounded-soft bg-danger-soft px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-danger" role="alert">
            {error.includes('Could not find the table') || error.includes('schema cache')
              ? 'Database not ready — run supabase/schema.sql in the Supabase SQL Editor.'
              : error}
          </p>
        )}

        {loading ? (
          <div className="mt-6 sm:mt-10 glass-card py-14 sm:py-20 text-center text-sm text-ink-soft">
            Loading your month…
          </div>
        ) : (
          <>
            <div className="mt-4 sm:mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 sm:items-start xl:grid-cols-4 xl:items-stretch">
              <SalaryField
                salary={month.salary}
                onChange={(salary) => updateMonth((m) => ({ ...m, salary }))}
              />
              <SavingsGoalCard
                month={month}
                onChange={(savingsGoal) =>
                  updateMonth((m) => ({ ...m, savingsGoal }))
                }
              />
              <BalanceStrip month={month} />
              <ExtraIncomeCard
                items={month.extraIncomes}
                onChange={(extraIncomes) =>
                  updateMonth((m) => ({ ...m, extraIncomes }))
                }
              />
            </div>

            <div className="mt-5 sm:mt-8 sticky top-2 sm:top-3 z-20 will-change-transform">
              <FolderTabs
                active={tab}
                onChange={setTab}
                taskProgress={{ done, total }}
                allocationCount={month.categories.length}
              />
            </div>

            <div className="mt-3 sm:mt-4 pb-6 sm:pb-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  {tab === 'allocations' ? (
                    <CategoryList
                      categories={month.categories}
                      salary={month.salary}
                      budgetCeiling={budgetCeiling}
                      onChange={(categories) =>
                        updateMonth((m) => ({ ...m, categories }))
                      }
                    />
                  ) : (
                    <TaskList
                      tasks={month.tasks}
                      onChange={(tasks) => updateMonth((m) => ({ ...m, tasks }))}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        )}
      </motion.div>

      <div className="fixed bottom-4 left-3 z-40 sm:bottom-6 sm:left-6">
        <AccountMenu
          name={displayName}
          email={user.email}
          onSignOut={signOut}
        />
      </div>
    </div>
  )
}
