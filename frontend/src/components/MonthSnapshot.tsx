import { motion, useReducedMotion } from 'framer-motion'
import {
  CheckCircle2,
  Coins,
  PieChart,
  PiggyBank,
  Sparkles,
  Trophy,
} from 'lucide-react'
import {
  buildMonthSnapshot,
  formatKes,
  type MonthData,
} from '../types'

interface MonthSnapshotProps {
  month: MonthData
  monthKey: string
}

const stateAccent: Record<string, string> = {
  idle: 'linear-gradient(135deg, #9A7B9E 0%, #644A68 100%)',
  ok: 'linear-gradient(135deg, #3D7A65 0%, #2A5A4A 100%)',
  warn: 'linear-gradient(135deg, #C48A2E 0%, #8F6220 100%)',
  over: 'linear-gradient(135deg, #C45A6A 0%, #8E3A48 100%)',
}

export function MonthSnapshot({ month, monthKey }: MonthSnapshotProps) {
  const reduce = useReducedMotion()
  const snap = buildMonthSnapshot(month, monthKey)

  const tiles = [
    {
      key: 'savings',
      label: 'Savings',
      value: formatKes(snap.savings),
      hint:
        snap.salary > 0
          ? `${formatKes(snap.available)} left to budget`
          : 'No salary set',
      icon: PiggyBank,
      tone: '#F6EEF8',
      ink: '#7D5F82',
    },
    {
      key: 'used',
      label: 'Budget used',
      value: `${Math.min(snap.usedPct, 999)}%`,
      hint:
        snap.available > 0
          ? `${formatKes(snap.allocated)} of ${formatKes(snap.available)}`
          : snap.allocated > 0
            ? 'Over available budget'
            : 'Nothing allocated yet',
      icon: PieChart,
      tone: '#F8F1EA',
      ink: '#A66B3D',
    },
    {
      key: 'top',
      label: 'Top category',
      value: snap.topCategory?.name ?? '—',
      hint: snap.topCategory
        ? `${formatKes(snap.topCategory.amount)} · ${snap.topCategory.sharePct}%`
        : 'No allocations yet',
      icon: Trophy,
      tone: '#EEF6F1',
      ink: '#3A7A5C',
    },
    {
      key: 'tasks',
      label: 'Tasks done',
      value: `${snap.tasksDone}/${snap.tasksTotal}`,
      hint:
        snap.tasksTotal > 0
          ? `${snap.tasksPct}% complete`
          : 'No tasks logged',
      icon: CheckCircle2,
      tone: '#EEF5F8',
      ink: '#3F6F82',
    },
    {
      key: 'extras',
      label: 'Extras',
      value: formatKes(snap.extrasEarned),
      hint:
        snap.extrasCount > 0
          ? `${snap.extrasCount} source${snap.extrasCount === 1 ? '' : 's'} · aside`
          : 'No side income',
      icon: Coins,
      tone: '#F3F0F8',
      ink: '#5E4F96',
    },
  ]

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden bg-white sm:border-0"
      aria-label={`Monthly review for ${snap.label}`}
    >
      <div
        className="relative px-4 py-5 sm:px-7 sm:py-7 text-white"
        style={{ backgroundImage: stateAccent[snap.state] }}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-12 size-32 sm:size-40 rounded-full bg-white/10 blur-2xl"
          aria-hidden
        />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 pr-2">
            <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-white/80">
              <Sparkles size={12} />
              Monthly review
            </p>
            <h2 className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
              {snap.label}
            </h2>
            <p className="mt-1.5 sm:mt-2 max-w-lg text-xs sm:text-sm text-white/90 leading-snug">
              {snap.blurb}
            </p>
          </div>
          <div
            className="w-full sm:w-auto rounded-[1rem] sm:rounded-soft bg-white/15 px-3.5 py-2.5 sm:px-4 sm:py-3
              backdrop-blur-sm border border-white/20"
          >
            <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-white/75">
              Verdict
            </p>
            <p className="mt-0.5 font-display text-base sm:text-xl font-bold leading-tight">
              {snap.headline}
            </p>
            <p className="mt-1 font-mono text-xs sm:text-sm tabular-nums text-white/90">
              {snap.remainder < 0 ? 'Over by ' : 'Left '}
              {formatKes(Math.abs(snap.remainder))}
            </p>
          </div>
        </div>

        <div className="relative mt-4 sm:mt-6 h-2 sm:h-2.5 overflow-hidden rounded-pill bg-black/20">
          <motion.div
            className="h-full rounded-pill bg-white"
            initial={false}
            animate={{
              width: `${snap.state === 'over' ? 100 : Math.min(100, snap.usedPct)}%`,
            }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
        <p className="relative mt-1.5 sm:mt-2 font-mono text-[10px] sm:text-[11px] text-white/75">
          Spendable fill · {snap.categoryCount} line
          {snap.categoryCount === 1 ? '' : 's'}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-2 sm:gap-3 p-3 sm:p-5">
        {tiles.map((tile, i) => {
          const Icon = tile.icon
          return (
            <motion.article
              key={tile.key}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.16) }}
              className={`rounded-[1rem] sm:rounded-soft border border-nude-100 p-3 sm:p-4
                ${tile.key === 'extras' ? 'col-span-2 sm:col-span-1 xl:col-span-1' : ''}`}
              style={{ backgroundColor: tile.tone }}
            >
              <div className="flex items-center gap-1.5 sm:gap-2" style={{ color: tile.ink }}>
                <span
                  className="flex size-7 sm:size-8 items-center justify-center rounded-full bg-white/80 shrink-0"
                  style={{ color: tile.ink }}
                >
                  <Icon size={13} />
                </span>
                <p className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] leading-tight">
                  {tile.label}
                </p>
              </div>
              <p className="mt-2 sm:mt-3 font-display text-lg sm:text-2xl font-bold tracking-tight text-ink truncate">
                {tile.value}
              </p>
              <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-ink-soft leading-snug">
                {tile.hint}
              </p>
            </motion.article>
          )
        })}
      </div>
    </motion.section>
  )
}
