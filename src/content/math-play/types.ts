import type { ExamStep } from '../exam-g1-math-final/questions'

/** 新版玩法的一題：可以有情境說明＋1～2 個小步驟 */
export type PlayItem = {
  id: string
  /** 題型家族（如「劃掉算剩幾個」），錯題重練時出同一類的新題 */
  family?: string
  /** 國語：答錯時記進錯字本的字 */
  wrongChar?: string
  /** 閩南語：答錯時記進錯題本的語詞 */
  wrongTw?: { lessonId: number; tw: string }
  intro?: string
  steps: ExamStep[]
}

/** 一個單元的新版玩法：出一輪題目，或依題型家族出一題 */
export type MathPlayUnit = {
  round: (mode: import('../../lib/mathModes').MathModeId) => PlayRound
  families: Record<string, () => PlayItem>
}

/** 一輪練習：題目＋這輪學會了什麼 */
export type PlayRound = {
  items: PlayItem[]
  learn: string[]
}
