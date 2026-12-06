import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

const springIn = { type: 'spring' as const, bounce: 0, duration: 0.45 }

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ ...springIn, delay }}
    >
      {children}
    </motion.div>
  )
}
