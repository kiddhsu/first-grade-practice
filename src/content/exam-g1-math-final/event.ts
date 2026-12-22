/**
 * 期間限定活動設定：改這裡就能調整上架／下架時間。
 * 時間用台灣時區（+08:00）。
 */
export const EXAM_EVENT = {
  id: 'g1-math-final-2026',
  kicker: '期間限定',
  title: '期末考衝刺營',
  subtitle: '數學一上｜必考 21 題',
  range: '第 6 單元（10 以內的加法）～ 第 9 單元（時間）',
  source: '題目整理自《數學系爸爸精選必考 21 題｜國小數學 1 上期末考・超重點複習卷》',
  startsAt: '2026-12-01T00:00:00+08:00',
  endsAt: '2027-01-31T23:59:59+08:00',
}

export function isExamEventOpen(now = Date.now()) {
  return (
    now >= Date.parse(EXAM_EVENT.startsAt) && now <= Date.parse(EXAM_EVENT.endsAt)
  )
}

/** 距離活動結束還有幾天（含今天，最少 1） */
export function examDaysLeft(now = Date.now()) {
  const ms = Date.parse(EXAM_EVENT.endsAt) - now
  return Math.max(1, Math.ceil(ms / (24 * 60 * 60 * 1000)))
}

export function examEndLabel() {
  const d = new Date(EXAM_EVENT.endsAt)
  return `${d.getMonth() + 1}/${d.getDate()}`
}
