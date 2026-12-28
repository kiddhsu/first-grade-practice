import { useEffect } from 'react'

/**
 * 休息提示只在「告一段落」時跳出，不在題目中間打斷：
 * 結算頁、模擬考成績單掛上這個 hook，表示現在是可以休息的時候
 */
let openCount = 0
const EVENT = 'fgc-rest-break'

export function isAtResultScreen() {
  return openCount > 0
}

export function useRestBreakpoint() {
  useEffect(() => {
    openCount += 1
    window.dispatchEvent(new Event(EVENT))
    return () => {
      openCount -= 1
      window.dispatchEvent(new Event(EVENT))
    }
  }, [])
}

export function onRestBreakChange(fn: () => void) {
  window.addEventListener(EVENT, fn)
  return () => window.removeEventListener(EVENT, fn)
}
