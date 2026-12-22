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
    visual: { tag: '動手做', title: '湊十加加看', subtitle: '十格板先湊滿 10，再加多的' },
    number: { tag: '列算式', title: '自己寫算式', subtitle: '看圖寫算式、填缺的數' },
    challenge: { tag: '生活小題', title: '加法小故事', subtitle: '讀故事，寫算式和答案' },
  },
  length: {
    visual: { tag: '動手做', title: '用尺量一量', subtitle: '從 0 量起，數有幾格長' },
    number: { tag: '比一比', title: '長多少、接多長', subtitle: '長幾格、接起來、用不同東西量' },
    challenge: { tag: '生活小題', title: '量量看', subtitle: '步子、手掌、繩子幫忙比' },
  },
  sub20: {
    visual: { tag: '動手做', title: '拆十減減看', subtitle: '個位不夠減，從 10 裡面拿' },
    number: { tag: '列算式', title: '自己寫算式', subtitle: '看圖寫算式、用加法檢查' },
    challenge: { tag: '生活小題', title: '減法小故事', subtitle: '還剩幾個、多幾個' },
  },
  count100: {
    visual: { tag: '動手做', title: '十個一數', subtitle: '圈成一圈、一盒一盒數' },
    number: { tag: '數字接龍', title: '數字接龍', subtitle: '前後鄰居、多 10 少 10、排大小' },
    challenge: { tag: '生活小題', title: '生活中的數', subtitle: '雞蛋、頁碼、號碼牌' },
  },
  shape3d: {
    visual: { tag: '動手做', title: '形體分類箱', subtitle: '分一分，哪些會滾、哪些能疊' },
    number: { tag: '描一描', title: '描出形狀', subtitle: '立體的面描下來是什麼形狀' },
    challenge: { tag: '生活小題', title: '生活中的形體', subtitle: '疊積木、溜滑梯、蓋印章' },
  },
  money: {
    visual: { tag: '動手做', title: '錢包數一數', subtitle: '數錢、拿出剛好的錢' },
    number: { tag: '算一算', title: '夠不夠、找多少', subtitle: '一共多少、夠不夠、找回多少' },
    challenge: { tag: '生活小題', title: '柑仔店', subtitle: '買東西、換零錢' },
  },
  calendar: {
    visual: { tag: '看月曆', title: '月曆偵探', subtitle: '找星期幾、數幾天後' },
    number: { tag: '接龍', title: '星期接龍', subtitle: '昨天明天、排星期、下個月' },
    challenge: { tag: '生活小題', title: '生活中的日子', subtitle: '生日、兒童節、校外教學' },
  },
  addSub2: {
    visual: { tag: '動手做', title: '一盒一盒算', subtitle: '散的加減，盒子不變' },
    number: { tag: '算一算', title: '個位十位分開算', subtitle: '兩位數加減、填缺的數' },
    challenge: { tag: '生活小題', title: '加減小故事', subtitle: '一共、還剩、多幾個' },
  },
  classify: {
    visual: { tag: '動手做', title: '分類箱', subtitle: '照種類、照顏色分一分' },
    number: { tag: '統計表', title: '看統計表', subtitle: '誰最多、多幾個、一共幾人' },
    challenge: { tag: '生活小題', title: '兩個條件一起看', subtitle: '又是紅色、又是圓形' },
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
