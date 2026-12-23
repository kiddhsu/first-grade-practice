export type CharEntry = {
  char: string
  zhuyin: string
  radical: string
  words: string[]
}

export type SentencePattern = {
  id: string
  prompt: string
  /** 課文提示，例如缺空句，降低一年級拼句難度 */
  hint?: string
  tokens: string[]
  answer: string[]
  /** 照樣造句：換一個詞，句型不變 */
  remix?: { ask: string; choices: string[]; answer: string }
}

export type PunctItem = {
  id: string
  before: string
  after: string
  options: string[]
  answer: string
}

export type Lesson = {
  lessonId: number
  title: string
  writingChars: CharEntry[]
  readingChars: CharEntry[]
  sentencePatterns: SentencePattern[]
  punctuationItems: PunctItem[]
}

export type GameMode =
  | 'stroke'
  | 'recognize'
  | 'radical'
  | 'punct'
  | 'sentence'

/** 數學複習用：記住答錯的題（含選項，方便重練） */
export type MathWrongItem = {
  id: string
  kind: string
  mode: string
  prompt: string
  answer: string
  choices: string[]
  visual?:
    | { type: 'dots'; count: number; emoji: string }
    | { type: 'bars'; a: number; b: number; ask: 'longer' | 'shorter' }
    | { type: 'shape'; name: string }
    | { type: 'clock'; hour: number; half: boolean }
    | { type: 'coins'; ones: number; fives: number; tens: number }
  /** 新版玩法的錯題：記住是哪一類題目，重練時出同一類的新題（沒有這欄就是舊版四選一） */
  play?: { family: string; itemId: string }
}

/** 閩南語複習用：記住答錯的題 */
export type TwWrongItem = {
  id: string
  lessonId: number
  mode: string
  prompt: string
  highlight?: string
  hint?: string
  picture?: string
  tianzi?: boolean
  answer: string
  choices: string[]
}

/** 錯題本的科目 */
export type WrongSubject = 'chinese' | 'math' | 'tw'

/** 錯題本的一筆：答錯哪一題就記哪一題，重練時照原題出 */
export type WrongEntry = {
  /** 同一題只記一筆 */
  id: string
  subject: WrongSubject
  /** 在哪裡錯的，如「第 1 課・標點偵探」「期末考第 12 題」 */
  from: string
  /** 原題 */
  item: import('./content/math-play/types').PlayItem
  /** 數學：重練時出同一類的新題，不讓孩子背答案 */
  math?: { kind: string; family: string }
  at: number
}

export type ProgressState = {
  stars: Record<string, number>
  /** 錯題本 */
  wrongBook: WrongEntry[]
  /**
   * 錯題本裡練掉的題目：題目 id → 拿掉的時間。
   * 雲端合併時用來判斷，避免另一台裝置把已經練掉的錯題加回來。
   */
  wrongCleared: Record<string, number>
  /** 舊版錯字本（打開錯題本時會搬進 wrongBook） */
  wrongChars: string[]
  /** 舊版數學錯題（同上） */
  wrongMath: MathWrongItem[]
  /** 舊版閩南語錯題（同上） */
  wrongTw: TwWrongItem[]
  sessionStartedAt: number | null
  restPromptDismissedUntil: number | null
}
