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
  | { type: 'cards'; values: number[]; crossed: number[] }

export type ExamStep =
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

export type ExamQuestion = {
  no: number
  level: 1 | 2 | 3
  unit: string
  title: string
  /** 題幹（整題共用） */
  intro?: string
  steps: ExamStep[]
  tip: {
    core: string
    dad: string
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
      core: '無敵基礎必考：用具體畫 ○ 對應數量，再寫出 10 以內併加型算式。',
      dad: '基本數數與加法熟練。',
      trap: '數數不熟練或者圈圈亂畫，導致自己都不好數。',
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
      { kind: 'number', prompt: '答：共有幾顆水餃？', answer: 6, unit: '顆' },
      { kind: 'number', prompt: '(2) 算算看：① 5 ＋ 5 ＝ ？', answer: 10 },
      { kind: 'number', prompt: '(2) 算算看：② 7 ＋ 0 ＝ ？', answer: 7 },
      { kind: 'number', prompt: '(2) 算算看：③ 1 ＋ 8 ＝ ？', answer: 9 },
    ],
    tip: {
      core: '無敵基礎必考：含 0 加法（空盤子概念）與合十運算。',
      dad: '左盤空空的用 0 表示，合起來就是 0＋6＝6；5＋5 剛好是兩隻手的手指數 10。要強調 0 也是數字，要寫 0 而不是不寫。',
      trap: '看到空盤子不知道怎麼列式，只寫 6 而漏掉「0＋」。',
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
      { kind: 'number', prompt: '答：還有幾位乘客？', answer: 3, unit: '位' },
      {
        kind: 'equation',
        prompt: '(2) 麵包店烤了 9 個菠蘿麵包，「一個都沒賣出去」，還剩下幾個？寫出算式。',
        a: 9,
        op: '-',
        b: 0,
        c: 9,
      },
      { kind: 'number', prompt: '答：還剩下幾個菠蘿麵包？', answer: 9, unit: '個' },
      { kind: 'number', prompt: '(3) 算算看：6 － 6 ＝ ？', answer: 0 },
    ],
    tip: {
      core: '經典必考陷阱：「全部沒賣出（減 0）」與「全部賣光（減自己得 0）」對照。',
      dad: '一個都沒賣出＝賣出 0 個，所以算式是 9－0＝9；全部賣完才是 6－6＝0。先思考 → 分析（低年級大都是生活經驗）→ 再執行演算法 → 思考看看演算法是否合理（符合題意）。',
      trap: '看到「都沒賣出去」沒意識到要寫「－0」，或者誤寫成 9－9＝0。',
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
      core: '必考：10 個一數建立十進位量感，以及 29 進到 30。',
      dad: '先圈出兩個 10 就是 20，最後一排數到 9 合起來是 29；29 再多 1 就湊滿第三個 10，也就是 30！',
      trap: '最後一排常憑感覺當成一整排 10 個而誤寫成 30，導致第 (2) 題卡住。',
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
      core: '30 以內順數跨 20，以及先比十位再比個位的大小比較。',
      dad: '數數的熟練度：先觀察相鄰兩格是「變大」還是「變小」，確認方向後再一格一格數，寫完務必從頭順唸一次檢查。教孩子「先看左邊十位」：21 是 2 個 10 再加 1，17 是 1 個 10 再加 7，十位數比較多，後面其實不用看！',
      trap: '看到 17 的個位 7 比 21 的個位 1 大，而誤圈 17。',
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
      core: '整點與 11 點半判讀。',
      dad: '11 點半的短針在 11 和 12 中間，還沒走到 12，所以唸「11 點半」而不是 12 點半！拿實體時鐘展示給孩子看時針、分針關係。',
      trap: '短針靠近 12 時，最容易誤看成 12 點半。',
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
      core: '生活時間長短感與三步驟事件排序。',
      dad: '先找出「準備工具（1）」→「動手寫（2）」→「最後寄出（3）」，照順序唸一遍確認合理。這類題目其實更多是考閱讀與邏輯，閱讀太少的孩子會把大部分算力用在理解題目，甚至字太多就放棄作答。',
      trap: '容易把「拿出」和「寫上」的順序顛倒。',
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
      core: '經典題：不是死背，而是算出答案，找出不同拆法的等值加法。',
      dad: '先在每張卡片旁邊輕輕寫出答案（8、9、10），再配對就絕對不會連錯線！手指就是最好的教具。',
      trap: '看到數字長得像（例如 3＋7 和 7＋2 都有 7）就直接亂連，沒有先算出和。',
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
      { kind: 'number', prompt: '答：一共買了幾顆小餐包？', answer: 8, unit: '顆' },
      {
        kind: 'equation',
        prompt: '(2) 原本有 10 顆網球，早上練習撿了 3 顆進袋子，下午又撿了 6 顆進袋子，今天一共撿了幾顆網球進袋子？寫出算式。',
        a: 3,
        op: '+',
        b: 6,
        c: 9,
        commutative: true,
      },
      { kind: 'number', prompt: '答：一共撿了幾顆網球？', answer: 9, unit: '顆' },
    ],
    tip: {
      core: '同數相加（2 袋＝兩組 4 顆）與多餘數字「10 顆」的過濾訓練。',
      dad: '請孩子在旁邊畫出「兩個袋子」，每袋畫 4 個 ○ 代表餐包，一眼就能看出是 4＋4，而不是 4＋2。養成不要看到題目就無腦做題：先思考分析，再執行演算法，再想想答案合不合理——一袋就 4 顆了，2 袋怎麼會變 2 顆？第 (2) 題問「一共撿了幾顆」，只要把早上 3 顆和下午 6 顆加起來；題目出現的數字都是線索，但不一定全部用得到。可以反問孩子：如果寫 10－3－6＝1，是算出什麼？（算出還剩多少沒撿進去）',
      trap: '第 (1) 題把「4 顆」和「2 袋」直接相加，寫成 4＋2＝6。',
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
      core: '相同數字下，依情境題意判斷該用加法還是減法。',
      dad: '先思考 → 分析（低年級大都是生活經驗：是變多還是變少？）→ 再執行演算法 → 思考看看演算法是否合理（符合題意）。',
      trap: '寫得太快看都不看，兩題都選同一個符號。',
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
      { kind: 'number', prompt: '答：還剩下幾瓶鮮奶？', answer: 5, unit: '瓶' },
      {
        kind: 'equation',
        prompt: '(2) 筆筒裡有 8 枝藍筆和 3 枝紅筆，紅筆比藍筆「少幾枝」？寫出算式。',
        a: 8,
        op: '-',
        b: 3,
        c: 5,
      },
      { kind: 'number', prompt: '答：紅筆少幾枝？', answer: 5, unit: '枝' },
    ],
    tip: {
      core: '「4 人每人喝 1 瓶」＝喝掉 4 瓶（干擾數字 1），以及比較型減法。',
      dad: '第 (1) 題引導孩子把「4 位每人喝 1 瓶」翻譯成「一共喝掉 4 瓶」（畫 4 個人，一人一瓶），算式是 9－4＝5 而不是 9－1！考試困惑時，能自己畫圖解析出正確做法。',
      trap: '第 (1) 題常被句子裡的「1 瓶」騙到，寫成 9－1＝8！',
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
      { kind: 'number', prompt: '(2) 弟弟再拿走 1 枝，剩下幾枝？', answer: 22, unit: '枝' },
    ],
    tip: {
      core: '高頻必考題型：10 個一數比多少，以及 30 以內逐次少 1 的倒數概念。',
      dad: '第 (1) 題考中文理解：「圓形比正方形…」圓形 16＜19，所以圈「少」；第 (2) 題每拿走 1 枝就往回倒數 1 格！判斷「誰多誰少」到 3 年級前都會非常常用到，建議現在就養成自問自答：誰多？誰少？',
      trap: '第 (1) 題常看到 19 比較大就亂圈「多」，沒看主詞是「圓形比正方形」。',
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
      { kind: 'number', prompt: '(2) 排在小彤「後一個」的人是第幾個？', answer: 28 },
    ],
    tip: {
      core: '經典陷阱題：「前面有 26 人 → 自己第 27 個 → 後一個是第 28 個」。',
      dad: '拆兩步走：先找出小彤自己（前面 26 人，加上自己變第 27 個），再往後數 1 個找到第 28 個！可以先用小規模試驗讓孩子理解：小朋友、爸爸、媽媽排隊，前面 2 個人自己就是第 3 個；排第 2 個，前面就是 1 個。這也考驗國語文能力，閱讀與句子理解在小一數學其實很重要。',
      trap: '極容易漏算小彤自己，直接把「26 的後一個」寫成 27 而整題失分！',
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
      core: '辨識連續兩個整點鐘面，感受經過 1 小時的變化。',
      dad: '先確認兩個時鐘的長針都指在 12（都是整點），再觀察短針往順時針前進了 1 格！',
      trap: '把開始和結束的兩個鐘面看反，或漏寫數字。',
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
      core: '由算式反推真實物品，並運用「10 的分與合」排除重複品項（5＋5 不合規則）。',
      dad: '依序配對湊 10：2 配 8（水果糖＋優格 ✅）、3 配 7（蘇打餅＋布丁 ✅）、5 配 5（同一樣海苔卷不行 ❌）。手指頭拿出來輔助，保證不漏也不重複！',
      trap: '忽略「兩樣不同」的條件，誤把 5＋5＝10 當成其中一種買法。',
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
      { kind: 'number', prompt: '答：小傑得到幾分？', answer: 3, unit: '分', visual: SCORE_TABLE },
      {
        kind: 'equation',
        prompt: '(3) 五個人裡面，最高分和最低分相差幾分？寫出算式。',
        a: 10,
        op: '-',
        b: 2,
        c: 8,
        visual: SCORE_TABLE_FILLED,
      },
      { kind: 'number', prompt: '答：相差幾分？', answer: 8, unit: '分', visual: SCORE_TABLE_FILLED },
    ],
    tip: {
      core: '從統計表格解讀算式對象、求比基準量少 3 的未知數，並找最大最小求差。',
      dad: '先理解句子：我是誰？比他多 4 分——誰多？找出小傑 3 分（6－3＝3），再把五人分數 10、6、2、5、3 比一比，最高 10（小宇）、最低 2（阿維），相減得 8！這類題目更多是考閱讀與邏輯。',
      trap: '第 (3) 題常把剛算完的小傑 3 分當成最低分，忘了表格裡阿維是 2 分。',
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
      { kind: 'number', prompt: '答：一共烤了幾片餅乾？', answer: 9, unit: '片' },
      {
        kind: 'equation',
        prompt: '(2) 弟弟吃掉了 3 片「巧克力餅乾」，還剩下幾片巧克力餅乾？寫出算式。',
        a: 5,
        op: '-',
        b: 3,
        c: 2,
      },
      { kind: 'number', prompt: '答：還剩下幾片巧克力餅乾？', answer: 2, unit: '片' },
      {
        kind: 'number',
        prompt: '(3) 接著妹妹吃了一些奶油餅乾，媽媽寫出算式 4 － 1 ＝ 3，說：「還剩下 3 片奶油餅乾。」妹妹吃了幾片奶油餅乾？',
        answer: 1,
        unit: '片',
      },
    ],
    tip: {
      core: '連續題組中精準對應單一種類（不可拿總數去減），並從算式找出吃掉的數量（減數）。',
      dad: '建立「同類型、同單位的東西才能運算」：巧克力餅乾和奶油餅乾都是餅乾可以相加，但問巧克力餅乾就只能和巧克力餅乾運算（將來公分和公尺也要先換算）。搞笑舉例：1 隻老虎＋1 隻老虎＝2 隻老虎；1 隻老虎＋1 隻綿羊＝？？問「幾隻動物」才能答 2 隻！第 (3) 題算式 4－1＝3 裡，被減掉的 1 就是妹妹吃掉的。',
      trap: '第 (2) 題習慣性拿上一題的 9 去減 3；第 (3) 題把等號右邊的 3（剩下的）誤當成吃掉的。',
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
      core: '多條件大小範圍篩選（邏輯交集排除法）。',
      dad: '逐條劃掉不合的卡片：比 18 大 → 劃掉 17；比 28 小 → 劃掉 29；比 23 大 → 劃掉 20 和 23，唯一剩下 26！',
      trap: '誤以為「比 23 大」包含 23 本身，而在 23 與 26 之間選錯。',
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
      { kind: 'choice', prompt: '(1) 小恩買得到鬆餅嗎？', choices: ['買得到', '買不到'], answer: '買得到' },
      { kind: 'number', prompt: '(2) 小恩後面依序排了小文、小樂，再後面是小豪。小豪排在第幾個？', answer: 26 },
      { kind: 'choice', prompt: '(2) 小豪買得到鬆餅嗎？', choices: ['買得到', '買不到'], answer: '買不到' },
      { kind: 'number', prompt: '(3) 老闆最少還要再多做幾份鬆餅，小豪才買得到？', answer: 1, unit: '份' },
    ],
    tip: {
      core: '序數定位（前面 22 人 → 自己第 23）、依序往後數、與限量 25 比大小及求不足數。',
      dad: '前面有幾個人，自己就是那個數＋1：前面 22 人，小恩第 23 → 小文第 24 → 小樂第 25（剛好最後一份！）→ 小豪第 26，所以還差 1 份！可以先用小規模試驗：小朋友、爸爸、媽媽排隊，只有一個誰拿到？缺幾個？生活化地去體會「發到哪裡」、「後面還有多少人沒拿到就是缺幾個」。',
      trap: '第 (1) 題把「前面有 22 人」誤寫成第 22 個，導致後面小豪變成第 25 個而全題連環錯。',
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
      core: '結合半點／整點判讀、一天時序排列與 1 小時間隔概念。',
      dad: '先比上午 → 中午 → 下午：上午 9 點半（1）→ 上午 10 點半（2）→ 中午 12 點（3）→ 下午 2 點半（4）；從 9 點半到 10 點半，短針剛好走 1 大格就是 1 小時！拿出時鐘讓孩子自己轉一次，邊轉邊說時間。',
      trap: '看到數字 2 比 9、10、12 小，就誤把「下午 2 點半」排成第 1 個。',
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
      { kind: 'number', prompt: '(3) 下午 5 點，長針指著幾？', answer: 12 },
    ],
    tip: {
      core: '掌握鐘面四大基準方位（上 12、右 3、下 6、左 9）與半點／整點作圖轉換。',
      dad: '考驗時鐘判讀熟悉程度，3、6、9、12 四個數字是認時鐘最重要的十字座標。',
      trap: '容易把 3 和 9 左右寫顛倒，或把 4 點半看成 5 點半。',
    },
  },
]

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
