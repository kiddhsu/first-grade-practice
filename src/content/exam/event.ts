import type { ExamEvent } from './types'

const DAY_MS = 24 * 60 * 60 * 1000
const TW_OFFSET_MS = 8 * 60 * 60 * 1000

/** 台灣時間的日曆日序號（同一天回傳同一個數） */
function twDayIndex(ms: number) {
  return Math.floor((ms + TW_OFFSET_MS) / DAY_MS)
}

export function isExamEventOpen(event: ExamEvent, now = Date.now()) {
  return now >= Date.parse(event.startsAt) && now <= Date.parse(event.endsAt)
}

/** before 還沒開始、open 開放練習、results 結束後只看成果、over 完全收起來 */
export type ExamPhase = 'before' | 'open' | 'results' | 'over'

export function examEventPhase(event: ExamEvent, now = Date.now()): ExamPhase {
  if (now < Date.parse(event.startsAt)) return 'before'
  if (now <= Date.parse(event.endsAt)) return 'open'
  if (now <= Date.parse(event.resultsUntil)) return 'results'
  return 'over'
}

/** 距離考試還有幾個日曆日（12/22 → 1/7 為 16；最後練習日 1/6 為 1） */
export function examDaysToExam(event: ExamEvent, now = Date.now()) {
  return Math.max(0, twDayIndex(Date.parse(event.examAt)) - twDayIndex(now))
}

/** 倒數文字：最後一天改說「明天就考試」 */
export function examCountdownLabel(event: ExamEvent, now = Date.now()) {
  const days = examDaysToExam(event, now)
  if (days <= 1) return '明天就期末考！'
  return `期末考倒數 ${days} 天`
}

function mdLabel(iso: string) {
  const d = new Date(Date.parse(iso) + TW_OFFSET_MS)
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`
}

/** 最後練習日，如「1月6日」（寫成 1/6 會被看成進度） */
export function examLastDayLabel(event: ExamEvent) {
  return mdLabel(event.endsAt)
}
