/**
 * 期間限定：數學一上期末考衝刺（21 題，全題型互動化）
 * 題目整理自《數學系爸爸精選必考 21 題｜國小數學 1 上期末考・超重點複習卷》
 * 範圍：第 6 單元（10 以內的加法）～ 第 9 單元（時間）
 */

export type ExamVisual =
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
}

export type ExamStep = StepBase &
  (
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
  /** 連連看：左邊點一個，再點右邊配對的；pairs[i]＝左邊第 i 個配右邊第幾個 */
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
  steps: ExamStep[]
  /** 模擬考專用小題：避免後面的小題透露前面的答案 */
  mockSteps?: ExamStep[]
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

export const EXAM_STAGES: ExamStage[] = [
  { level: 1, name: '第一關', title: '初級：基礎必拿分', focus: '核心定義・基本運算・數序與時間基礎' },
  { level: 2, name: '第二關', title: '中級：段考決勝題', focus: '心算卡配對・連續倒數・1 小時鐘面變化' },
  { level: 3, name: '第三關', title: '困難：素養壓軸題', focus: '跨概念整合・逆向思考・生活素養壓軸' },
]

const U6 = '第 6 單元｜10 以內的加法'
const U7 = '第 7 單元｜10 以內的減法'
const U8 = '第 8 單元｜30 以內的數'
const U9 = '第 9 單元｜時間'

const SNACK_TABLE: ExamVisual = {
  type: 'table',
  head: ['水果糖', '蘇打餅', '海苔卷', '布丁', '優格'],
  rows: [['2 元', '3 元', '5 元', '7 元', '8 元']],
}

const SCORE_TABLE: ExamVisual = {
  type: 'table',
  head: ['小宇', '小晴', '阿維', '小庭', '小傑'],
  rows: [['10 分', '6 分', '2 分', '5 分', '？分']],
}

const SCORE_TABLE_FILLED: ExamVisual = {
  type: 'table',
  head: ['小宇', '小晴', '阿維', '小庭', '小傑'],
  rows: [['10 分', '6 分', '2 分', '5 分', '3 分']],
}

const DOOR_CARDS = [17, 20, 23, 26, 29]

const SCHOOL_CLOCK = {
  type: 'clock',
  hour: 4,
  minute: 30,
  noMinute: true,
} as const

export const examQuestions: ExamQuestion[] = [
  // ───────── 第一關｜初級 ─────────
  {
    no: 1,
    level: 1,
    unit: U6,
    title: '畫 ○ 算算看與基本加法列式',
    intro: '桌上有 3 顆奇異果和 4 顆百香果，桌上一共有幾顆水果？先畫 ○ 再用算式記下來。',
    steps: [
      {
        kind: 'draw',
        prompt: '先畫 ○：奇異果幾顆就畫幾個，百香果也一樣。',
        groups: [
          { label: '奇異果', count: 3 },
          { label: '百香果', count: 4 },
        ],
      },
      { kind: 'equation', prompt: '用算式記下來', a: 3, op: '+', b: 4, c: 7, commutative: true },
      { kind: 'number', prompt: '答：一共有幾顆水果？', answer: 7, unit: '顆' },
    ],
    tip: {
      learn: [
        '看到幾顆就畫幾個 ○，畫整齊比較好數',
        '把兩堆合起來，用「＋」寫成 3 ＋ 4 ＝ 7',
      ],
      trap: '圈圈畫得亂七八糟，自己都數不清楚。畫整齊一點，一個一個數！',
    },
  },
  {
    no: 2,
    level: 1,
    unit: U6,
    title: '0 的加法與湊 10 計算',
    steps: [
      {
        kind: 'equation',
        prompt: '(1) 左邊盤子有 0 顆水餃，右邊盤子有 6 顆水餃，合起來共有幾顆水餃？寫出算式。',
        a: 0,
        op: '+',
        b: 6,
        c: 6,
        commutative: true,
      },
      { kind: 'number', prompt: '答：共有幾顆水餃？', answer: 6, unit: '顆', context: '左邊盤子有 0 顆水餃，右邊盤子有 6 顆水餃，合起來。' },
      { kind: 'number', prompt: '(2) 算算看：① 5 ＋ 5 ＝ ？', answer: 10 },
      { kind: 'number', prompt: '(2) 算算看：② 7 ＋ 0 ＝ ？', answer: 7 },
      { kind: 'number', prompt: '(2) 算算看：③ 1 ＋ 8 ＝ ？', answer: 9 },
    ],
    tip: {
      learn: [
        '空盤子也要寫 0，0 也是數字',
        '任何數加 0，還是原來的數',
        '5 ＋ 5 ＝ 10，剛好是兩隻手的手指',
      ],
      trap: '看到空盤子就只寫 6，忘了寫「0 ＋」。空空的也要寫 0 喔！',
    },
  },
  {
    no: 3,
    level: 1,
    unit: U7,
    title: '剩下型減法、減 0 與全部拿光',
    steps: [
      {
        kind: 'equation',
        prompt: '(1) 公車上原有 8 位乘客，到站後下車 5 位，公車上還有幾位乘客？寫出算式。',
        a: 8,
        op: '-',
        b: 5,
        c: 3,
      },
      { kind: 'number', prompt: '答：還有幾位乘客？', answer: 3, unit: '位', context: '公車上原有 8 位乘客，到站後下車 5 位。' },
      {
        kind: 'equation',
        prompt: '(2) 麵包店烤了 9 個菠蘿麵包，「一個都沒賣出去」，還剩下幾個？寫出算式。',
        a: 9,
        op: '-',
        b: 0,
        c: 9,
      },
      { kind: 'number', prompt: '答：還剩下幾個菠蘿麵包？', answer: 9, unit: '個', context: '麵包店烤了 9 個菠蘿麵包，一個都沒賣出去。' },
      { kind: 'number', prompt: '(3) 算算看：6 － 6 ＝ ？', answer: 0 },
    ],
    tip: {
      learn: [
        '下車、拿走、賣掉，都是變少，用「－」',
        '一個都沒賣出去＝減 0，數量不變',
        '全部拿光，自己減自己就是 0',
      ],
      trap: '「一個都沒賣出去」不是 9 － 9！沒賣出去就是減 0，麵包還是 9 個。',
    },
  },
  {
    no: 4,
    level: 1,
    unit: U8,
    title: '10 個一圈數到 30（29 再加 1）',
    intro: '把星星貼紙 10 個、10 個圈起來，再填一填。',
    steps: [
      { kind: 'groupTen', prompt: '點一排滿 10 個的星星，把它圈起來。', count: 29 },
      {
        kind: 'number',
        prompt: '(1) 圖上一共有幾張星星貼紙？',
        answer: 29,
        unit: '張',
        visual: { type: 'stars', count: 29 },
      },
      { kind: 'number', prompt: '(2) 再多貼 1 張，一共有幾張貼紙？', answer: 30, unit: '張' },
    ],
    tip: {
      learn: [
        '10 個圈成一圈，數起來又快又準',
        '2 圈是 20，再加 9 個就是 29',
        '29 再多 1 個，剛好湊滿 3 圈＝30',
      ],
      trap: '最後一排只有 9 個，不要看一眼就當成 10 個。一個一個數清楚！',
    },
  },
  {
    no: 5,
    level: 1,
    unit: U8,
    title: '30 以內順數與比大小',
    steps: [
      { kind: 'number', prompt: '(1) 按照數的順序填填看：\n18 — ？ — 20 — （ ）— 22 — （ ）', answer: 19 },
      { kind: 'number', prompt: '(1) 按照數的順序填填看：\n18 — 19 — 20 — ？ — 22 — （ ）', answer: 21 },
      { kind: 'number', prompt: '(1) 按照數的順序填填看：\n18 — 19 — 20 — 21 — 22 — ？', answer: 23 },
      { kind: 'choice', prompt: '(2) 把比較大的數圈起來：① 14 、 30', choices: ['14', '30'], answer: '30' },
      { kind: 'choice', prompt: '(2) 把比較大的數圈起來：② 29 、 24', choices: ['29', '24'], answer: '29' },
      { kind: 'choice', prompt: '(2) 把比較大的數圈起來：③ 17 、 21', choices: ['17', '21'], answer: '21' },
    ],
    tip: {
      learn: [
        '數數前先看：是一直變大，還是變小？',
        '比大小先看左邊的十位，十位大的就比較大',
        '21 有 2 個十，17 只有 1 個十，所以 21 大',
      ],
      trap: '17 的 7 比 21 的 1 大，就以為 17 比較大？不對！先比左邊的十位喔。',
    },
  },
  {
    no: 6,
    level: 1,
    unit: U9,
    title: '認讀幾點與幾點半',
    intro: '看鐘面填填看。（提示：粗的是短針，細長帶箭頭的是長針）',
    steps: [
      { kind: 'number', prompt: '(1) 短針指著幾？', answer: 3, visual: { type: 'clock', hour: 3, minute: 0 } },
      { kind: 'number', prompt: '(1) 長針指著幾？', answer: 12, visual: { type: 'clock', hour: 3, minute: 0 } },
      { kind: 'number', prompt: '(1) 是幾點？', answer: 3, unit: '點', visual: { type: 'clock', hour: 3, minute: 0 } },
      {
        kind: 'choice',
        prompt: '(2) 短針指在哪兩個數字的中間？',
        choices: ['10 和 11', '11 和 12', '12 和 1', '5 和 6'],
        answer: '11 和 12',
        visual: { type: 'clock', hour: 11, minute: 30 },
      },
      { kind: 'number', prompt: '(2) 長針指著幾？', answer: 6, visual: { type: 'clock', hour: 11, minute: 30 } },
      {
        kind: 'choice',
        prompt: '(2) 是幾點半？',
        choices: ['11 點半', '12 點半', '6 點半', '10 點半'],
        answer: '11 點半',
        visual: { type: 'clock', hour: 11, minute: 30 },
      },
    ],
    tip: {
      learn: [
        '粗粗短短的是短針，細長有箭頭的是長針',
        '長針指 12 是「幾點」，指 6 是「幾點半」',
        '短針還沒走到 12，就是 11 點半，不是 12 點半',
      ],
      trap: '短針靠近 12 的時候，很容易看成 12 點半。短針還沒走到 12，就是 11 點半！',
    },
  },
  {
    no: 7,
    level: 1,
    unit: U9,
    title: '事情先後順序與花的時間比較長',
    steps: [
      {
        kind: 'choice',
        prompt: '(1) 做哪一件事花的時間比較長？',
        choices: ['燉一鍋玉米濃湯', '擦乾淨一張書桌'],
        answer: '燉一鍋玉米濃湯',
      },
      {
        kind: 'order',
        prompt: '(2) 小彤要寄一張明信片給奶奶，照事情發生的先後順序，依序點 1、2、3。',
        items: ['投進郵筒寄出', '拿出筆和明信片', '寫上祝福的話和地址'],
        answerOrder: ['拿出筆和明信片', '寫上祝福的話和地址', '投進郵筒寄出'],
      },
    ],
    tip: {
      learn: [
        '燉湯要等很久，擦桌子一下就好了',
        '做事有先後：先準備、再動手、最後完成',
      ],
      trap: '「拿出筆」和「寫上祝福」的順序不要顛倒。沒拿筆怎麼寫呢？',
    },
  },

  // ───────── 第二關｜中級 ─────────
  {
    no: 8,
    level: 2,
    unit: U6,
    title: '心算卡等值配對（答案一樣連起來）',
    intro: '把答案一樣的心算卡配成一對。',
    steps: [
      {
        kind: 'choice',
        prompt: '① 2 ＋ 6 要和哪一張配對？',
        choices: ['ㄅ. 6 ＋ 4', 'ㄆ. 5 ＋ 3', 'ㄇ. 7 ＋ 2'],
        answer: 'ㄆ. 5 ＋ 3',
      },
      {
        kind: 'choice',
        prompt: '② 4 ＋ 5 要和哪一張配對？',
        choices: ['ㄅ. 6 ＋ 4', 'ㄆ. 5 ＋ 3', 'ㄇ. 7 ＋ 2'],
        answer: 'ㄇ. 7 ＋ 2',
      },
      {
        kind: 'choice',
        prompt: '③ 3 ＋ 7 要和哪一張配對？',
        choices: ['ㄅ. 6 ＋ 4', 'ㄆ. 5 ＋ 3', 'ㄇ. 7 ＋ 2'],
        answer: 'ㄅ. 6 ＋ 4',
      },
    ],
    tip: {
      learn: [
        '先把每張卡的答案算出來，再找一樣的',
        '不一樣的加法，也可以算出一樣的答案',
      ],
      trap: '看到兩張卡都有 7 就連在一起？不行喔！先把答案算出來再配對。',
    },
  },
  {
    no: 9,
    level: 2,
    unit: U6,
    title: '「兩袋」同數相加與過濾多餘條件',
    steps: [
      {
        kind: 'equation',
        prompt: '(1) 一袋小餐包有 4 顆，媽媽買了 2 袋，媽媽一共買了幾顆小餐包？寫出算式。',
        a: 4,
        op: '+',
        b: 4,
        c: 8,
      },
      { kind: 'number', prompt: '答：一共買了幾顆小餐包？', answer: 8, unit: '顆', context: '一袋小餐包有 4 顆，媽媽買了 2 袋。' },
      {
        kind: 'equation',
        prompt: '(2) 原本有 10 顆網球，早上練習撿了 3 顆進袋子，下午又撿了 6 顆進袋子，今天一共撿了幾顆網球進袋子？寫出算式。',
        a: 3,
        op: '+',
        b: 6,
        c: 9,
        commutative: true,
      },
      { kind: 'number', prompt: '答：一共撿了幾顆網球？', answer: 9, unit: '顆', context: '原本有 10 顆網球，早上撿了 3 顆進袋子，下午又撿了 6 顆進袋子。' },
    ],
    tip: {
      learn: [
        '2 袋、每袋 4 顆，就是 4 ＋ 4',
        '題目裡的數字，不一定每個都要用',
        '算完想一想：這個答案合理嗎？',
      ],
      trap: '不要把「4 顆」和「2 袋」直接加起來變成 4 ＋ 2。2 袋就是 4 顆再 4 顆！',
    },
  },
  {
    no: 10,
    level: 2,
    unit: U7,
    title: '同數字加減辨別對照（吃掉 vs 又買）',
    intro: '讀一讀，選出正確的算式，再算出答案。',
    steps: [
      {
        kind: 'choice',
        prompt: '(1) 哥哥原來有 7 塊海苔，「吃掉了」3 塊，哥哥還剩下幾塊海苔？選出正確的算式。',
        choices: ['7 ＋ 3', '7 － 3'],
        answer: '7 － 3',
      },
      { kind: 'number', prompt: '(1) 7 － 3 ＝ ？哥哥剩幾塊？', answer: 4, unit: '塊' },
      {
        kind: 'choice',
        prompt: '(2) 妹妹原來有 7 塊海苔，「又買了」3 塊，妹妹現在一共有幾塊海苔？選出正確的算式。',
        choices: ['7 ＋ 3', '7 － 3'],
        answer: '7 ＋ 3',
      },
      { kind: 'number', prompt: '(2) 7 ＋ 3 ＝ ？妹妹有幾塊？', answer: 10, unit: '塊' },
    ],
    tip: {
      learn: [
        '吃掉 → 變少 → 用「－」',
        '又買 → 變多 → 用「＋」',
        '數字一樣，意思不一樣，算法就不一樣',
      ],
      trap: '寫太快、沒看清楚，兩題都選一樣的符號。先想：是變多還是變少？',
    },
  },
  {
    no: 11,
    level: 2,
    unit: U7,
    title: '一一對應拿走型與比較型減法',
    steps: [
      {
        kind: 'equation',
        prompt: '(1) 老師買了 9 瓶鮮奶，分給 4 位值日生「每人喝 1 瓶」，還剩下幾瓶鮮奶？寫出算式。',
        a: 9,
        op: '-',
        b: 4,
        c: 5,
      },
      { kind: 'number', prompt: '答：還剩下幾瓶鮮奶？', answer: 5, unit: '瓶', context: '老師買了 9 瓶鮮奶，分給 4 位值日生每人喝 1 瓶。' },
      {
        kind: 'equation',
        prompt: '(2) 筆筒裡有 8 枝藍筆和 3 枝紅筆，紅筆比藍筆「少幾枝」？寫出算式。',
        a: 8,
        op: '-',
        b: 3,
        c: 5,
      },
      { kind: 'number', prompt: '答：紅筆少幾枝？', answer: 5, unit: '枝', context: '筆筒裡有 8 枝藍筆和 3 枝紅筆，紅筆比藍筆少幾枝？' },
    ],
    tip: {
      learn: [
        '4 個人每人喝 1 瓶＝一共喝掉 4 瓶',
        '想不通的時候，畫圖就看懂了',
        '問「少幾枝」，也是用減法',
      ],
      trap: '不要被「每人喝 1 瓶」騙了，寫成 9 － 1。4 個人就喝掉 4 瓶喔！',
    },
  },
  {
    no: 12,
    level: 2,
    unit: U8,
    title: '看圖數數比多比少＋連續拿走 1 個倒數',
    steps: [
      {
        kind: 'number',
        prompt: '(1) 數一數，圓形有幾個？',
        answer: 16,
        unit: '個',
        visual: { type: 'shapes', circles: 16, squares: 19 },
      },
      {
        kind: 'number',
        prompt: '(1) 數一數，正方形有幾個？',
        answer: 19,
        unit: '個',
        visual: { type: 'shapes', circles: 16, squares: 19 },
      },
      {
        kind: 'choice',
        prompt: '(1) 圓形比正方形（多／少）？',
        choices: ['多', '少'],
        answer: '少',
        visual: { type: 'shapes', circles: 16, squares: 19 },
      },
      {
        kind: 'number',
        prompt: '(2) 筆袋裡原來有 24 枝彩色筆，姐姐拿走 1 枝，剩下幾枝？',
        answer: 23,
        unit: '枝',
      },
      { kind: 'number', prompt: '(2) 弟弟再拿走 1 枝，剩下幾枝？', answer: 22, unit: '枝', context: '筆袋裡原來有 24 枝彩色筆，姐姐先拿走 1 枝。' },
    ],
    tip: {
      learn: [
        '東西很多的時候，10 個 10 個數',
        '先看清楚是「誰比誰」，再回答多或少',
        '每拿走 1 個，就往回數 1',
      ],
      trap: '看到 19 比較大，就直接選「多」？要看清楚是「圓形比正方形」喔！',
    },
  },
  {
    no: 13,
    level: 2,
    unit: U8,
    title: '30 人排隊買車輪餅（序數進階）',
    intro: '有 30 個人正在排隊買車輪餅，想一想並填填看。',
    steps: [
      { kind: 'number', prompt: '(1) 小安排在第 25 個，他的前面共有幾個人？', answer: 24, unit: '個人' },
      { kind: 'number', prompt: '(2) 小彤的前面排了 26 個人，小彤排在第幾個？', answer: 27 },
      { kind: 'number', prompt: '(2) 排在小彤「後一個」的人是第幾個？', answer: 28, context: '有 30 個人排隊買車輪餅，小彤的前面排了 26 個人。' },
    ],
    tip: {
      learn: [
        '前面有 26 個人，我自己是第 27 個',
        '排第 25 個，前面就有 24 個人',
        '先找到自己，再往後數',
      ],
      trap: '最容易忘記算自己！前面有 26 個人，我自己是第 27 個，後一個才是第 28 個。',
    },
  },
  {
    no: 14,
    level: 2,
    unit: U9,
    title: '看鐘面讀出「開始時刻 → 結束時刻」',
    intro: '看鐘面填出阿翰做這兩件事的開始和結束時刻。',
    steps: [
      {
        kind: 'number',
        prompt: '(1) 練書法開始：下午幾點？',
        answer: 3,
        unit: '點',
        visual: { type: 'clock', hour: 3, minute: 0, caption: '練書法開始' },
      },
      {
        kind: 'number',
        prompt: '(1) 練書法結束：下午幾點？',
        answer: 4,
        unit: '點',
        visual: { type: 'clock', hour: 4, minute: 0, caption: '練書法結束' },
      },
      {
        kind: 'number',
        prompt: '(2) 午休睡覺開始：下午幾點？',
        answer: 1,
        unit: '點',
        visual: { type: 'clock', hour: 1, minute: 0, caption: '午休睡覺開始' },
      },
      {
        kind: 'number',
        prompt: '(2) 午休睡覺結束：下午幾點？',
        answer: 2,
        unit: '點',
        visual: { type: 'clock', hour: 2, minute: 0, caption: '午休睡覺結束' },
      },
    ],
    tip: {
      learn: [
        '長針都指著 12，就是整點',
        '過了 1 小時，短針往前走 1 格',
      ],
      trap: '不要把「開始」和「結束」的鐘看反了，數字也要記得寫上去。',
    },
  },

  // ───────── 第三關｜困難 ─────────
  {
    no: 15,
    level: 3,
    unit: U6,
    title: '【素養應用】合作社 10 元點心剛好花完',
    intro: '學校合作社五種點心的價格如下表。',
    steps: [
      {
        kind: 'multi',
        prompt: '(1) 小均買了兩樣點心，算式寫 3 ＋ 5 ＝ 8，請問小均買了哪兩樣？（選 2 樣）',
        choices: ['水果糖', '蘇打餅', '海苔卷', '布丁', '優格'],
        answers: ['蘇打餅', '海苔卷'],
        visual: SNACK_TABLE,
      },
      {
        kind: 'multi',
        prompt: '(2) 小柔帶了 10 元，想買「兩樣不同」的點心且剛好把 10 元花完，有哪兩種買法？（選 2 個）',
        choices: ['水果糖＋優格', '海苔卷＋海苔卷', '蘇打餅＋布丁', '布丁＋優格', '水果糖＋布丁'],
        answers: ['水果糖＋優格', '蘇打餅＋布丁'],
        visual: SNACK_TABLE,
      },
      {
        kind: 'equation',
        prompt: '買法一：水果糖和優格，寫出算式。',
        a: 2,
        op: '+',
        b: 8,
        c: 10,
        commutative: true,
        visual: SNACK_TABLE,
      },
      {
        kind: 'equation',
        prompt: '買法二：蘇打餅和布丁，寫出算式。',
        a: 3,
        op: '+',
        b: 7,
        c: 10,
        commutative: true,
        visual: SNACK_TABLE,
      },
    ],
    tip: {
      learn: [
        '看算式裡的數字，回去表格找是哪一樣點心',
        '湊 10 的好朋友：2 和 8、3 和 7',
        '「兩樣不同」就不能買兩個一樣的',
      ],
      trap: '5 ＋ 5 也是 10，可是兩個都是海苔卷，不是「兩樣不同」喔！',
    },
  },
  {
    no: 16,
    level: 3,
    unit: U7,
    title: '【素養應用】運動會投球記分板',
    intro: '五位小朋友比賽投球，每人投 10 球，進 1 球得 1 分，得分如下表。',
    steps: [
      {
        kind: 'choice',
        prompt: '(1) 小宇寫出算式 10 － 6 ＝ 4，說：「我比她多 4 分！」小宇是和誰比分數？',
        choices: ['小晴', '阿維', '小庭', '小傑'],
        answer: '小晴',
        visual: SCORE_TABLE,
      },
      {
        kind: 'equation',
        prompt: '(2) 小傑說：「我比小晴少 3 分。」小傑得幾分？寫出算式。',
        a: 6,
        op: '-',
        b: 3,
        c: 3,
        visual: SCORE_TABLE,
      },
      { kind: 'number', prompt: '答：小傑得到幾分？', answer: 3, unit: '分', visual: SCORE_TABLE, context: '小傑說：「我比小晴少 3 分。」' },
      {
        kind: 'equation',
        prompt: '(3) 五個人裡面，最高分和最低分相差幾分？寫出算式。',
        a: 10,
        op: '-',
        b: 2,
        c: 8,
        visual: SCORE_TABLE_FILLED,
      },
      { kind: 'number', prompt: '答：相差幾分？', answer: 8, unit: '分', visual: SCORE_TABLE_FILLED, context: '五個人裡面，最高分和最低分相差幾分？' },
    ],
    tip: {
      learn: [
        '看懂表格，找到每個人的分數',
        '「我比她多 4 分」要先想：誰比較多？',
        '最高分減最低分，就是相差幾分',
      ],
      trap: '剛算出小傑 3 分，就以為他最低分？再看一次表格，阿維只有 2 分！',
    },
  },
  {
    no: 17,
    level: 3,
    unit: U7,
    title: '【素養題組】手工餅乾禮盒（鎖定類別＋反推減數）',
    intro: '烘焙課烤了 5 片巧克力餅乾和 4 片奶油餅乾。',
    steps: [
      {
        kind: 'equation',
        prompt: '(1) 一共烤了幾片餅乾？寫出算式。',
        a: 5,
        op: '+',
        b: 4,
        c: 9,
        commutative: true,
      },
      { kind: 'number', prompt: '答：一共烤了幾片餅乾？', answer: 9, unit: '片', context: '烘焙課烤了 5 片巧克力餅乾和 4 片奶油餅乾。' },
      {
        kind: 'equation',
        prompt: '(2) 弟弟吃掉了 3 片「巧克力餅乾」，還剩下幾片巧克力餅乾？寫出算式。',
        a: 5,
        op: '-',
        b: 3,
        c: 2,
      },
      { kind: 'number', prompt: '答：還剩下幾片巧克力餅乾？', answer: 2, unit: '片', context: '烘焙課烤了 5 片巧克力餅乾，弟弟吃掉了 3 片巧克力餅乾。' },
      {
        kind: 'number',
        prompt: '(3) 接著妹妹吃了一些奶油餅乾，媽媽寫出算式 4 － 1 ＝ 3，說：「還剩下 3 片奶油餅乾。」妹妹吃了幾片奶油餅乾？',
        answer: 1,
        unit: '片',
      },
    ],
    tip: {
      learn: [
        '問巧克力餅乾，就只算巧克力餅乾',
        '同一種東西才能放在一起算',
        '算式裡被減掉的數，就是吃掉的',
      ],
      trap: '問巧克力餅乾，不要拿全部的 9 片去減。4 － 1 ＝ 3 裡，吃掉的是 1，不是 3 喔！',
    },
  },
  {
    no: 18,
    level: 3,
    unit: U8,
    title: '【素養推理】森林小屋門牌密碼',
    intro: '小兔子的森林小屋門牌是下面五張數字卡中的其中一張。照提示一張一張劃掉。',
    steps: [
      {
        kind: 'choice',
        prompt: '提示一：門牌號碼比 18 大。哪一張要劃掉？',
        choices: ['17', '20', '23', '26', '29'],
        answer: '17',
        visual: { type: 'cards', values: DOOR_CARDS, crossed: [] },
      },
      {
        kind: 'choice',
        prompt: '提示二：門牌號碼比 28 小。哪一張要劃掉？',
        choices: ['20', '23', '26', '29'],
        answer: '29',
        visual: { type: 'cards', values: DOOR_CARDS, crossed: [17] },
      },
      {
        kind: 'multi',
        prompt: '提示三：門牌號碼比 23 大。哪些要劃掉？（全部選出來）',
        choices: ['20', '23', '26'],
        answers: ['20', '23'],
        visual: { type: 'cards', values: DOOR_CARDS, crossed: [17, 29] },
      },
      {
        kind: 'number',
        prompt: '答：小兔子的門牌號碼是幾號？',
        answer: 26,
        unit: '號',
        visual: { type: 'cards', values: DOOR_CARDS, crossed: [17, 29, 20, 23] },
      },
    ],
    tip: {
      learn: [
        '看一個提示，就劃掉不合的卡',
        '劃到只剩一張，就是答案',
        '「比 23 大」不包含 23 自己',
      ],
      trap: '「比 23 大」不包含 23 自己，23 也要劃掉喔！',
    },
  },
  {
    no: 19,
    level: 3,
    unit: U8,
    title: '【素養應用】限量 25 份草莓鬆餅排隊問題',
    intro: '園遊會攤位限量販售 25 份草莓鬆餅，每個人排隊限買 1 份。',
    steps: [
      { kind: 'number', prompt: '(1) 小恩排隊時，他的「前面有 22 個人」，小恩排在第幾個？', answer: 23 },
      { kind: 'choice', prompt: '(1) 小恩買得到鬆餅嗎？', choices: ['買得到', '買不到'], answer: '買得到', context: '鬆餅限量 25 份，每人限買 1 份。小恩的前面有 22 個人。' },
      { kind: 'number', prompt: '(2) 小恩後面依序排了小文、小樂，再後面是小豪。小豪排在第幾個？', answer: 26 },
      { kind: 'choice', prompt: '(2) 小豪買得到鬆餅嗎？', choices: ['買得到', '買不到'], answer: '買不到', context: '鬆餅限量 25 份。小恩後面依序排了小文、小樂，再後面是小豪。' },
      { kind: 'number', prompt: '(3) 老闆最少還要再多做幾份鬆餅，小豪才買得到？', answer: 1, unit: '份', context: '鬆餅限量 25 份，每人限買 1 份。小恩前面有 22 個人，小恩後面依序是小文、小樂、小豪。' },
    ],
    tip: {
      learn: [
        '前面有幾個人，自己就是那個數再加 1',
        '跟限量的數比一比，就知道買不買得到',
        '差幾份，老闆就要多做幾份',
      ],
      trap: '「前面有 22 個人」不是排第 22 個！一錯就會連著錯好幾題，記得加上自己。',
    },
  },
  {
    no: 20,
    level: 3,
    unit: U9,
    title: '【素養應用】動物園校外教學時刻表',
    intro: '一年級校外教學去動物園，先看鐘面填出時刻，再依時間先後排順序。',
    steps: [
      {
        kind: 'number',
        prompt: '野餐吃便當：中午幾點？',
        answer: 12,
        unit: '點',
        visual: { type: 'clock', hour: 12, minute: 0, caption: '野餐吃便當' },
      },
      {
        kind: 'number',
        prompt: '入園看企鵝：上午幾點半？',
        answer: 9,
        unit: '點半',
        visual: { type: 'clock', hour: 9, minute: 30, caption: '入園看企鵝' },
      },
      {
        kind: 'number',
        prompt: '搭遊覽車回校：下午幾點半？',
        answer: 2,
        unit: '點半',
        visual: { type: 'clock', hour: 2, minute: 30, caption: '搭遊覽車回校' },
      },
      {
        kind: 'number',
        prompt: '看長頸鹿：上午幾點半？',
        answer: 10,
        unit: '點半',
        visual: { type: 'clock', hour: 10, minute: 30, caption: '看長頸鹿' },
      },
      {
        kind: 'order',
        prompt: '依時間先後，依序點 1、2、3、4。',
        items: [
          '中午 12 點　野餐吃便當',
          '上午 9 點半　入園看企鵝',
          '下午 2 點半　搭遊覽車回校',
          '上午 10 點半　看長頸鹿',
        ],
        answerOrder: [
          '上午 9 點半　入園看企鵝',
          '上午 10 點半　看長頸鹿',
          '中午 12 點　野餐吃便當',
          '下午 2 點半　搭遊覽車回校',
        ],
      },
      { kind: 'number', prompt: '【延伸問答】上午 9 點半到上午 10 點半，一共經過了幾小時？', answer: 1, unit: '小時' },
    ],
    tip: {
      learn: [
        '一天的順序：上午 → 中午 → 下午',
        '數字小不一定比較早，要先看是上午還是下午',
        '9 點半到 10 點半，經過 1 小時',
      ],
      trap: '2 比 9、10、12 小，就以為下午 2 點半最早？下午比上午晚喔！',
    },
  },
  {
    no: 21,
    level: 3,
    unit: U9,
    title: '【壓軸素養】補齊教室掛鐘並畫出放學時刻',
    intro: '教室裡的掛鐘有四個數字脫落了，而且目前只有短針，指在 4 和 5 的正中間。',
    steps: [
      {
        kind: 'choice',
        prompt: '(1) 鐘面「最上面」的空格要填幾？',
        choices: ['12', '3', '6', '9'],
        answer: '12',
        visual: { ...SCHOOL_CLOCK, missing: [12, 3, 6, 9], highlight: 12 },
      },
      {
        kind: 'choice',
        prompt: '(1) 鐘面「右邊」的空格要填幾？',
        choices: ['12', '3', '6', '9'],
        answer: '3',
        visual: { ...SCHOOL_CLOCK, missing: [3, 6, 9], highlight: 3 },
      },
      {
        kind: 'choice',
        prompt: '(1) 鐘面「最下面」的空格要填幾？',
        choices: ['12', '3', '6', '9'],
        answer: '6',
        visual: { ...SCHOOL_CLOCK, missing: [6, 9], highlight: 6 },
      },
      {
        kind: 'choice',
        prompt: '(1) 鐘面「左邊」的空格要填幾？',
        choices: ['12', '3', '6', '9'],
        answer: '9',
        visual: { ...SCHOOL_CLOCK, missing: [9], highlight: 9 },
      },
      {
        kind: 'clockTap',
        prompt: '(2) 安親班在下午 4 點半放學，長針要指著哪個數字？點鐘面上的數字，把長針畫出來。',
        hour: 4,
        minute: 30,
        answer: 6,
      },
      { kind: 'number', prompt: '(3) 爸爸晚半小時來接（下午 5 點），那時候短針指著幾？', answer: 5 },
      { kind: 'number', prompt: '(3) 下午 5 點，長針指著幾？', answer: 12, context: '爸爸晚半小時來接，是下午 5 點。' },
    ],
    tip: {
      learn: [
        '鐘面上：12 在上、3 在右、6 在下、9 在左',
        '幾點半的時候，長針指著 6',
        '整點的時候，長針指著 12',
      ],
      trap: '3 和 9 不要左右寫反：3 在右邊，9 在左邊。也不要把 4 點半看成 5 點半。',
    },
  },
]

/* ───────── 模擬考專用小題 ─────────
 * 練習模式邊做邊公布答案，後面的小題帶出前面的正解沒關係；
 * 模擬考不公布對錯，所以這幾題改成「不帶答案」或「合併成同一步」。
 */
const ALL_CARDS = ['17', '20', '23', '26', '29']
const NO_CROSS: ExamVisual = { type: 'cards', values: DOOR_CARDS, crossed: [] }
const ZOO_CLOCKS: ExamVisual = {
  type: 'clocks',
  items: [
    { hour: 12, minute: 0, caption: '中午（ ）點\n野餐吃便當' },
    { hour: 9, minute: 30, caption: '上午（ ）點半\n入園看企鵝' },
    { hour: 2, minute: 30, caption: '下午（ ）點半\n搭遊覽車回校' },
    { hour: 10, minute: 30, caption: '上午（ ）點半\n看長頸鹿' },
  ],
}
const SEQ = '18 — ① — 20 — ② — 22 — ③'

const MOCK_STEPS: Record<number, (steps: ExamStep[]) => ExamStep[]> = {
  // 數列：三格都維持空白，不把前一格的答案填進去
  5: (s) => [
    { kind: 'number', prompt: `(1) 按照數的順序填填看：\n${SEQ}\n① 是多少？`, answer: 19 },
    { kind: 'number', prompt: `(1) 按照數的順序填填看：\n${SEQ}\n② 是多少？`, answer: 21 },
    { kind: 'number', prompt: `(1) 按照數的順序填填看：\n${SEQ}\n③ 是多少？`, answer: 23 },
    ...s.slice(3),
  ],
  // 選算式＋算答案合成一步：自己寫出整條算式
  10: () => [
    {
      kind: 'equation',
      prompt: '(1) 哥哥原來有 7 塊海苔，「吃掉了」3 塊，哥哥還剩下幾塊海苔？寫出算式。',
      a: 7,
      op: '-',
      b: 3,
      c: 4,
    },
    {
      kind: 'equation',
      prompt: '(2) 妹妹原來有 7 塊海苔，「又買了」3 塊，妹妹現在一共有幾塊海苔？寫出算式。',
      a: 7,
      op: '+',
      b: 3,
      c: 10,
      commutative: true,
    },
  ],
  // 不說出是哪兩樣點心：兩種買法各寫一條算式，順序不限，但兩條不能一樣
  15: (s) => [
    s[0],
    s[1],
    {
      kind: 'equation',
      prompt: '(2) 買法一：小柔剛好花完 10 元，寫出算式。',
      a: 2,
      op: '+',
      b: 8,
      c: 10,
      commutative: true,
      alts: [{ a: 3, b: 7, c: 10 }],
      visual: SNACK_TABLE,
    },
    {
      kind: 'equation',
      prompt: '(2) 買法二：寫出「另一種」剛好花完 10 元的算式。',
      a: 2,
      op: '+',
      b: 8,
      c: 10,
      commutative: true,
      alts: [{ a: 3, b: 7, c: 10 }],
      notSameAs: 2,
      visual: SNACK_TABLE,
    },
  ],
  // 表格一直維持「？分」
  16: (s) => s.map((x, i) => (i >= 3 ? { ...x, visual: SCORE_TABLE } : x)),
  // 數字卡不預先劃掉，每一步都看全部五張
  18: (s) => [
    { ...s[0], visual: NO_CROSS },
    {
      kind: 'choice',
      prompt: '提示二：門牌號碼比 28 小。哪一張要劃掉？',
      choices: ALL_CARDS,
      answer: '29',
      visual: NO_CROSS,
    },
    {
      kind: 'multi',
      prompt: '提示三：門牌號碼比 23 大。哪些不合？（全部選出來）',
      choices: ALL_CARDS,
      answers: ['17', '20', '23'],
      visual: NO_CROSS,
    },
    { ...s[3], visual: NO_CROSS },
  ],
  // 排順序只寫活動，時刻要自己看鐘面；延伸問答也不寫出時刻
  20: (s) => [
    ...s.slice(0, 4),
    {
      kind: 'order',
      prompt: '看四個鐘面，依時間先後，依序點 1、2、3、4。',
      items: ['野餐吃便當', '入園看企鵝', '搭遊覽車回校', '看長頸鹿'],
      answerOrder: ['入園看企鵝', '看長頸鹿', '野餐吃便當', '搭遊覽車回校'],
      visual: ZOO_CLOCKS,
    },
    {
      kind: 'number',
      prompt: '【延伸問答】從「入園看企鵝」到「看長頸鹿」，一共經過了幾小時？',
      answer: 1,
      unit: '小時',
      visual: ZOO_CLOCKS,
    },
  ],
  // 鐘面空格不自動補上前面的答案
  21: (s) =>
    s.map((x, i) =>
      i < 4
        ? { ...x, visual: { ...SCHOOL_CLOCK, missing: [12, 3, 6, 9], highlight: [12, 3, 6, 9][i] } }
        : x,
    ),
}

for (const q of examQuestions) {
  const make = MOCK_STEPS[q.no]
  if (make) q.mockSteps = make(q.steps)
}

/** 依模式取得小題（模擬考優先用 mockSteps） */
export function stepsFor(q: ExamQuestion, mock: boolean) {
  return mock && q.mockSteps ? q.mockSteps : q.steps
}

export function getExamStage(level: number) {
  return EXAM_STAGES.find((s) => s.level === level)
}

export function getStageQuestions(level: number) {
  return examQuestions.filter((q) => q.level === level)
}

export function getExamQuestion(no: number) {
  return examQuestions.find((q) => q.no === no)
}

export const EXAM_STEP_TOTAL = examQuestions.reduce((n, q) => n + q.steps.length, 0)
