import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatMonthLabel } from '../types'

interface MonthNavProps {
  monthKey: string
  monthIndex: string[]
  onChange: (key: string) => void
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function parseKey(key: string): { year: number; month: number } {
  const [y, m] = key.split('-').map(Number)
  return { year: y, month: m }
}

function toKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`
}

export function MonthNav({ monthKey, monthIndex, onChange }: MonthNavProps) {
  const { year: selectedYear, month: selectedMonth } = parseKey(monthKey)
  const [open, setOpen] = useState(false)
  const [viewYear, setViewYear] = useState(selectedYear)
  const rootRef = useRef<HTMLElement>(null)
  const listId = useId()

  useEffect(() => {
    if (open) setViewYear(selectedYear)
  }, [open, selectedYear])

  useEffect(() => {
    if (!open) return

    function onPointerDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function pickMonth(month: number) {
    onChange(toKey(viewYear, month))
    setOpen(false)
  }

  return (
    <motion.nav
      ref={rootRef}
      layout
      className="relative"
      aria-label="Month navigation"
    >
      <div className="glass-card flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(shiftMonth(monthKey, -1))}
          aria-label="Previous month"
        >
          <ChevronLeft size={16} />
        </button>

        <button
          type="button"
          className="flex min-w-0 flex-1 items-center justify-center gap-1.5 sm:gap-2 rounded-soft px-1.5 sm:px-2 py-1.5 sm:py-2
            font-display text-xs sm:text-base font-semibold text-ink
            hover:bg-nude-50 transition-colors"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
        >
          <CalendarDays size={14} className="shrink-0 text-nude-600" />
          <span className="truncate">{formatMonthLabel(monthKey)}</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(shiftMonth(monthKey, 1))}
          aria-label="Next month"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id={listId}
            role="dialog"
            aria-label="Choose month"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-30 mt-2 w-[min(100vw-2rem,17.5rem)] rounded-card
              border border-nude-200 bg-white p-3 shadow-lift"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <button
                type="button"
                className="icon-btn"
                aria-label="Previous year"
                onClick={() => setViewYear((y) => y - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <p className="font-display text-base font-bold text-ink tabular-nums">
                {viewYear}
              </p>
              <button
                type="button"
                className="icon-btn"
                aria-label="Next year"
                onClick={() => setViewYear((y) => y + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {MONTHS.map((label, index) => {
                const month = index + 1
                const key = toKey(viewYear, month)
                const isSelected =
                  viewYear === selectedYear && month === selectedMonth
                const hasData = monthIndex.includes(key)

                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => pickMonth(month)}
                    className="rounded-soft px-2 py-2.5 text-center text-sm font-semibold transition-colors"
                    style={
                      isSelected
                        ? {
                            backgroundImage:
                              'linear-gradient(135deg, #9A7B9E 0%, #644A68 100%)',
                            color: '#fff',
                          }
                        : {
                            backgroundColor: hasData ? '#F5EFF7' : '#FBF8FC',
                            color: '#2A2230',
                          }
                    }
                  >
                    {label}
                    {hasData && !isSelected && (
                      <span className="mt-0.5 block h-1 w-1 mx-auto rounded-full bg-nude-500" />
                    )}
                  </button>
                )
              })}
            </div>

            <p className="mt-3 text-[10px] text-ink-faint text-center">
              Dots mark months with saved data
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
