import { motion, useReducedMotion } from 'framer-motion'
import { Coins, Plus, Trash2 } from 'lucide-react'
import {
  formatKes,
  totalExtraIncome,
  uid,
  type ExtraIncome,
} from '../types'

interface ExtraIncomeCardProps {
  items: ExtraIncome[]
  onChange: (items: ExtraIncome[]) => void
}

export function ExtraIncomeCard({ items, onChange }: ExtraIncomeCardProps) {
  const reduce = useReducedMotion()
  const total = totalExtraIncome({
    salary: 0,
    savingsGoal: { type: 'fixed', value: 0 },
    extraIncomes: items,
    categories: [],
    tasks: [],
  })

  function add() {
    onChange([...items, { id: uid(), label: '', amount: 0 }])
  }

  function update(id: string, patch: Partial<ExtraIncome>) {
    onChange(items.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }

  function remove(id: string) {
    onChange(items.filter((e) => e.id !== id))
  }

  return (
    <motion.div
      className="glass-card p-3 sm:p-6 h-full flex flex-col"
      style={{ borderRadius: '1.35rem' }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 text-nude-600 min-w-0">
          <span className="flex size-7 sm:size-9 shrink-0 items-center justify-center rounded-full bg-nude-100">
            <Coins size={14} className="sm:hidden" />
            <Coins size={16} className="hidden sm:block" />
          </span>
          <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] truncate">
            Extra income
          </p>
        </div>
        <button type="button" onClick={add} className="btn-soft !py-1 !px-2 sm:!py-1.5 sm:!px-3 text-[10px] sm:text-xs shrink-0">
          <Plus size={12} />
          Add
        </button>
      </div>

      <p className="mt-2.5 sm:mt-4 font-display text-xl sm:text-4xl font-bold tracking-tight text-ink tabular-nums">
        {formatKes(total)}
      </p>
      <p className="mt-1 text-[11px] sm:text-sm text-ink-soft leading-snug">
        Separate from salary — never used by budget lines.
      </p>

      <div className="mt-3 sm:mt-4 min-h-[3.5rem] max-h-[8.5rem] sm:max-h-[11.5rem] overflow-y-auto overscroll-contain space-y-1.5 sm:space-y-2 pr-0.5">
        {items.length === 0 ? (
          <button
            type="button"
            onClick={add}
            className="w-full rounded-soft border border-dashed border-nude-300 bg-nude-50/60
              px-2.5 py-3 sm:px-3 sm:py-4 text-left text-[11px] sm:text-sm text-nude-700 hover:bg-nude-100/70 transition-colors"
          >
            Add freelance, bonus, or side pay.
          </button>
        ) : (
          items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.16) }}
              className="flex items-center gap-1 sm:gap-2 rounded-soft border border-nude-200/80 bg-white/80 p-1.5 sm:p-2"
            >
              <input
                className="field-ghost min-w-0 flex-1 text-xs sm:text-sm font-medium px-0.5 sm:px-1"
                value={item.label}
                placeholder="Source"
                aria-label="Income source"
                onChange={(e) => update(item.id, { label: e.target.value })}
              />
              <input
                type="number"
                min={0}
                step={100}
                inputMode="numeric"
                className="field !py-1.5 !px-1.5 w-[4.5rem] sm:w-[7.5rem] font-mono text-base sm:text-sm text-right"
                value={item.amount || ''}
                placeholder="0"
                aria-label="Extra amount"
                onChange={(e) =>
                  update(item.id, { amount: Math.max(0, Number(e.target.value) || 0) })
                }
              />
              <button
                type="button"
                className="icon-btn !size-7 sm:!size-9 hover:!text-danger hover:!bg-danger-soft shrink-0"
                aria-label="Remove extra income"
                onClick={() => remove(item.id)}
              >
                <Trash2 size={13} />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  )
}
