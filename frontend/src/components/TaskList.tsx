import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Check, Plus, Trash2 } from 'lucide-react'
import { DoneStamp } from './DoneStamp'
import { todayStamp, uid, type Task } from '../types'

interface TaskListProps {
  tasks: Task[]
  onChange: (tasks: Task[]) => void
}

const TASK_TONES = [
  { bg: '#FBF8FC', border: '#E2D4E8', accent: '#9A7B9E' },
  { bg: '#F8FBFC', border: '#D4E2EA', accent: '#5B8FA3' },
  { bg: '#FCFAF7', border: '#E8DCCE', accent: '#C4895A' },
  { bg: '#F7FBF8', border: '#D4E6DA', accent: '#4F9A78' },
  { bg: '#FCF8F9', border: '#E8D4DA', accent: '#C46B7E' },
  { bg: '#F9F8FC', border: '#DCD4E8', accent: '#7B6BB0' },
] as const

export function TaskList({ tasks, onChange }: TaskListProps) {
  const reduce = useReducedMotion()
  const [justStamped, setJustStamped] = useState<string | null>(null)

  const done = tasks.filter((t) => t.done).length
  const total = tasks.length
  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  function addTask() {
    onChange([
      ...tasks,
      { id: uid(), text: '', categoryId: null, done: false, doneDate: null },
    ])
  }

  function update(id: string, patch: Partial<Task>) {
    onChange(tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }

  function remove(id: string) {
    onChange(tasks.filter((t) => t.id !== id))
  }

  function toggleDone(task: Task) {
    if (task.done) {
      update(task.id, { done: false, doneDate: null })
      setJustStamped(null)
    } else {
      const date = todayStamp()
      update(task.id, { done: true, doneDate: date })
      setJustStamped(task.id)
    }
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      <div
        className="flex items-center justify-between gap-3 sm:gap-4 border border-nude-200 bg-white px-3.5 py-3 sm:px-5 sm:py-4 shadow-card"
        style={{ borderRadius: '1.35rem' }}
      >
        <div>
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-nude-600">
            This month
          </p>
          <p className="mt-0.5 sm:mt-1 font-display text-xl sm:text-2xl font-bold tabular-nums text-ink">
            {done}
            <span className="text-ink-faint font-semibold"> / {total}</span>
            <span className="ml-1.5 sm:ml-2 text-xs sm:text-sm font-medium text-ink-soft">done</span>
          </p>
        </div>
        <div className="w-24 sm:w-44">
          <div
            className="h-2 sm:h-2.5 overflow-hidden bg-nude-100"
            style={{ borderRadius: '999px' }}
            role="progressbar"
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={total || 1}
          >
            <motion.div
              className="h-full"
              style={{
                borderRadius: '999px',
                backgroundImage: 'linear-gradient(90deg, #B89ABF, #7D5F82)',
              }}
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </div>
          <p className="mt-1 text-right font-mono text-[10px] sm:text-[11px] text-ink-faint">{pct}%</p>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div
          className="border border-nude-200 bg-white px-4 py-10 sm:px-6 sm:py-14 text-center shadow-card"
          style={{ borderRadius: '1.35rem' }}
        >
          <p className="font-display text-lg sm:text-xl font-semibold text-ink">No tasks yet</p>
          <p className="mt-1 text-xs sm:text-sm text-ink-soft">
            Add bills and to-dos for this month.
          </p>
          <button type="button" onClick={addTask} className="btn-primary mt-4 sm:mt-5">
            <Plus size={15} />
            Add task
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
          {tasks.map((task, i) => {
            const tone = TASK_TONES[i % TASK_TONES.length]
            return (
              <motion.article
                key={task.id}
                layout
                initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: Math.min(i * 0.04, 0.2),
                  type: 'spring',
                  stiffness: 300,
                  damping: 26,
                }}
                whileHover={reduce ? undefined : { y: -3 }}
                className={`relative border p-3 sm:p-4 shadow-card transition-opacity
                  ${task.done ? 'opacity-80' : ''}`}
                style={{
                  borderRadius: '1.35rem',
                  backgroundColor: tone.bg,
                  borderColor: tone.border,
                }}
              >
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.done}
                    aria-label={task.done ? 'Mark incomplete' : 'Mark done'}
                    onClick={() => toggleDone(task)}
                    className="mt-0.5 flex size-5 sm:size-6 shrink-0 items-center justify-center
                      border-2 transition-colors"
                    style={{
                      borderRadius: '999px',
                      borderColor: task.done ? tone.accent : '#D4C2D8',
                      backgroundColor: task.done ? tone.accent : '#fff',
                      color: '#fff',
                    }}
                  >
                    {task.done && <Check size={12} strokeWidth={3} />}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
                    <input
                      className={`field-ghost w-full font-display text-sm sm:text-[15px] font-semibold
                        ${task.done ? 'line-through text-ink-faint' : 'text-ink'}`}
                      value={task.text}
                      placeholder="What needs doing?"
                      aria-label="Task text"
                      onChange={(e) => update(task.id, { text: e.target.value })}
                    />

                    {task.done && task.doneDate && (
                      <DoneStamp
                        date={task.doneDate}
                        animateIn={justStamped === task.id}
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    className="icon-btn hover:!text-danger hover:!bg-danger-soft"
                    aria-label="Remove task"
                    onClick={() => remove(task.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.article>
            )
          })}

          <motion.button
            type="button"
            onClick={addTask}
            whileHover={reduce ? undefined : { y: -2 }}
            className="flex min-h-[5.5rem] sm:min-h-[7.5rem] flex-col items-center justify-center gap-1.5 sm:gap-2
              border-2 border-dashed border-nude-300 bg-nude-50/60 text-nude-700
              transition-colors hover:border-nude-500 hover:bg-nude-100/80"
            style={{ borderRadius: '1.35rem' }}
          >
            <span className="flex size-8 sm:size-9 items-center justify-center rounded-full bg-white shadow-sm">
              <Plus size={15} />
            </span>
            <span className="text-xs sm:text-sm font-semibold">Add task</span>
          </motion.button>
        </div>
      )}
    </div>
  )
}
