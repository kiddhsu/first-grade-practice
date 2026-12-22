import type { ExamDef } from '../exam/types'
import { EXAM_EVENT } from './event'
import { EXAM_STAGES, examQuestions } from './questions'

export const mathFinalExam: ExamDef = {
  slug: 'math',
  subject: '數學',
  event: EXAM_EVENT,
  stages: EXAM_STAGES,
  questions: examQuestions,
  badge: { name: '數學期末考特訓獎狀', char: '數' },
}
