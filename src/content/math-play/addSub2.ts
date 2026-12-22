/**
 * 數學新版玩法：一下「兩位數的加減法」（不進位、不退位）
 * 動手做：一盒 10 個加加減減／列算式：直接算、整十、填缺的數／生活小題
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

/** 不進位的兩位數加法：個位相加不超過 9，答案不超過 99 */
function addPair(twoDigit: boolean) {
  let a = rand(11, 78)
  while (a % 10 === 9) a = rand(11, 78)
  const room = 9 - (a % 10)
  const ones = rand(twoDigit ? 0 : 1, room)
  const tens = twoDigit ? rand(1, Math.max(1, 8 - Math.floor(a / 10))) : 0
  return { a, b: tens * 10 + ones }
}

/** 不退位的減法：個位夠減 */
function subPair(twoDigit: boolean) {
  const a = rand(21, 99)
  const ones = rand(0, a % 10)
  const tens = twoDigit ? rand(1, Math.floor(a / 10) - 1) : 0
  const b = tens * 10 + ones
  return { a, b: b === 0 ? Math.min(a % 10, 1) || 10 : b }
}

/* ───────── 動手做 ───────── */

function boxAddItem(): PlayItem {
  const { a, b } = addPair(false)
  return {
    id: `boxadd-${a}-${b}`,
    intro: `一盒糖果有 10 顆。桌上有 ${Math.floor(a / 10)} 盒和 ${a % 10} 顆，媽媽又拿來 ${b} 顆。`,
    steps: [
      {
        kind: 'number',
        prompt: `散的糖果現在有幾顆？（${a % 10} ＋ ${b}）`,
        answer: (a % 10) + b,
        unit: '顆',
        visual: {
          type: 'groups',
          groups: [
            { emoji: '📦', count: Math.floor(a / 10), label: `${Math.floor(a / 10)} 盒（一盒 10 顆）` },
            { emoji: '🍬', count: a % 10, label: '散的' },
            { emoji: '🍬', count: b, label: '又拿來的' },
          ],
        },
      },
      { kind: 'number', prompt: `盒子沒有變，一共有幾顆？\n${a} ＋ ${b} ＝ □`, answer: a + b, unit: '顆' },
    ],
  }
}

function boxSubItem(): PlayItem {
  const tens = rand(2, 8)
  const ones = rand(2, 9)
  const take = rand(1, ones)
  const a = tens * 10 + ones
  return {
    id: `boxsub-${a}-${take}`,
    intro: `一盒鉛筆有 10 枝。有 ${tens} 盒和 ${ones} 枝散的，借給同學 ${take} 枝散的。`,
    steps: [
      {
        kind: 'number',
        prompt: `散的鉛筆還剩幾枝？（${ones} － ${take}）`,
        answer: ones - take,
        unit: '枝',
        visual: {
          type: 'groups',
          groups: [
            { emoji: '📦', count: tens, label: `${tens} 盒（一盒 10 枝）` },
            { emoji: '✏️', count: ones, label: '散的', crossed: take },
          ],
        },
      },
      { kind: 'number', prompt: `一共還有幾枝？\n${a} － ${take} ＝ □`, answer: a - take, unit: '枝' },
    ],
  }
}

/** 整十加減：3 盒加 2 盒 */
function tensItem(): PlayItem {
  const x = rand(1, 7)
  const y = rand(1, 9 - x)
  const add = Math.random() < 0.5
  const a = add ? x * 10 : (x + y) * 10
  const b = add ? y * 10 : y * 10
  return {
    id: `tens-${a}-${b}-${add}`,
    steps: [
      {
        kind: 'number',
        prompt: add
          ? `${a} ＋ ${b} ＝ □\n（${x} 個十加 ${y} 個十）`
          : `${a} － ${b} ＝ □\n（${x + y} 個十減 ${y} 個十）`,
        answer: add ? a + b : a - b,
      },
    ],
  }
}

/* ───────── 列算式 ───────── */

function calcItem(): PlayItem {
  const add = Math.random() < 0.5
  const { a, b } = add ? addPair(Math.random() < 0.5) : subPair(Math.random() < 0.5)
  return {
    id: `calc-${a}-${b}-${add}`,
    steps: [
      {
        kind: 'number',
        prompt: `${a} ${add ? '＋' : '－'} ${b} ＝ □\n個位和個位算，十位和十位算`,
        answer: add ? a + b : a - b,
      },
    ],
  }
}

function missingItem(): PlayItem {
  const { a, b } = addPair(true)
  return {
    id: `miss-${a}-${b}`,
    steps: [{ kind: 'number', prompt: `${a} ＋ □ ＝ ${a + b}\n□ 是多少？`, answer: b }],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

type Story = { text: string; a: number; op: '+' | '-'; b: number; ask: string; unit: string }

const STORIES: Story[] = [
  { text: '一年甲班有 23 人，一年乙班有 25 人。', a: 23, op: '+', b: 25, ask: '兩班一共有幾人？', unit: '人' },
  { text: '果園摘了 46 顆蘋果，又摘了 3 顆。', a: 46, op: '+', b: 3, ask: '一共摘了幾顆蘋果？', unit: '顆' },
  { text: '小明有 35 元，買了一枝 12 元的筆。', a: 35, op: '-', b: 12, ask: '小明還剩多少元？', unit: '元' },
  { text: '圖書館有 58 本繪本，借出去 20 本。', a: 58, op: '-', b: 20, ask: '圖書館還有幾本繪本？', unit: '本' },
  { text: '爸爸 42 歲，小華 7 歲。', a: 42, op: '-', b: 7, ask: '爸爸比小華大幾歲？', unit: '歲' },
  { text: '跳繩比賽，小美跳了 64 下，小芳跳了 31 下。', a: 64, op: '-', b: 31, ask: '小美比小芳多跳幾下？', unit: '下' },
  { text: '公車上有 30 人，到站又上來 14 人。', a: 30, op: '+', b: 14, ask: '公車上現在有幾人？', unit: '人' },
  { text: '一本貼紙簿有 80 格，已經貼了 50 格。', a: 80, op: '-', b: 50, ask: '還有幾格沒貼？', unit: '格' },
  { text: '紅色珠子 52 顆，藍色珠子 36 顆。', a: 52, op: '+', b: 36, ask: '一共有幾顆珠子？', unit: '顆' },
]

function storyItem(s: Story): PlayItem {
  const c = s.op === '+' ? s.a + s.b : s.a - s.b
  return {
    id: `story-${s.a}-${s.op}-${s.b}`,
    intro: s.text,
    steps: [
      { kind: 'equation', prompt: `${s.ask}先寫算式。`, a: s.a, op: s.op, b: s.b, c, commutative: s.op === '+' },
      { kind: 'number', prompt: `答：${s.ask}`, answer: c, unit: s.unit },
    ],
  }
}

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['加減散的，盒子（十位）不會變', '幾個十加幾個十，就是十位加十位', '個位和個位算，十位和十位算'],
  number: ['先算個位，再算十位', '30 ＋ 20：3 個十加 2 個十，是 5 個十', '答案算完，想一想有沒有差太多'],
  challenge: ['「一共」用加法，「還剩」「多幾個」用減法', '先寫算式，再寫答案和單位', '大幾歲、多幾下，都是大的減小的'],
}

const F = tagFamilies({
  boxAdd: boxAddItem,
  boxSub: boxSubItem,
  tens: tensItem,
  calc: calcItem,
  miss: missingItem,
  story: () => storyItem(pickN(STORIES, 1)[0]),
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.boxAdd, 2), ...unique(F.boxSub, 2), ...unique(F.tens, 2)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.calc, 4), ...unique(F.miss, 2)])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...storyItem(s), family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const addSub2Play: MathPlayUnit = { round, families: F }
