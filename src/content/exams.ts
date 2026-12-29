/**
 * 期末考清單：新增一份考試就在 EXAMS 加一筆
 * 網址：/exam/<slug>、/exam/<slug>/stage/:level、/exam/<slug>/q/:no、/exam/<slug>/mock/:level
 */
import { examEventPhase } from './exam/event'
import type { ExamDef } from './exam/types'
import { chineseFinalExam } from './exam-g1-chinese-final'
import { mathFinalExam } from './exam-g1-math-final'

export const EXAMS: ExamDef[] = [chineseFinalExam, mathFinalExam]

/** 舊網址（/exam、/exam/stage/1…）沒有科目，導到這一份 */
export const LEGACY_EXAM_SLUG = mathFinalExam.slug

export function getExam(slug: string | undefined) {
  return EXAMS.find((e) => e.slug === slug)
}

/** 首頁要放的期末考：開放練習中，或結束後的成果期間 */
export function homeExams(now = Date.now()) {
  return EXAMS.filter((e) => {
    const phase = examEventPhase(e.event, now)
    return phase === 'open' || phase === 'results'
  })
}

export function getExamStage(exam: ExamDef, level: number) {
  return exam.stages.find((s) => s.level === level)
}

export function getStageQuestions(exam: ExamDef, level: number) {
  return exam.questions.filter((q) => q.level === level)
}

export function getExamQuestion(exam: ExamDef, no: number) {
  return exam.questions.find((q) => q.no === no)
}

export function examPath(exam: ExamDef, sub = '') {
  return `/exam/${exam.slug}${sub}`
}
