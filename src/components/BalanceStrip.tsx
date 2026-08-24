import { motion } from 'framer-motion'
import {
  availableToBudget,
  balanceRemainder,
  balanceState,
  formatKes,
  savingsAmount,
  totalAllocated,
  totalExtraIncome,
  type BalanceState,
  type MonthData,
} from '../types'

interface BalanceStripProps {
  month: MonthData
}

const copy: Record<BalanceState, { title: string; body: string }> = {
  idle: {
    title: 'Open balance',
    body: 'Room left after savings.',
  },
  ok: {
    title: 'Fully allocated',
    body: 'Savings aside — rest planned.',
  },
  warn: {
    title: 'Almost full',
    body: 'Slim margin left.',
  },
  over: {
    title: 'Over budget',
    body: 'Trim a line or raise salary.',
  },
}

const tone: Record<BalanceState, string> = {
  idle: 'linear-gradient(135deg, #A687AA 0%, #7D5F82 48%, #5C4560 100%)',
  ok: 'linear-gradient(135deg, #4F9A78 0%, #3D7A65 48%, #2A5A4A 100%)',
  warn: 'linear-gradient(135deg, #D4A04A 0%, #C48A2E 48%, #8F6220 100%)',
  over: 'linear-gradient(135deg, #D66B7C 0%, #C45A6A 48%, #8E3A48 100%)',
}

export function BalanceStrip({ month }: BalanceStripProps) {
  const allocated = totalAllocated(month)
  const saved = savingsAmount(month)
  const available = availableToBudget(month)
  const rem = balanceRemainder(month)
  const extras = totalExtraIncome(month)
  const state = balanceState(month)
  const pct =
    available > 0
      ? Math.min(100, Math.round((allocated / available) * 100))
      : allocated > 0
        ? 100
        : 0

  const metrics = [
    { label: 'Salary', value: formatKes(month.salary) },
    { label: 'Savings', value: formatKes(saved) },
    { label: 'Budget', value: formatKes(available) },
    { label: 'Spent', value: formatKes(allocated) },
    { label: 'Extras', value: formatKes(extras) },
    { label: 'Used', value: `${pct}%` },
  ]

  return (
    <motion.section
      aria-live="polite"
      aria-label="Running balance"
      className="hero-card relative overflow-hidden p-3.5 sm:p-6 text-white sm:h-full flex flex-col"
      style={{
        backgroundImage: tone[state],
        boxShadow:
          '0 18px 40px -18px rgba(74, 50, 82, 0.36), 0 6px 14px -8px rgba(74, 50, 82, 0.16)',
      }}
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-10 size-28 sm:size-36 rounded-full
          bg-white/20 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-12 left-6 size-20 sm:size-28 rounded-full
          bg-black/15 blur-2xl"
        aria-hidden
      />

      <p className="relative text-[10px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-white/85">
        Balance
      </p>
      <h2 className="relative mt-1 sm:mt-2 font-display text-base sm:text-3xl font-bold tracking-tight leading-tight">
        {copy[state].title}
      </h2>
      <p className="relative mt-0.5 sm:mt-1 text-[11px] sm:text-sm text-white/90 leading-snug">
        {copy[state].body}
      </p>

      <p className="relative mt-3 sm:mt-5 font-mono text-xl sm:text-3xl font-semibold tabular-nums tracking-tight">
        {formatKes(Math.abs(rem))}
        <span className="ml-1.5 sm:ml-2 text-[10px] sm:text-sm font-medium text-white/85">
          {rem < 0 ? 'over' : 'left'}
        </span>
      </p>

      <div
        className="relative mt-3 sm:mt-5 grid grid-cols-3 sm:grid-cols-2 gap-1 sm:gap-1.5 p-1.5 sm:p-2 sm:flex-1 content-start"
        style={{
          borderRadius: '1.35rem 1.6rem 1.45rem 1.7rem',
          background: 'rgba(255,255,255,0.14)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.18)',
        }}
      >
        {metrics.map((m) => (
          <div key={m.label} className="px-1.5 py-1.5 sm:px-2.5 sm:py-2" style={{ borderRadius: '0.75rem' }}>
            <p className="text-[8px] sm:text-[10px] uppercase tracking-wider text-white/75">{m.label}</p>
            <p className="mt-0.5 font-mono text-[11px] sm:text-sm font-semibold tabular-nums leading-tight truncate">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <div
        className="relative mt-3 sm:mt-4 h-1.5 sm:h-2.5 overflow-hidden bg-black/20"
        style={{ borderRadius: '999px' }}
      >
        <motion.div
          className="h-full bg-white"
          style={{ borderRadius: '999px' }}
          initial={false}
          animate={{ width: `${state === 'over' ? 100 : pct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
    </motion.section>
  )
}
