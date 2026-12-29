import { motion, useReducedMotion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'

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

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300]

/**
 * 結算的星星：一顆一顆跳出來。
 * 拿到的星（★）跳出後閃一次光；三顆全拿再往外噴一圈小火花。
 * 只播一次，系統設定減少動態時不閃。
 */
export function StarRow({ stars, className = 'stars result-stars' }: { stars: number; className?: string }) {
  const reduce = useReducedMotion()
  const shine = !reduce
  const lastPop = 0.15 + 2 * 0.18
  return (
    <div className={className} style={{ position: 'relative' }} role="img" aria-label={`${stars} 顆星`}>
      {Array.from({ length: 3 }, (_, i) => {
        const on = i < stars
        const pop = 0.15 + i * 0.18
        return (
          <motion.span
            key={i}
            style={{ display: 'inline-block', position: 'relative' }}
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 14, delay: pop }}
          >
            <motion.span
              style={{ display: 'inline-block' }}
              animate={
                on && shine
                  ? { scale: [1, 1.22, 1], filter: ['brightness(1)', 'brightness(1.45)', 'brightness(1)'] }
                  : undefined
              }
              transition={{ delay: pop + 0.35, duration: 0.45, ease: 'easeOut' }}
            >
              {on ? '★' : '☆'}
            </motion.span>
            {on && shine && (
              <motion.span
                className="star-glint"
                aria-hidden
                initial={{ opacity: 0, scale: 0, rotate: 0 }}
                animate={{ opacity: [0, 1, 0], scale: [0, 1.2, 0.6], rotate: 90 }}
                transition={{ delay: pop + 0.4, duration: 0.6, ease: 'easeOut' }}
              >
                ✦
              </motion.span>
            )}
          </motion.span>
        )
      })}
      {stars >= 3 &&
        shine &&
        SPARK_ANGLES.map((deg) => {
          const rad = (deg * Math.PI) / 180
          // 往外飛用 CSS 動畫（index.css 的 star-spark），方向與延遲用 CSS 變數帶入
          const style = {
            '--dx': `${(Math.cos(rad) * 2.2).toFixed(2)}em`,
            '--dy': `${(Math.sin(rad) * 1.3).toFixed(2)}em`,
            '--delay': `${(lastPop + 0.45).toFixed(2)}s`,
          } as CSSProperties
          return (
            <span key={deg} className="star-spark" style={style} aria-hidden>
              ✦
            </span>
          )
        })}
    </div>
  )
}
