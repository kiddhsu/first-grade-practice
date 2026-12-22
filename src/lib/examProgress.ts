import {
  EXAM_STAGES,
  getStageQuestions,
} from '../content/exam-g1-math-final/questions'
import { EXAM_EVENT } from '../content/exam-g1-math-final/event'
import { loadProgress, saveProgress, starsFromCorrect } from './progress'

const prefix = `exam:${EXAM_EVENT.id}`

export function examQuestionKey(no: number) {
  return `${prefix}:q${no}`
}

export function examStageKey(level: number) {
  return `${prefix}:stage${level}`
}

function clampStars(n: number) {
  return Math.max(0, Math.min(3, Math.round(n)))
}

/** 每題依「一次就答對的小題數」換算星星，覆蓋為最新成績 */
export function saveExamQuestion(no: number, correct: number, total: number) {
  const state = loadProgress()
  const stars = clampStars(starsFromCorrect(correct, total))
  state.stars[examQuestionKey(no)] = stars
  saveProgress(state)
  return stars
}

export function saveExamStage(level: number, correct: number, total: number) {
  const state = loadProgress()
  const stars = clampStars(starsFromCorrect(correct, total))
  state.stars[examStageKey(level)] = stars
  saveProgress(state)
  return stars
}

export function getExamQuestionStars(no: number) {
  const state = loadProgress()
  const key = examQuestionKey(no)
  return {
    played: Object.prototype.hasOwnProperty.call(state.stars, key),
    stars: state.stars[key] ?? 0,
  }
}

export function getExamStageProgress(level: number) {
  const qs = getStageQuestions(level).map((q) => ({
    no: q.no,
    ...getExamQuestionStars(q.no),
  }))
  return {
    questions: qs,
    done: qs.filter((q) => q.played).length,
    total: qs.length,
    stars: qs.reduce((sum, q) => sum + q.stars, 0),
  }
}

export function getExamOverall() {
  const stages = EXAM_STAGES.map((s) => getExamStageProgress(s.level))
  const done = stages.reduce((n, s) => n + s.done, 0)
  const total = stages.reduce((n, s) => n + s.total, 0)
  const stars = stages.reduce((n, s) => n + s.stars, 0)
  return { done, total, stars, maxStars: total * 3 }
}

export function isExamAllPlayed() {
  const { done, total } = getExamOverall()
  return done >= total
}
