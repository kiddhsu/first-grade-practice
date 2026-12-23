import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

type Props = {
  to: number
  /** 秒 */
  duration?: number
  /** 跳到終點時呼叫（減少動態時一開始就呼叫） */
  onDone?: () => void
}

/**
 * 數字從 0 跳到 to（成績單「開獎」用）。
 * 螢幕閱讀器只讀最後的數字；系統設定減少動態時直接顯示結果。
 */
export function CountUp({ to, duration = 1.2, onDone }: Props) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(0)
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  })

  const skip = reduce || to <= 0
  useEffect(() => {
    if (skip) {
      doneRef.current?.()
      return
    }
    // 被中斷（卸載、StrictMode 重跑 effect）的動畫不算跳完
    let cancelled = false
    const controls = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
      onComplete: () => {
        if (!cancelled) doneRef.current?.()
      },
    })
    return () => {
      cancelled = true
      controls.stop()
    }
  }, [to, duration, skip])

  return (
    <>
      <span aria-hidden>{skip ? to : shown}</span>
      <span className="sr-only">{to}</span>
    </>
  )
}
