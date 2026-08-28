import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { LogOut } from 'lucide-react'

interface AccountMenuProps {
  name: string
  email: string
  onSignOut: () => void
}

function initialsFrom(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
  }
  if (parts.length === 1 && parts[0]!.length >= 2) {
    return parts[0]!.slice(0, 2).toUpperCase()
  }
  return email.slice(0, 2).toUpperCase()
}

export function AccountMenu({ name, email, onSignOut }: AccountMenuProps) {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const initials = initialsFrom(name, email)

  useEffect(() => {
    if (!open) return
    function onPointer(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative w-fit max-w-[11.5rem]">
      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            initial={reduce ? false : { opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="absolute bottom-[calc(100%+0.65rem)] left-0 z-40 w-56
              overflow-hidden rounded-[1.4rem] border border-white/70"
            style={{
              background:
                'linear-gradient(165deg, rgba(255,255,255,0.97) 0%, rgba(245,239,247,0.96) 100%)',
              boxShadow:
                '0 22px 50px -18px rgba(74, 50, 82, 0.45), 0 10px 24px -12px rgba(125, 95, 130, 0.35), inset 0 1px 0 rgba(255,255,255,0.9)',
            }}
          >
            <div
              className="relative overflow-hidden px-3.5 py-3"
              style={{
                background: 'linear-gradient(135deg, #A687AA 0%, #7D5F82 50%, #5C4560 100%)',
              }}
            >
              <div
                className="pointer-events-none absolute -right-6 -top-8 size-20 rounded-full bg-white/20 blur-2xl"
                aria-hidden
              />
              <p className="relative font-display text-sm font-bold text-white truncate">{name}</p>
              <p className="relative mt-0.5 text-[11px] text-white/80 truncate">{email}</p>
            </div>

            <div className="p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  onSignOut()
                }}
                className="flex w-full items-center gap-2.5 rounded-[1rem] px-2.5 py-2.5 text-left text-sm font-semibold
                  text-danger transition-all hover:bg-danger-soft"
              >
                <span
                  className="flex size-8 items-center justify-center rounded-[0.8rem] text-danger"
                  style={{
                    background: 'linear-gradient(145deg, #F8E8EB, #F0D0DA)',
                  }}
                >
                  <LogOut size={14} />
                </span>
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account menu for ${name}`}
        onClick={() => setOpen((v) => !v)}
        whileHover={reduce ? undefined : { y: -2 }}
        whileTap={reduce ? undefined : { scale: 0.97 }}
        className="group relative flex w-fit max-w-full items-center gap-2 overflow-hidden rounded-[1.35rem]
          border border-white/80 py-1.5 pl-1.5 pr-2.5"
        style={{
          background:
            'linear-gradient(145deg, rgba(255,255,255,0.95) 0%, rgba(245,239,247,0.9) 55%, rgba(233,223,238,0.88) 100%)',
          boxShadow:
            '0 16px 34px -14px rgba(74, 50, 82, 0.4), 0 6px 14px -8px rgba(125, 95, 130, 0.3), inset 0 1px 0 rgba(255,255,255,0.95)',
        }}
      >
        <span
          className="pointer-events-none absolute inset-x-2 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
          aria-hidden
        />

        <span className="relative shrink-0">
          <span
            className="absolute inset-0 rounded-[0.95rem] blur-[5px] opacity-60"
            style={{ background: 'linear-gradient(145deg, #B89ABF, #7D5F82)' }}
            aria-hidden
          />
          <span
            className="relative flex size-9 items-center justify-center overflow-hidden
              font-display text-xs font-bold text-white"
            style={{
              borderRadius: '0.95rem',
              background: 'linear-gradient(145deg, #C9A9CE 0%, #9A7B9E 40%, #644A68 100%)',
              boxShadow:
                'inset 0 1px 0 rgba(255,255,255,0.35), 0 6px 12px -6px rgba(74, 50, 82, 0.5)',
            }}
            aria-hidden
          >
            <span className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-black/20" />
            <span className="relative tracking-wide">{initials}</span>
          </span>
        </span>

        <span className="relative min-w-0 text-left">
          <span className="block truncate text-xs font-semibold text-ink leading-tight max-w-[5.75rem]">
            {name.split(/\s+/)[0]}
          </span>
        </span>
      </motion.button>
    </div>
  )
}
