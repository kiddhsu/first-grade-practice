/**
 * 期間限定活動設定：改這裡就能調整上架／下架時間。
 * 時間用台灣時區（+08:00）。
 *
 * - endsAt：最後練習日當天結束（1/6 23:59:59），之後專區關閉
 * - examAt：期末考第一天，首頁與專區以它倒數「期末考倒數 N 天」
 */
export const EXAM_EVENT = {
  id: 'g1-math-final-2026',
  kicker: '期間限定',
  title: '期末考衝刺營',
  subtitle: '數學一上｜必考 21 題',
  range: '第 6 單元（10 以內的加法）～ 第 9 單元（時間）',
  startsAt: '2026-12-01T00:00:00+08:00',
  endsAt: '2027-01-06T23:59:59+08:00',
  examAt: '2027-01-07T00:00:00+08:00',
}

const DAY_MS = 24 * 60 * 60 * 1000
const TW_OFFSET_MS = 8 * 60 * 60 * 1000

/** 台灣時間的日曆日序號（同一天回傳同一個數） */
function twDayIndex(ms: number) {
  return Math.floor((ms + TW_OFFSET_MS) / DAY_MS)
}

export function isExamEventOpen(now = Date.now()) {
  return (
    now >= Date.parse(EXAM_EVENT.startsAt) && now <= Date.parse(EXAM_EVENT.endsAt)
  )
}

/** 距離期末考還有幾個日曆日（12/22 → 1/7 為 16；最後練習日 1/6 為 1） */
export function examDaysToExam(now = Date.now()) {
  return Math.max(0, twDayIndex(Date.parse(EXAM_EVENT.examAt)) - twDayIndex(now))
}

/** 倒數文字：最後一天改說「明天就考試」 */
export function examCountdownLabel(now = Date.now()) {
  const days = examDaysToExam(now)
  if (days <= 1) return '明天就期末考！'
  return `期末考倒數 ${days} 天`
}

function mdLabel(iso: string) {
  const d = new Date(Date.parse(iso) + TW_OFFSET_MS)
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`
}

/** 最後練習日，如「1/6」 */
export function examLastDayLabel() {
  return mdLabel(EXAM_EVENT.endsAt)
}
