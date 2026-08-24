import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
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
import { availableToBudget, formatMonthLabel } from './types'

export default function App() {
  const {
    monthKey,
    setMonthKey,
    month,
    updateMonth,
    monthIndex,
    loading,
    error,
    saving,
  } = useLedger()
  const [tab, setTab] = useState<TabId>('allocations')
  const [snapshotOpen, setSnapshotOpen] = useState(false)
  const reduce = useReducedMotion()

  const done = month.tasks.filter((t) => t.done).length
  const total = month.tasks.length
  const budgetCeiling = availableToBudget(month)

  return (
    <div className="min-h-screen px-3 py-4 sm:px-6 sm:py-10">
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
            {error.includes('Failed to fetch')
              ? 'Backend unreachable — start the Python API on :8000.'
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
    </div>
  )
}
