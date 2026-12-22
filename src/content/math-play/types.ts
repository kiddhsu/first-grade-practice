import type { ExamStep } from '../exam-g1-math-final/questions'

/** 新版玩法的一題：可以有情境說明＋1～2 個小步驟 */
export type PlayItem = {
  id: string
  intro?: string
  steps: ExamStep[]
}

/** 一輪練習：題目＋這輪學會了什麼 */
export type PlayRound = {
  items: PlayItem[]
  learn: string[]
}
