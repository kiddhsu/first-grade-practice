/**
 * 數學新版玩法：一上「10 以內的減法」
 * 動手做：劃掉拿走的再數／列算式：看圖寫 □ － □ ＝ □／生活小題：減法小故事
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { FRUITS, rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

/** 被減數 3～10、減數 1～(被減數－1)：剩下至少 1 個 */
function pair() {
  const a = rand(3, 10)
  const b = rand(1, a - 1)
  return [a, b] as const
}

const EAT = ['吃掉了', '拿走了', '送給弟弟']

/** 「盤子裡有…吃掉了」只用食物，免得出現「吃掉小雞」 */
const FOODS = [
  { emoji: '🍎', name: '蘋果', unit: '顆' },
  { emoji: '🍊', name: '橘子', unit: '顆' },
  { emoji: '🍓', name: '草莓', unit: '顆' },
  { emoji: '🍬', name: '糖果', unit: '顆' },
  { emoji: '🍪', name: '餅乾', unit: '塊' },
  { emoji: '🍙', name: '飯糰', unit: '個' },
]

/* ───────── 動手做 ───────── */

function takeItem(): PlayItem {
  const [a, b] = pair()
  const f = shuffle(FOODS)[0]
  const verb = shuffle(EAT)[0]
  return {
    id: `take-${a}-${b}-${f.name}`,
    intro: `盤子裡有 ${a} ${f.unit}${f.name}，${verb} ${b} ${f.unit}。`,
    steps: [
      {
        kind: 'takeAway',
        prompt: `點一點：把${verb.replace('了', '')}的 ${b} ${f.unit}劃掉。`,
        emoji: f.emoji,
        total: a,
        take: b,
      },
      { kind: 'number', prompt: `沒劃掉的數一數：還剩幾${f.unit}？`, answer: a - b, unit: f.unit },
    ],
  }
}

function pictureItem(): PlayItem {
  const [a, b] = pair()
  const f = shuffle(FRUITS)[0]
  return {
    id: `pic-${a}-${b}-${f.name}`,
    steps: [
      {
        kind: 'number',
        prompt: `打 ✕ 的是被拿走的。還剩幾${f.unit}${f.name}？`,
        answer: a - b,
        unit: f.unit,
        visual: { type: 'groups', groups: [{ emoji: f.emoji, count: a, crossed: b }] },
      },
    ],
  }
}

/* ───────── 列算式 ───────── */

function equationItem(): PlayItem {
  const [a, b] = pair()
  const f = shuffle(FRUITS)[0]
  return {
    id: `eq-${a}-${b}-${f.name}`,
    steps: [
      {
        kind: 'equation',
        prompt: '看圖寫算式：原本 － 拿走 ＝ 剩下',
        a,
        op: '-',
        b,
        c: a - b,
        visual: { type: 'groups', groups: [{ emoji: f.emoji, count: a, crossed: b }] },
      },
    ],
  }
}

function missingItem(): PlayItem {
  const [a, b] = pair()
  return {
    id: `miss-${a}-${b}`,
    steps: [{ kind: 'number', prompt: `${a} － □ ＝ ${a - b}\n□ 是多少？`, answer: b }],
  }
}

function zeroItem(): PlayItem {
  const n = rand(2, 9)
  const self = Math.random() < 0.5
  return {
    id: `zero-${n}-${self}`,
    steps: [
      {
        kind: 'number',
        prompt: self ? `${n} － ${n} ＝ □\n全部拿走，還剩多少？` : `${n} － 0 ＝ □\n一個都沒拿走，還剩多少？`,
        answer: self ? 0 : n,
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

type Story = { text: string; a: number; b: number; ask: string; unit: string }

const STORIES: Story[] = [
  { text: '樹上有 7 隻小鳥，飛走了 3 隻。', a: 7, b: 3, ask: '樹上還剩幾隻小鳥？', unit: '隻' },
  { text: '媽媽買了 9 顆蘋果，吃掉了 4 顆。', a: 9, b: 4, ask: '還剩幾顆蘋果？', unit: '顆' },
  { text: '小美有 6 張貼紙，送給同學 2 張。', a: 6, b: 2, ask: '小美還有幾張貼紙？', unit: '張' },
  { text: '停車場有 8 輛車，開走了 5 輛。', a: 8, b: 5, ask: '停車場還有幾輛車？', unit: '輛' },
  { text: '盒子裡有 10 枝蠟筆，弟弟拿走 6 枝。', a: 10, b: 6, ask: '盒子裡還有幾枝蠟筆？', unit: '枝' },
  { text: '池塘裡有 5 隻青蛙，跳走了 1 隻。', a: 5, b: 1, ask: '池塘裡還有幾隻青蛙？', unit: '隻' },
  { text: '哥哥有 4 顆氣球，破了 4 顆。', a: 4, b: 4, ask: '哥哥還有幾顆氣球？', unit: '顆' },
  { text: '公車上有 9 個人，到站下車 2 個人。', a: 9, b: 2, ask: '公車上還有幾個人？', unit: '個' },
  { text: '盤子裡有 8 塊餅乾，吃掉了 7 塊。', a: 8, b: 7, ask: '盤子裡還剩幾塊餅乾？', unit: '塊' },
  { text: '書架上有 10 本故事書，借出去 3 本。', a: 10, b: 3, ask: '書架上還有幾本故事書？', unit: '本' },
]

function storyItem(s: Story): PlayItem {
  return {
    id: `story-${s.a}-${s.b}-${s.unit}`,
    intro: s.text,
    steps: [
      { kind: 'equation', prompt: `${s.ask}先寫算式。`, a: s.a, op: '-', b: s.b, c: s.a - s.b },
      { kind: 'number', prompt: `答：${s.ask}`, answer: s.a - s.b, unit: s.unit },
    ],
  }
}

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['拿走、吃掉、送人，就是用減法', '先劃掉拿走的，再數剩下的', '拿走以後，數量會變少'],
  number: [
    '看圖寫算式：原本 － 拿走 ＝ 剩下',
    '減 0，數量不變；自己減自己，剩下 0',
    '減法的答案，不會比原本的數大',
  ],
  challenge: [
    '「飛走了」「吃掉了」「還剩幾個」都是用減法',
    '先寫算式，再寫答案和單位',
    '算完想一想：剩下的有沒有比原本少？',
  ],
}

const F = tagFamilies({
  take: takeItem,
  pic: pictureItem,
  eq: equationItem,
  miss: missingItem,
  zero: zeroItem,
  story: () => storyItem(pickN(STORIES, 1)[0]),
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.take, 3), ...unique(F.pic, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.eq, 3), ...unique(F.miss, 2), F.zero()])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...storyItem(s), family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const sub10Play: MathPlayUnit = { round, families: F }
