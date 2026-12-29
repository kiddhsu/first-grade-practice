import type { ExamEvent } from '../exam/types'

/**
 * 國語一上期末考祕密特訓：活動時間和數學一樣（練到 1/6，1/7 考試）
 * id 是進度儲存 key 的前綴，上線後不要改
 */
export const EXAM_EVENT: ExamEvent = {
  id: 'g1-chinese-final-2026',
  kicker: '期間限定',
  title: '國語期末考祕密特訓',
  subtitle: '國語一上｜必考 21 題',
  range: '第 1 課〈拍拍手〉～ 第 6 課〈小路〉＋ 閱讀階梯',
  startsAt: '2026-12-01T00:00:00+08:00',
  endsAt: '2027-01-06T23:59:59+08:00',
  resultsUntil: '2027-02-10T23:59:59+08:00',
  examAt: '2027-01-07T00:00:00+08:00',
}
