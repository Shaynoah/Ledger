import { motion } from 'framer-motion'
import { PiggyBank } from 'lucide-react'
import {
  availableToBudget,
  formatKes,
  savingsAmount,
  type CategoryType,
  type MonthData,
  type SavingsGoal,
} from '../types'

interface SavingsGoalCardProps {
  month: MonthData
  onChange: (goal: SavingsGoal) => void
}

export function SavingsGoalCard({ month, onChange }: SavingsGoalCardProps) {
  const goal = month.savingsGoal
  const reserved = savingsAmount(month)
  const available = availableToBudget(month)
  const salary = month.salary

  function setType(type: CategoryType) {
    onChange({ ...goal, type })
  }

  function setValue(raw: number) {
    let value = Math.max(0, raw)
    if (goal.type === 'percent') {
      value = Math.min(100, value)
    } else if (salary > 0) {
      value = Math.min(salary, value)
    }
    onChange({ ...goal, value })
  }

  return (
    <motion.div
      className="glass-card p-3 sm:p-6 h-full flex flex-col"
      style={{ borderRadius: '1.35rem' }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
    >
      <div className="flex items-center gap-1.5 sm:gap-2 text-nude-600">
        <span className="flex size-7 sm:size-9 items-center justify-center rounded-full bg-nude-100">
          <PiggyBank size={14} className="sm:hidden" />
          <PiggyBank size={16} className="hidden sm:block" />
        </span>
        <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em]">
          Savings
        </p>
      </div>

      <p className="mt-2.5 sm:mt-4 font-display text-xl sm:text-4xl font-bold tracking-tight text-ink tabular-nums">
        {formatKes(reserved)}
      </p>
      <p className="mt-1 text-[11px] sm:text-sm text-ink-soft leading-snug">
        {salary > 0
          ? `${formatKes(available)} left to budget`
          : 'Set salary, then ring-fence a goal.'}
      </p>

      <div
        className="mt-3 sm:mt-4 flex items-center gap-1 p-0.5 sm:p-1 bg-nude-100/80"
        style={{ borderRadius: '999px' }}
      >
        {(['fixed', 'percent'] as CategoryType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`flex-1 px-1.5 sm:px-2 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-semibold transition-colors
              ${goal.type === t ? 'bg-nude-700 text-white shadow-sm' : 'text-ink-soft hover:text-ink'}`}
            style={{ borderRadius: '999px' }}
          >
            {t === 'fixed' ? 'Fixed' : '%'}
          </button>
        ))}
      </div>

      <div className="relative mt-2 sm:mt-3">
        <input
          type="number"
          min={0}
          max={goal.type === 'percent' ? 100 : salary || undefined}
          step={goal.type === 'percent' ? 1 : 500}
          inputMode="numeric"
          disabled={salary <= 0}
          className="field !py-2 sm:!py-2.5 pr-10 sm:pr-12 font-mono text-base sm:text-sm disabled:opacity-50"
          value={goal.value || ''}
          placeholder="0"
          aria-label={goal.type === 'percent' ? 'Percent of salary to save' : 'Savings amount'}
          onChange={(e) => setValue(Number(e.target.value) || 0)}
        />
        <span
          className="pointer-events-none absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2
            font-mono text-[10px] font-semibold text-ink-faint"
        >
          {goal.type === 'percent' ? '%' : 'KES'}
        </span>
      </div>
    </motion.div>
  )
}
