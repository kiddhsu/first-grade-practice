import { getStageQuestions } from '../content/exams'
import type { ExamDef } from '../content/exam/types'
import { loadProgress, saveProgress, starsFromCorrect } from './progress'

/**
 * 期末考進度：存在 progress 的 stars 裡，key 是 exam:<event.id>:…
 * 數學一上為 exam:g1-math-final-2026:…（拆成多份考試前就是這個格式，不要改）
 */
const prefix = (exam: ExamDef) => `exam:${exam.event.id}`

export function examQuestionKey(exam: ExamDef, no: number) {
  return `${prefix(exam)}:q${no}`
}

export function examStageKey(exam: ExamDef, level: number) {
  return `${prefix(exam)}:stage${level}`
}

function clampStars(n: number) {
  return Math.max(0, Math.min(3, Math.round(n)))
}

/** 每題依「一次就答對的小題數」換算星星，保留最好成績（回傳這一次的星數） */
export function saveExamQuestion(exam: ExamDef, no: number, correct: number, total: number) {
  const state = loadProgress()
  const stars = clampStars(starsFromCorrect(correct, total))
  const qKey = examQuestionKey(exam, no)
  state.stars[qKey] = Math.max(state.stars[qKey] ?? 0, stars)
  saveProgress(state)
  return stars
}

export function saveExamStage(exam: ExamDef, level: number, correct: number, total: number) {
  const state = loadProgress()
  const stars = clampStars(starsFromCorrect(correct, total))
  const sKey = examStageKey(exam, level)
  state.stars[sKey] = Math.max(state.stars[sKey] ?? 0, stars)
  saveProgress(state)
  return stars
}

export function getExamQuestionStars(exam: ExamDef, no: number) {
  const state = loadProgress()
  const key = examQuestionKey(exam, no)
  return {
    played: Object.prototype.hasOwnProperty.call(state.stars, key),
    stars: state.stars[key] ?? 0,
  }
}

export function getExamStageProgress(exam: ExamDef, level: number) {
  const qs = getStageQuestions(exam, level).map((q) => ({
    no: q.no,
    ...getExamQuestionStars(exam, q.no),
  }))
  return {
    questions: qs,
    done: qs.filter((q) => q.played).length,
    total: qs.length,
    stars: qs.reduce((sum, q) => sum + q.stars, 0),
  }
}

export function getExamOverall(exam: ExamDef) {
  const stages = exam.stages.map((s) => getExamStageProgress(exam, s.level))
  const done = stages.reduce((n, s) => n + s.done, 0)
  const total = stages.reduce((n, s) => n + s.total, 0)
  const stars = stages.reduce((n, s) => n + s.stars, 0)
  return { done, total, stars, maxStars: total * 3 }
}

export function isExamAllPlayed(exam: ExamDef) {
  const { done, total } = getExamOverall(exam)
  return done >= total
}

/* ───────── 模擬考與獎狀 ───────── */

/** 拿獎狀的門檻：三關模擬考都要達到這個分數 */
export const EXAM_BADGE_SCORE = 90

export function examMockKey(exam: ExamDef, level: number) {
  return `${prefix(exam)}:mock${level}`
}

/** 小題答對比例換成 100 分制 */
export function mockScore(correct: number, total: number) {
  if (total <= 0) return 0
  return Math.round((correct / total) * 100)
}

/** 記錄模擬考成績，只保留最高分；回傳 { best, isNewBest } */
export function saveExamMock(exam: ExamDef, level: number, score: number) {
  const state = loadProgress()
  const key = examMockKey(exam, level)
  const prev = Object.prototype.hasOwnProperty.call(state.stars, key)
    ? state.stars[key]
    : null
  const best = prev == null ? score : Math.max(prev, score)
  state.stars[key] = best
  saveProgress(state)
  return { best, isNewBest: prev == null || score > prev }
}

export function getExamMockBest(exam: ExamDef, level: number): number | null {
  const state = loadProgress()
  const key = examMockKey(exam, level)
  return Object.prototype.hasOwnProperty.call(state.stars, key)
    ? state.stars[key]
    : null
}

/** 三關模擬考都達標就拿到獎狀 */
export function hasExamBadge(exam: ExamDef) {
  return exam.stages.every((s) => {
    const best = getExamMockBest(exam, s.level)
    return best != null && best >= EXAM_BADGE_SCORE
  })
}

export function examBadgeProgress(exam: ExamDef) {
  const passed = exam.stages.filter((s) => {
    const best = getExamMockBest(exam, s.level)
    return best != null && best >= EXAM_BADGE_SCORE
  }).length
  return { passed, total: exam.stages.length }
}
