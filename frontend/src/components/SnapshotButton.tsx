import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Camera, X } from 'lucide-react'
import { MonthSnapshot } from './MonthSnapshot'
import type { MonthData } from '../types'

interface SnapshotButtonProps {
  month: MonthData
  monthKey: string
  open: boolean
  onOpen: () => void
  onClose: () => void
}

export function SnapshotButton({
  month,
  monthKey,
  open,
  onOpen,
  onClose,
}: SnapshotButtonProps) {
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex items-center gap-1 sm:gap-1.5 border border-nude-200
          bg-white px-2.5 py-2 sm:px-3.5 sm:py-2.5 text-[11px] sm:text-xs font-semibold text-nude-700
          hover:bg-nude-50 transition-colors shrink-0"
        style={{
          borderRadius: '999px',
          boxShadow:
            '0 8px 20px -12px rgba(74, 50, 82, 0.22), 0 2px 6px -3px rgba(74, 50, 82, 0.1)',
        }}
        aria-label="Open monthly review"
      >
        <Camera size={14} />
        <span className="hidden sm:inline">Monthly review</span>
        <span className="sm:hidden">Review</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center
              sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
              aria-label="Close monthly review"
              onClick={onClose}
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Monthly review"
              initial={reduce ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: 28 }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="relative z-10 flex w-full max-w-3xl flex-col
                max-h-[min(94dvh,100%)] sm:max-h-[90vh]
                rounded-t-[1.5rem] sm:rounded-card shadow-lift overflow-hidden
                bg-white"
              style={{
                paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              }}
            >
              {/* Mobile sheet chrome */}
              <div className="sticky top-0 z-20 shrink-0 bg-white/95 backdrop-blur-md border-b border-nude-100 sm:border-0">
                <div className="flex justify-center pt-2 sm:hidden" aria-hidden>
                  <span className="h-1 w-10 rounded-full bg-nude-300" />
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4 sm:py-3">
                  <p className="font-display text-sm sm:text-base font-bold text-ink truncate">
                    Monthly review
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex size-8 sm:size-9 shrink-0 items-center justify-center
                      rounded-full bg-nude-50 text-ink border border-nude-200
                      hover:bg-nude-100"
                    aria-label="Close"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <MonthSnapshot month={month} monthKey={monthKey} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
