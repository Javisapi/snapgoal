// Reusable motion primitives for SnapGoal (framer-motion).
// Motion is purposeful (entrances, reactions) and always respects reduced-motion.
import { motion, useReducedMotion } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]

// Wrap a screen to give it a calm entrance. Drop-in replacement for a <div>.
export function PageTransition({ children, style, className }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      style={style}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

// Stagger a list of children in. Use with <StaggerItem> children.
export function Stagger({ children, style, gap = 0.05 }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      style={style}
      initial="hidden"
      animate="shown"
      variants={{ shown: { transition: { staggerChildren: reduce ? 0 : gap } } }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, style }) {
  return (
    <motion.div
      style={style}
      variants={{ hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0 } }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

// A tactile press for the primary action (scoreboard key).
export function Press({ children, onClick, style, className, disabled }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={style}
      className={className}
      whileTap={disabled ? undefined : { y: 3 }}
      transition={{ duration: 0.06 }}
    >
      {children}
    </motion.button>
  )
}
