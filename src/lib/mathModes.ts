import type { MathKind } from '../content/math-hanlin-g1/units'

/** 每個數學單元固定三種玩法（與國語多模式對齊） */
export const MATH_MODE_ORDER = ['visual', 'number', 'challenge'] as const
export type MathModeId = (typeof MATH_MODE_ORDER)[number]

export type MathModeMeta = {
  id: MathModeId
  path: MathModeId
  tag: string
  title: string
  subtitle: string
}

const MODE_COPY: Record<
  MathKind,
  Record<MathModeId, Pick<MathModeMeta, 'tag' | 'title' | 'subtitle'>>
> = {
  count10: {
    visual: { tag: '動手做', title: '點一個數一個', subtitle: '邊點邊數，點出要的數量' },
    number: { tag: '填一填', title: '數一數寫數字', subtitle: '看圖寫數、0、數字接龍' },
    challenge: { tag: '生活小題', title: '生活中的數', subtitle: '手指、蠟燭、停車場' },
  },
  compare: {
    visual: { tag: '動手做', title: '對齊比一比', subtitle: '先推到起點，再找最長最短' },
    number: { tag: '數格子', title: '幾格長', subtitle: '數格子比長短、長幾格' },
    challenge: { tag: '生活小題', title: '量一量', subtitle: '跳繩、迴紋針、誰最高' },
  },
  order: {
    visual: { tag: '動手做', title: '點出第幾個', subtitle: '從左數、從右數，還有比多少' },
    number: { tag: '填一填', title: '排第幾', subtitle: '排第幾、前面有幾個、前一個後一個' },
    challenge: { tag: '生活小題', title: '排隊小故事', subtitle: '別忘了算自己' },
  },
  split: {
    visual: { tag: '動手做', title: '分到兩盤', subtitle: '畫 ○ 分一分、猜盒子裡藏幾個' },
    number: { tag: '填一填', title: '分與合', subtitle: '□ 和 □ 合成幾、找出所有分法' },
    challenge: { tag: '生活小題', title: '分東西', subtitle: '糖果、彈珠、坐車去郊遊' },
  },
  shape: {
    visual: { tag: '動手做', title: '形狀分類箱', subtitle: '放進對的箱子、點出形狀' },
    number: { tag: '數一數', title: '角和邊', subtitle: '有幾個、幾個角、找不一樣' },
    challenge: { tag: '生活小題', title: '生活中的形狀', subtitle: '時鐘、門、色紙' },
  },
  add10: {
    visual: { tag: '動手做', title: '畫圈加加看', subtitle: '畫 ○、看圖，合起來數一數' },
    number: { tag: '列算式', title: '自己寫算式', subtitle: '看圖寫出 □ ＋ □ ＝ □' },
    challenge: { tag: '生活小題', title: '加法小故事', subtitle: '讀故事，寫算式和答案' },
  },
  sub10: {
    visual: { tag: '動手做', title: '劃掉算算看', subtitle: '劃掉拿走的，數一數還剩幾個' },
    number: { tag: '列算式', title: '自己寫算式', subtitle: '看圖寫出 □ － □ ＝ □' },
    challenge: { tag: '生活小題', title: '減法小故事', subtitle: '讀故事，寫算式和答案' },
  },
  count30: {
    visual: { tag: '動手做', title: '10 個一圈', subtitle: '圈一圈、一盒一盒數，算出有多少' },
    number: { tag: '填一填', title: '數字接龍', subtitle: '接數字、排大小、幾個十和幾個一' },
    challenge: { tag: '生活小題', title: '生活中的數', subtitle: '排隊、月曆、一盒十個' },
  },
  clock: {
    visual: { tag: '動手做', title: '撥撥時鐘', subtitle: '自己撥出幾點、幾點半' },
    number: { tag: '看鐘', title: '現在幾點', subtitle: '看長針和短針，說出時間' },
    challenge: { tag: '生活小題', title: '一天的時間', subtitle: '排作息、算過了幾小時' },
  },
  add20: {
    visual: { tag: '加法', title: '二十加法', subtitle: '20 以內加一加' },
    number: { tag: '算式', title: '算式填填看', subtitle: '選出正確的答案' },
    challenge: { tag: '挑戰', title: '進位小試', subtitle: '稍難的 20 以內加法' },
  },
  length: {
    visual: { tag: '長度', title: '量一量', subtitle: '比比誰比較長' },
    number: { tag: '比較', title: '長短判斷', subtitle: '用數字想誰比較長' },
    challenge: { tag: '挑戰', title: '找最長', subtitle: '三條裡面誰最長' },
  },
  sub20: {
    visual: { tag: '減法', title: '二十減法', subtitle: '20 以內減一減' },
    number: { tag: '算式', title: '算式填填看', subtitle: '選出正確的答案' },
    challenge: { tag: '挑戰', title: '借位小試', subtitle: '稍難的 20 以內減法' },
  },
  count100: {
    visual: { tag: '位值', title: '數到一百', subtitle: '十位個位分清楚' },
    number: { tag: '比較', title: '誰比較大', subtitle: '兩個兩位數比大小' },
    challenge: { tag: '挑戰', title: '找鄰居', subtitle: '前後的數字是誰' },
  },
  shape3d: {
    visual: { tag: '形體', title: '形體探險', subtitle: '平面與立體來作客' },
    number: { tag: '名稱', title: '形體點名', subtitle: '看說明選名字' },
    challenge: { tag: '挑戰', title: '誰不一樣', subtitle: '找出不同類的形' },
  },
  money: {
    visual: { tag: '錢幣', title: '零錢口袋', subtitle: '數數有多少元' },
    number: { tag: '合計', title: '算總價', subtitle: '加一加是多少元' },
    challenge: { tag: '挑戰', title: '怎麼付', subtitle: '夠不夠付錢' },
  },
  calendar: {
    visual: { tag: '星期', title: '日曆偵探', subtitle: '昨天今天明天' },
    number: { tag: '月份', title: '幾月幾日', subtitle: '這個月有幾天' },
    challenge: { tag: '挑戰', title: '星期接龍', subtitle: '再往後推一天' },
  },
  addSub2: {
    visual: { tag: '加減', title: '兩位加減', subtitle: '兩位數加加減減' },
    number: { tag: '算式', title: '算式填填看', subtitle: '選出正確的答案' },
    challenge: { tag: '挑戰', title: '混合小考', subtitle: '加與減輪流來' },
  },
  classify: {
    visual: { tag: '分類', title: '分類高手', subtitle: '哪一個不一樣' },
    number: { tag: '歸類', title: '同一國', subtitle: '找出同一類的' },
    challenge: { tag: '挑戰', title: '雙重分類', subtitle: '更刁鑽的找碴' },
  },
}

export function getMathModes(kind: MathKind): MathModeMeta[] {
  return MATH_MODE_ORDER.map((id) => ({
    id,
    path: id,
    ...MODE_COPY[kind][id],
  }))
}

export function getMathMode(kind: MathKind, modeId: string): MathModeMeta | undefined {
  if (!MATH_MODE_ORDER.includes(modeId as MathModeId)) return undefined
  return getMathModes(kind).find((m) => m.id === modeId)
}

export const MATH_MODES_PER_UNIT = MATH_MODE_ORDER.length
export const MATH_STARS_PER_MODE = 3
export const MATH_MAX_UNIT_STARS = MATH_MODES_PER_UNIT * MATH_STARS_PER_MODE
