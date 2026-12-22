import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/** 換題時從右邊滑進來 */
export function StageMotion({ className, children }: { className: string; children: ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

/** 「答對了！」彈出來 */
export function OkFeedback({ children = '答對了！' }: { children?: ReactNode }) {
  return (
    <motion.p
      className="feedback ok"
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
    >
      {children}
    </motion.p>
  )
}

/** 答錯：輕輕搖一下，再顯示正確答案 */
export function WrongFeedback({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="actions continue-actions exam-wrong"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  )
}

/** 結算的星星：一顆一顆跳出來 */
export function StarRow({ stars, className = 'stars result-stars' }: { stars: number; className?: string }) {
  return (
    <div className={className} aria-label={`${stars} 顆星`}>
      {Array.from({ length: 3 }, (_, i) => (
        <motion.span
          key={i}
          style={{ display: 'inline-block' }}
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 14, delay: 0.15 + i * 0.18 }}
        >
          {i < stars ? '★' : '☆'}
        </motion.span>
      ))}
    </div>
  )
}
