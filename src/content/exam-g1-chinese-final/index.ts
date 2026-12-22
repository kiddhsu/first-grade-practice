import type { ExamDef } from '../exam/types'
import { EXAM_EVENT } from './event'
import { EXAM_STAGES, examQuestions } from './questions'

export const chineseFinalExam: ExamDef = {
  slug: 'chinese',
  subject: '國語',
  event: EXAM_EVENT,
  stages: EXAM_STAGES,
  questions: examQuestions,
  badge: { name: '國語期末考特訓獎狀', char: '國' },
}
