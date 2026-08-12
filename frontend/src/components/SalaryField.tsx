import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Minus, Pencil, Plus, Wallet, X } from 'lucide-react'
import { formatKes } from '../types'

interface SalaryFieldProps {
  salary: number
  onChange: (value: number) => void
}

const PRESETS = [50_000, 80_000, 100_000, 150_000, 200_000]
const STEP = 1_000

function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, '')
}

function formatGrouped(n: number): string {
  if (!n) return ''
  return new Intl.NumberFormat('en-KE').format(n)
}

function parseGrouped(raw: string): number {
  const n = Number(digitsOnly(raw))
  return Number.isFinite(n) ? n : 0
}

export function SalaryField({ salary, onChange }: SalaryFieldProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [editing, setEditing] = useState(salary <= 0)
  const [draft, setDraft] = useState(salary > 0 ? formatGrouped(salary) : '')

  useEffect(() => {
    if (!editing) {
      setDraft(salary > 0 ? formatGrouped(salary) : '')
    }
  }, [salary, editing])

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  function openEdit() {
    setDraft(salary > 0 ? formatGrouped(salary) : '')
    setEditing(true)
  }

  function cancel() {
    setDraft(salary > 0 ? formatGrouped(salary) : '')
    setEditing(salary <= 0)
  }

  function save(next = parseGrouped(draft)) {
    const value = Math.max(0, next)
    onChange(value)
    setDraft(value > 0 ? formatGrouped(value) : '')
    setEditing(value <= 0)
  }

  function nudge(delta: number) {
    const current = parseGrouped(draft)
    const next = Math.max(0, current + delta)
    setDraft(formatGrouped(next))
  }

  function onDraftChange(raw: string) {
    const cleaned = digitsOnly(raw)
    if (!cleaned) {
      setDraft('')
      return
    }
    setDraft(formatGrouped(Number(cleaned)))
  }

  return (
    <motion.div
      className="glass-card p-3 sm:p-6 h-full"
      style={{ borderRadius: '1.35rem' }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 text-nude-600">
          <span className="flex size-7 sm:size-9 items-center justify-center rounded-full bg-nude-100">
            <Wallet size={14} className="sm:hidden" />
            <Wallet size={16} className="hidden sm:block" />
          </span>
          <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em]">Salary</p>
        </div>

        {!editing && (
          <button type="button" onClick={openEdit} className="btn-soft !py-1 !px-2 sm:!py-1.5 sm:!px-3 text-[10px] sm:text-xs">
            <Pencil size={12} />
            Edit
          </button>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {!editing ? (
          <motion.div
            key="view"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="mt-2.5 sm:mt-4"
          >
            <button
              type="button"
              onClick={openEdit}
              className="group w-full text-left rounded-soft focus-visible:outline focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-nude-500"
            >
              <p className="font-display text-xl sm:text-4xl font-bold tracking-tight text-ink
                group-hover:text-nude-700 transition-colors">
                {salary > 0 ? formatKes(salary) : 'Set salary'}
              </p>
              <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-ink-soft leading-snug">
                {salary > 0
                  ? 'Tap to update baseline.'
                  : 'Add monthly pay to start.'}
              </p>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="edit"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="mt-2.5 sm:mt-4 space-y-3 sm:space-y-4"
          >
            <label htmlFor={inputId} className="block text-xs sm:text-sm font-medium text-ink-soft">
              Monthly amount (KES)
            </label>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                className="icon-btn !size-9 sm:!size-11 shrink-0 border border-nude-200 bg-nude-50"
                aria-label={`Decrease by ${STEP.toLocaleString()}`}
                onClick={() => nudge(-STEP)}
              >
                <Minus size={15} />
              </button>

              <div className="relative flex-1 min-w-0">
                <span className="pointer-events-none absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2
                  font-mono text-[10px] sm:text-xs font-semibold text-ink-faint">
                  KES
                </span>
                <input
                  ref={inputRef}
                  id={inputId}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0"
                  value={draft}
                  onChange={(e) => onDraftChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      save()
                    }
                    if (e.key === 'Escape') {
                      e.preventDefault()
                      cancel()
                    }
                  }}
                  className="field py-2.5 sm:py-3 pl-10 sm:pl-12 pr-2 text-center font-display text-lg sm:text-2xl font-bold
                    tabular-nums tracking-tight"
                  aria-describedby={`${inputId}-hint`}
                />
              </div>

              <button
                type="button"
                className="icon-btn !size-9 sm:!size-11 shrink-0 border border-nude-200 bg-nude-50"
                aria-label={`Increase by ${STEP.toLocaleString()}`}
                onClick={() => nudge(STEP)}
              >
                <Plus size={15} />
              </button>
            </div>

            <p id={`${inputId}-hint`} className="text-[10px] sm:text-xs text-ink-faint">
              Enter to save, Esc to cancel.
            </p>

            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {PRESETS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setDraft(formatGrouped(amount))}
                  className={`rounded-pill border px-2 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-semibold transition-colors
                    ${
                      parseGrouped(draft) === amount
                        ? 'border-nude-600 bg-nude-600 text-white'
                        : 'border-nude-200 bg-white text-nude-700 hover:bg-nude-50'
                    }`}
                >
                  {formatKes(amount)}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-0.5 sm:pt-1">
              <button type="button" onClick={() => save()} className="btn-primary">
                <Check size={14} />
                Save
              </button>
              {salary > 0 && (
                <button type="button" onClick={cancel} className="btn-soft">
                  <X size={14} />
                  Cancel
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
