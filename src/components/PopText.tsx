import { motion, useReducedMotion } from 'motion/react'

type Props = {
  text: string
  /** 第一個字開始前等多久（秒） */
  delay?: number
  /** 每個字之間隔多久（秒） */
  stagger?: number
  className?: string
}

/**
 * 一個字一個字彈出來（獎狀標題用）。
 * 螢幕閱讀器讀整句；系統設定減少動態時直接顯示整句。
 */
export function PopText({ text, delay = 0, stagger = 0.06, className }: Props) {
  const reduce = useReducedMotion()
  if (reduce) return <span className={className}>{text}</span>

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {Array.from(text).map((ch, i) => (
          <motion.span
            key={i}
            style={{ display: 'inline-block', whiteSpace: 'pre' }}
            initial={{ opacity: 0, y: 14, scale: 0.4 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: delay + i * stagger, type: 'spring', stiffness: 420, damping: 16 }}
          >
            {ch}
          </motion.span>
        ))}
      </span>
    </span>
  )
}
