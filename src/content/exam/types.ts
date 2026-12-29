/**
 * 期末考共用型別：題型（ExamStep）、畫面元素（ExamVisual）、題目與關卡
 * 數學、國語等各科期末考都用這一份
 */

export type ExamVisual =
  /** 放大的一個字（田字格）；答完會播一次筆順（台灣教育部標準） */
  | { type: 'bigChar'; char: string }
  | { type: 'stars'; count: number }
  | { type: 'shapes'; circles: number; squares: number }
  | {
      type: 'clock'
      hour: number
      minute: number
      /** 不畫長針（例如要孩子自己畫） */
      noMinute?: boolean
      /** 鐘面上脫落的數字（顯示成空格） */
      missing?: number[]
      /** 目前要填的空格 */
      highlight?: number
      caption?: string
    }
  | { type: 'table'; head: string[]; rows: string[][] }
  /** 多個鐘面並排（如時刻表） */
  | { type: 'clocks'; items: { hour: number; minute: number; caption: string }[] }
  | { type: 'cards'; values: number[]; crossed: number[] }
  /** 幾堆圖示並排（如左邊 3 顆、右邊 4 顆） */
  /** 格子上的長條（比長短、數格子）；offset 是起點往右空幾格 */
  | { type: 'bars'; bars: ExamBar[]; grid?: boolean; ruler?: boolean }
  /** 十格板：先放 a 個（紅），再放 b 個（藍），最後 crossed 個打 ✕ */
  | { type: 'tenFrame'; a: number; b?: number; crossed?: number }
  /** 月曆：startDay＝1 號是星期幾（0＝日），marks＝圈起來的日期 */
  | { type: 'calendar'; month: number; startDay: number; days: number; marks?: number[] }
  /** 一堆硬幣（1、5、10 元） */
  | { type: 'coins'; coins: number[] }
  /** 排成一排的隊伍（左邊是前面） */
  | { type: 'row'; items: string[] }
  /** 一堆形狀（token 見 ExamShapeToken） */
  | { type: 'shapeSet'; items: string[] }
  /** crossed：這一堆最後幾個畫上 ✕（被拿走的） */
  | {
      type: 'groups'
      groups: { emoji: string; count: number; label?: string; crossed?: number }[]
    }

export type ExamBar = { label: string; color: string; length: number; offset?: number }

/** 小題共用欄位：context 是接續小題要重新看到的題目情境 */
type StepBase = {
  context?: string
  /** 出題時念給孩子聽的內容（有「再聽一次」按鈕） */
  speak?: string
  /** 有短文（passage）時，在短文裡標出這一句 */
  highlight?: string
}

export type ExamStep = StepBase &
  (
  /** 看注音寫國字：在田字格手寫（台灣標準筆順），寫錯 3 次才提示，被提示過就算錯 */
  | {
      kind: 'write'
      prompt: string
      char: string
      visual?: ExamVisual
    }
  | {
      kind: 'choice'
      prompt: string
      choices: string[]
      answer: string
      visual?: ExamVisual
    }
  | {
      kind: 'number'
      prompt: string
      answer: number
      /** 答案後面的單位，如「顆」 */
      unit?: string
      visual?: ExamVisual
    }
  | {
      kind: 'equation'
      prompt: string
      a: number
      op: '+' | '-'
      b: number
      c: number
      /** 加法交換位置也算對 */
      commutative?: boolean
      /** 其他也算對的算式（如「任選一種買法」） */
      alts?: { a: number; b: number; c: number }[]
      /** 不能和同一題第幾個小題（0 起算）寫一樣的算式（加法前後對調也算一樣） */
      notSameAs?: number
      visual?: ExamVisual
    }
  | {
      kind: 'multi'
      prompt: string
      choices: string[]
      answers: string[]
      visual?: ExamVisual
    }
  | {
      kind: 'order'
      prompt: string
      /** 畫面上的排列（題目原順序） */
      items: string[]
      /** 正確先後順序 */
      answerOrder: string[]
      /** 排的時候即時顯示組好的句子（句型拼拼） */
      preview?: boolean
      visual?: ExamVisual
    }
  | {
      kind: 'draw'
      prompt: string
      groups: { label: string; count: number }[]
    }
  | {
      kind: 'groupTen'
      prompt: string
      count: number
    }
  | {
      kind: 'clockTap'
      prompt: string
      hour: number
      minute: number
      answer: number
    }
  /** 點一點：cross＝把拿走的劃掉（減法）；count＝點一個數一個、點出幾個 */
  | {
      kind: 'takeAway'
      prompt: string
      emoji: string
      total: number
      take: number
      mark?: 'cross' | 'count'
    }
  /** 從一排裡點出一個（第幾個、哪一個形狀）；labels 是答案的文字說法 */
  | {
      kind: 'tapOne'
      prompt: string
      items: string[]
      answer: number
      labels?: string[]
      visual?: ExamVisual
    }
  /** 先把長條一條一條推到起點對齊，再選最長／最短 */
  | {
      kind: 'align'
      prompt: string
      bars: ExamBar[]
      ask: 'long' | 'short'
    }
  /** 連連看：從左邊拉線到右邊（或點左邊再點右邊）；pairs[i]＝左邊第 i 個配右邊第幾個 */
  | {
      kind: 'match'
      prompt: string
      left: string[]
      right: string[]
      pairs: number[]
      /** 答案說明用：右邊每一個的文字說法 */
      rightLabels?: string[]
    }
  /** 一個一個放進對的分類箱 */
  | {
      kind: 'sortBins'
      prompt: string
      bins: string[]
      items: { token: string; name: string; bin: number }[]
    }
  /** 先選標點，再點句子裡要放的位置；at＝放在第幾個字後面 */
  | {
      kind: 'punctPlace'
      prompt: string
      text: string
      at: number
      mark: string
      marks: string[]
    }
  /** 拿錢：點硬幣放進盤子，湊出剛好的錢 */
  | {
      kind: 'payCoins'
      prompt: string
      amount: number
      coins: number[]
    }
  /** 自己撥短針和長針，撥出指定時間 */
  | {
      kind: 'setClock'
      prompt: string
      hour: number
      minute: number
    }
  )

export type ExamQuestion = {
  no: number
  level: 1 | 2 | 3
  unit: string
  title: string
  /** 題幹（整題共用） */
  intro?: string
  /** 閱讀短文：固定在題目上方，捲動時也看得到 */
  passage?: { title?: string; text: string }
  steps: ExamStep[]
  /** 模擬考專用小題：避免後面的小題透露前面的答案 */
  mockSteps?: ExamStep[]
  /** 選項本身有順序（聲調、筆畫、ㄅㄆㄇ 標號、數字排列…），模擬考不打亂選項 */
  keepChoiceOrder?: boolean
  tip: {
    /** 小孩視角：這題學會了什麼 */
    learn: string[]
    /** 最容易踩的陷阱 */
    trap: string
  }
}

export type ExamStage = {
  level: 1 | 2 | 3
  name: string
  title: string
  focus: string
}

/** 期間限定活動設定；時間用台灣時區（+08:00） */
export type ExamEvent = {
  /** 進度儲存 key 的前綴（exam:<id>:…），上線後不要改，否則孩子的星星會不見 */
  id: string
  kicker: string
  title: string
  subtitle: string
  range: string
  /** 開放練習 */
  startsAt: string
  /** 最後練習日當天結束，之後不能再練習 */
  endsAt: string
  /** 結束後保留唯讀成果頁（獎狀、最高分、星星）到這個時間，之後首頁與專區都收起來 */
  resultsUntil: string
  /** 考試第一天，首頁與專區以它倒數 */
  examAt: string
}

/** 一份期末考：活動時間、關卡、題目、獎狀 */
export type ExamDef = {
  /** 網址用，例如 /exam/math */
  slug: string
  /** 科目名稱，例如「數學」 */
  subject: string
  event: ExamEvent
  stages: ExamStage[]
  questions: ExamQuestion[]
  badge: {
    name: string
    /** 獎狀印章上的字 */
    char: string
  }
}

/** 依模式取得小題（模擬考優先用 mockSteps） */
export function stepsFor(q: ExamQuestion, mock: boolean) {
  return mock && q.mockSteps ? q.mockSteps : q.steps
}
