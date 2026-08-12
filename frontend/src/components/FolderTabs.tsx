import { ListChecks, PieChart } from 'lucide-react'
import { motion } from 'framer-motion'

export type TabId = 'allocations' | 'tasks'

interface FolderTabsProps {
  active: TabId
  onChange: (tab: TabId) => void
  taskProgress: { done: number; total: number }
  allocationCount: number
}

export function FolderTabs({
  active,
  onChange,
  taskProgress,
  allocationCount,
}: FolderTabsProps) {
  const tabs: {
    id: TabId
    label: string
    meta: string
    icon: typeof PieChart
  }[] = [
    { id: 'allocations', label: 'Budget', meta: `${allocationCount}`, icon: PieChart },
    {
      id: 'tasks',
      label: 'Tasks',
      meta: `${taskProgress.done}/${taskProgress.total}`,
      icon: ListChecks,
    },
  ]

  return (
    <div
      className="flex w-full gap-1 rounded-pill border border-nude-200 bg-white p-1.5 shadow-card"
      role="tablist"
      aria-label="Main sections"
    >
      {tabs.map((tab) => {
        const selected = active === tab.id
        const Icon = tab.icon
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className="relative flex-1 rounded-pill px-2 py-2 sm:px-3 sm:py-2.5 text-xs sm:text-sm font-semibold transition-colors"
            style={
              selected
                ? {
                    backgroundImage: 'linear-gradient(135deg, #9A7B9E 0%, #644A68 100%)',
                    color: '#ffffff',
                  }
                : { color: '#5C5363', backgroundColor: 'transparent' }
            }
          >
            {selected && (
              <motion.span
                layoutId="tab-pill"
                className="pointer-events-none absolute inset-0 -z-0 rounded-pill"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #9A7B9E 0%, #644A68 100%)',
                }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center gap-1.5 sm:gap-2">
              <Icon size={15} strokeWidth={2.25} />
              <span>{tab.label}</span>
              {tab.meta !== '' && (
                <span
                  className="font-mono text-[10px] tabular-nums"
                  style={{ color: selected ? 'rgba(255,255,255,0.8)' : '#8E8496' }}
                >
                  {tab.meta}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
