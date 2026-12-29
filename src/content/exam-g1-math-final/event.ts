import type { ExamEvent } from '../exam/types'

/**
 * 期間限定活動設定：改這裡就能調整上架／下架時間。
 * 時間用台灣時區（+08:00）。
 *
 * - endsAt：最後練習日當天結束（1/6 23:59:59），之後不能再練習
 * - resultsUntil：結束後保留成果頁（獎狀、最高分）到寒假結束，之後首頁與專區都收起來
 * - examAt：期末考第一天，首頁與專區以它倒數「期末考倒數 N 天」
 * - id：進度儲存 key 的前綴，不要改
 */
export const EXAM_EVENT: ExamEvent = {
  id: 'g1-math-final-2026',
  kicker: '期間限定',
  title: '數學期末考祕密特訓',
  subtitle: '數學一上｜必考 21 題',
  range: '第 6 單元（10 以內的加法）～ 第 9 單元（時間）',
  startsAt: '2026-12-01T00:00:00+08:00',
  endsAt: '2027-01-06T23:59:59+08:00',
  resultsUntil: '2027-02-10T23:59:59+08:00',
  examAt: '2027-01-07T00:00:00+08:00',
}
