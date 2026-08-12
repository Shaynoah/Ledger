import { motion, useReducedMotion } from 'framer-motion'
import { Lock, Plus, Trash2 } from 'lucide-react'
import {
  categoryAmount,
  formatKes,
  isOverBudget,
  maxCategoryValue,
  uid,
  type Category,
  type CategoryType,
} from '../types'

interface CategoryListProps {
  categories: Category[]
  salary: number
  budgetCeiling: number
  onChange: (categories: Category[]) => void
}

/** Soft distinct tints that still sit with the nude-purple theme */
const CARD_TONES = [
  { bg: '#F6EEF8', border: '#D4B8DC', blob: '#E4C8EC', ring: '#9A7B9E', ringTrack: '#E6D4EC', pill: '#EFE0F4', active: '#7D5F82' },
  { bg: '#EEF5F8', border: '#B5D0DC', blob: '#D0E6EE', ring: '#5B8FA3', ringTrack: '#D5E8F0', pill: '#E3F0F5', active: '#3F6F82' },
  { bg: '#F8F1EA', border: '#E0C4A8', blob: '#F0DCC8', ring: '#C4895A', ringTrack: '#F0E0D0', pill: '#F5E8DC', active: '#A66B3D' },
  { bg: '#EEF6F1', border: '#B5D4C4', blob: '#D0E8DA', ring: '#4F9A78', ringTrack: '#D4EBE0', pill: '#E2F1E9', active: '#3A7A5C' },
  { bg: '#F8EEF1', border: '#E0B8C4', blob: '#F0D0DA', ring: '#C46B7E', ringTrack: '#F0D8E0', pill: '#F5E2E8', active: '#A34D62' },
  { bg: '#F3F0F8', border: '#C4B8E0', blob: '#DDD4F0', ring: '#7B6BB0', ringTrack: '#E2DCF0', pill: '#EBE6F5', active: '#5E4F96' },
  { bg: '#F7F4E8', border: '#D8D0A0', blob: '#EDE6C0', ring: '#A89A45', ringTrack: '#EDE8C8', pill: '#F2EEC8', active: '#857834' },
  { bg: '#EEF3F8', border: '#B0C4E0', blob: '#D0DCF0', ring: '#5A7EBE', ringTrack: '#D6E0F0', pill: '#E4EAF5', active: '#3F5F9A' },
] as const

function ShareRing({
  share,
  ring,
  track,
}: {
  share: number
  ring: string
  track: string
}) {
  const r = 18
  const c = 2 * Math.PI * r
  const offset = c - (Math.min(share, 100) / 100) * c

  return (
    <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden className="shrink-0">
      <circle cx="24" cy="24" r={r} fill="none" stroke={track} strokeWidth="5" />
      <motion.circle
        cx="24"
        cy="24"
        r={r}
        fill="none"
        stroke={ring}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={false}
        animate={{ strokeDashoffset: offset }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        transform="rotate(-90 24 24)"
      />
      <text
        x="24"
        y="25"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={ring}
        style={{ fontSize: 9, fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}
      >
        {Math.round(share)}%
      </text>
    </svg>
  )
}

export function CategoryList({
  categories,
  salary,
  budgetCeiling,
  onChange,
}: CategoryListProps) {
  const reduce = useReducedMotion()
  const locked = isOverBudget(salary, categories, budgetCeiling)
  const canPlan = budgetCeiling > 0 && !locked

  function addCategory() {
    if (!canPlan) return
    onChange([...categories, { id: uid(), name: '', type: 'fixed', value: 0 }])
  }

  function update(id: string, patch: Partial<Category>) {
    const current = categories.find((c) => c.id === id)
    if (!current) return

    // Always allow rename / remove-style edits; value & type are capped.
    if (patch.name !== undefined && Object.keys(patch).length === 1) {
      onChange(categories.map((c) => (c.id === id ? { ...c, ...patch } : c)))
      return
    }

    const nextType = patch.type ?? current.type
    const requested =
      patch.value !== undefined ? patch.value : current.value

    const capped = Math.min(
      Math.max(0, requested),
      maxCategoryValue(categories, salary, id, nextType, budgetCeiling),
    )

    // If already over budget, only allow decreases (or type change that reduces).
    if (locked) {
      const nextCat = { ...current, type: nextType, value: capped }
      const nextAmount = categoryAmount(nextCat, salary)
      const currentAmount = categoryAmount(current, salary)
      if (nextAmount > currentAmount) return
    }

    onChange(
      categories.map((c) =>
        c.id === id ? { ...c, ...patch, type: nextType, value: capped } : c,
      ),
    )
  }

  function remove(id: string) {
    onChange(categories.filter((c) => c.id !== id))
  }

  function setType(id: string, type: CategoryType) {
    if (locked) {
      const current = categories.find((c) => c.id === id)
      if (!current) return
      const trial = { ...current, type }
      if (categoryAmount(trial, salary) > categoryAmount(current, salary)) return
    }
    update(id, { type })
  }

  if (categories.length === 0) {
    return (
      <div className="glass-card px-4 py-10 sm:px-6 sm:py-14 text-center">
        <p className="font-display text-lg sm:text-xl font-semibold text-ink">No categories yet</p>
        <p className="mt-2 text-xs sm:text-sm text-ink-soft mx-auto max-w-sm leading-snug">
          {salary <= 0
            ? 'Set your salary first, then split what’s left after savings into budget lines.'
            : budgetCeiling <= 0
              ? 'All salary is ring-fenced for savings — lower the goal to free budget room.'
              : 'Split spendable salary into rent, food, transport — fixed or percent. Savings and extras stay separate.'}
        </p>
        <button
          type="button"
          onClick={addCategory}
          disabled={!canPlan}
          className="btn-primary mt-5 sm:mt-6 disabled:opacity-40 disabled:pointer-events-none"
        >
          <Plus size={16} />
          Add category
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-2.5 sm:space-y-3">
      {locked && (
        <div
          className="flex items-start gap-2.5 sm:gap-3 rounded-card border border-danger/25 bg-danger-soft px-3 py-2.5 sm:px-4 sm:py-3"
          role="status"
        >
          <span className="mt-0.5 flex size-7 sm:size-8 shrink-0 items-center justify-center rounded-full bg-white text-danger">
            <Lock size={14} />
          </span>
          <div>
            <p className="font-display text-xs sm:text-sm font-bold text-danger">Planning locked</p>
            <p className="mt-0.5 text-xs sm:text-sm text-danger/90 leading-snug">
              Allocations are over what’s left after savings. Lower a line, trim savings, or raise salary.
            </p>
          </div>
        </div>
      )}

      {salary <= 0 && (
        <div
          className="rounded-card border border-nude-200 bg-nude-50 px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-nude-700"
          role="status"
        >
          Set a salary to start planning allocations. Extra income is tracked separately.
        </div>
      )}

      {salary > 0 && budgetCeiling <= 0 && !locked && (
        <div
          className="rounded-card border border-nude-200 bg-nude-50 px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-nude-700"
          role="status"
        >
          Savings takes the full salary this month — nothing left to allocate until you lower the goal.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3">
        {categories.map((cat, i) => {
          const kes = categoryAmount(cat, salary)
          const share =
            budgetCeiling > 0 ? Math.min(100, (kes / budgetCeiling) * 100) : 0
          const maxVal = maxCategoryValue(
            categories,
            salary,
            cat.id,
            cat.type,
            budgetCeiling,
          )
          const tone = CARD_TONES[i % CARD_TONES.length]

          return (
            <motion.article
              key={cat.id}
              layout
              initial={reduce ? false : { opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                delay: Math.min(i * 0.04, 0.2),
                type: 'spring',
                stiffness: 320,
                damping: 26,
              }}
              whileHover={reduce ? undefined : { y: -4, scale: 1.01 }}
              className="group relative overflow-hidden border p-3 sm:p-4 shadow-card"
              style={{
                backgroundColor: tone.bg,
                borderColor: locked ? 'rgba(176, 74, 90, 0.35)' : tone.border,
                borderRadius: '1.35rem',
              }}
            >
              <div
                className="pointer-events-none absolute -right-6 -top-8 size-24 rounded-full
                  transition-transform duration-300 group-hover:scale-125"
                style={{ backgroundColor: tone.blob }}
                aria-hidden
              />

              <div className="relative flex items-start justify-between gap-2">
                <input
                  className="field-ghost min-w-0 flex-1 font-display text-sm sm:text-base font-bold text-ink"
                  value={cat.name}
                  placeholder="Name"
                  aria-label="Category name"
                  onChange={(e) => update(cat.id, { name: e.target.value })}
                />
                <ShareRing share={share} ring={tone.ring} track={tone.ringTrack} />
              </div>

              <p className="relative mt-2 sm:mt-3 font-mono text-xl sm:text-2xl font-bold tabular-nums tracking-tight text-ink">
                {formatKes(kes)}
              </p>

              <div
                className="relative mt-2.5 sm:mt-3 flex items-center gap-1 p-0.5 sm:p-1"
                style={{ backgroundColor: tone.pill, borderRadius: '999px' }}
              >
                {(['fixed', 'percent'] as CategoryType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(cat.id, t)}
                    disabled={
                      locked &&
                      categoryAmount({ ...cat, type: t }, salary) >
                        categoryAmount(cat, salary)
                    }
                    className={`flex-1 px-1.5 sm:px-2 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-semibold transition-colors
                      disabled:opacity-40 disabled:pointer-events-none
                      ${cat.type === t ? 'text-white shadow-sm' : 'text-ink-soft hover:text-ink'}`}
                    style={{
                      borderRadius: '999px',
                      ...(cat.type === t ? { backgroundColor: tone.active } : {}),
                    }}
                  >
                    {t === 'fixed' ? 'Fixed' : '% salary'}
                  </button>
                ))}
              </div>

              <div className="relative mt-2.5 sm:mt-3 flex items-center gap-1.5 sm:gap-2">
                <div className="relative flex-1">
                  <input
                    type="number"
                    min={0}
                    max={cat.type === 'percent' ? Math.min(100, maxVal) : maxVal}
                    step={cat.type === 'percent' ? 1 : 50}
                    className="field py-2 pr-9 sm:pr-10 font-mono text-base sm:text-sm !bg-white/80"
                    style={{ borderRadius: '0.9rem' }}
                    value={cat.value || ''}
                    aria-label={cat.type === 'percent' ? 'Percent of salary' : 'Amount'}
                    onChange={(e) => {
                      const raw = Number(e.target.value) || 0
                      update(cat.id, { value: raw })
                    }}
                  />
                  <span
                    className="pointer-events-none absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2
                      font-mono text-[10px] font-semibold text-ink-faint"
                  >
                    {cat.type === 'percent' ? '%' : 'KES'}
                  </span>
                </div>
                <button
                  type="button"
                  className="icon-btn hover:!text-danger hover:!bg-danger-soft"
                  aria-label={`Remove ${cat.name || 'category'}`}
                  onClick={() => remove(cat.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {!locked && budgetCeiling > 0 && (
                <p className="relative mt-1.5 sm:mt-2 font-mono text-[9px] sm:text-[10px] text-ink-faint">
                  Max {cat.type === 'percent' ? `${maxVal}%` : formatKes(maxVal)}
                </p>
              )}
            </motion.article>
          )
        })}

        <motion.button
          type="button"
          onClick={addCategory}
          disabled={!canPlan}
          whileHover={reduce || !canPlan ? undefined : { y: -2 }}
          className="flex min-h-[9rem] sm:min-h-[11.5rem] flex-col items-center justify-center gap-2
            border-2 border-dashed border-nude-300 bg-nude-50/50
            text-nude-700 transition-colors
            enabled:hover:border-nude-500 enabled:hover:bg-nude-100/70
            disabled:cursor-not-allowed disabled:opacity-45"
          style={{ borderRadius: '1.35rem' }}
        >
          <span className="flex size-9 sm:size-10 items-center justify-center rounded-full bg-white shadow-sm">
            {locked ? <Lock size={16} /> : <Plus size={16} />}
          </span>
          <span className="text-xs sm:text-sm font-semibold">
            {locked ? 'Locked until under budget' : 'Add category'}
          </span>
        </motion.button>
      </div>
    </div>
  )
}
