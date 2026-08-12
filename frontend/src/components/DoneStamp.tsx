import { motion, useReducedMotion } from 'framer-motion'

interface DoneStampProps {
  date: string
  animateIn?: boolean
}

export function DoneStamp({ date, animateIn = false }: DoneStampProps) {
  const reduce = useReducedMotion()

  const classes =
    'inline-flex items-center border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-nude-700'

  const style = {
    borderRadius: '999px',
    backgroundColor: '#F5EFF7',
    borderColor: '#D4C2D8',
  }

  if (reduce || !animateIn) {
    return (
      <span className={classes} style={style} aria-label={`Done on ${date}`}>
        Done · {date}
      </span>
    )
  }

  return (
    <motion.span
      className={classes}
      style={style}
      initial={{ scale: 1.8, opacity: 0, rotate: -12 }}
      animate={{
        scale: [1.8, 0.94, 1.04, 1],
        opacity: [0, 1, 1, 1],
        rotate: [-12, 2, -1, 0],
      }}
      transition={{ duration: 0.42, times: [0, 0.45, 0.72, 1], ease: 'easeOut' }}
      aria-label={`Done on ${date}`}
    >
      Done · {date}
    </motion.span>
  )
}
