/**
 * 數學新版玩法：一上「比長短」
 * 動手做：推到起點對齊再比／數格子：幾格長、沒對齊也能比／生活小題：跳繩、鉛筆、誰最高
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import type { ExamBar } from '../exam-g1-math-final/questions'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

const THINGS = [
  { label: '鉛筆', color: '#f0b429' },
  { label: '蠟筆', color: '#e25555' },
  { label: '吸管', color: '#3dce9a' },
  { label: '緞帶', color: '#c86dd7' },
  { label: '跳繩', color: '#5b9fd9' },
  { label: '樹枝', color: '#a9743b' },
]

/** n 條長度都不一樣的長條（2～9 格） */
function makeBars(n: number, maxOffset: number): ExamBar[] {
  const lens = pickN([2, 3, 4, 5, 6, 7, 8, 9], n)
  return pickN(THINGS, n).map((t, i) => ({ ...t, length: lens[i], offset: rand(0, maxOffset) }))
}

const barKey = (bars: ExamBar[]) => bars.map((b) => `${b.label}${b.length}`).join('-')

/* ───────── 動手做 ───────── */

function alignItem(): PlayItem {
  const bars = makeBars(rand(2, 3), 3)
  // 至少一條沒對齊，才需要動手推
  if (bars.every((b) => !b.offset)) bars[0].offset = 2
  const ask = Math.random() < 0.6 ? 'long' : 'short'
  return {
    id: `align-${barKey(bars)}-${ask}`,
    steps: [
      {
        kind: 'align',
        prompt: `比長短之前，要先對齊起點。\n點每一條推到起點，再找出最${ask === 'long' ? '長' : '短'}的。`,
        bars,
        ask,
      },
    ],
  }
}

/* ───────── 數格子 ───────── */

function cellsItem(): PlayItem {
  const bars = makeBars(2, 0)
  const b = bars[rand(0, 1)]
  return {
    id: `cells-${barKey(bars)}-${b.label}`,
    steps: [
      {
        kind: 'number',
        prompt: `${b.label}有幾格長？`,
        answer: b.length,
        unit: '格',
        visual: { type: 'bars', bars, grid: true },
      },
    ],
  }
}

function offsetCompareItem(): PlayItem {
  const bars = makeBars(2, 4)
  bars[0].offset = rand(2, 4)
  bars[1].offset = 0
  const long = bars[0].length > bars[1].length ? bars[0] : bars[1]
  return {
    id: `off-${barKey(bars)}`,
    steps: [
      {
        kind: 'choice',
        prompt: '這兩條沒有對齊起點，數格子比比看：\n哪一條比較長？',
        choices: bars.map((b) => b.label),
        answer: long.label,
        visual: { type: 'bars', bars, grid: true },
      },
    ],
  }
}

function diffItem(): PlayItem {
  const bars = makeBars(2, 0)
  const [x, y] = [...bars].sort((p, q) => q.length - p.length)
  return {
    id: `diff-${barKey(bars)}`,
    steps: [
      {
        kind: 'number',
        prompt: `${x.label}比${y.label}長幾格？`,
        answer: x.length - y.length,
        unit: '格',
        visual: { type: 'bars', bars, grid: true },
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-rope',
    intro: '哥哥和妹妹把跳繩拉直，放在格子上比一比。',
    steps: [
      {
        kind: 'choice',
        prompt: '誰的跳繩比較長？',
        choices: ['哥哥的', '妹妹的', '一樣長'],
        answer: '哥哥的',
        visual: {
          type: 'bars',
          grid: true,
          bars: [
            { label: '哥哥的', color: '#5b9fd9', length: 9 },
            { label: '妹妹的', color: '#e25555', length: 7, offset: 2 },
          ],
        },
      },
    ],
  },
  {
    id: 'st-tall',
    intro: '小明比小華高，小華比小安高。',
    steps: [{ kind: 'choice', prompt: '三個人裡面，誰最高？', choices: ['小明', '小華', '小安'], answer: '小明' }],
  },
  {
    id: 'st-short',
    intro: '小明比小華高，小華比小安高。',
    steps: [{ kind: 'choice', prompt: '三個人裡面，誰最矮？', choices: ['小明', '小華', '小安'], answer: '小安' }],
  },
  {
    id: 'st-clip',
    intro: '用迴紋針量長度：鉛筆排了 6 個迴紋針，蠟筆排了 4 個迴紋針。',
    steps: [
      { kind: 'choice', prompt: '哪一個比較長？', choices: ['鉛筆', '蠟筆', '一樣長'], answer: '鉛筆' },
      { kind: 'number', prompt: '比較長的那一個，長了幾個迴紋針？', context: '鉛筆 6 個迴紋針，蠟筆 4 個迴紋針。', answer: 2, unit: '個' },
    ],
  },
  {
    id: 'st-same',
    intro: '兩條緞帶都是 5 格長，一條放在左邊，一條往右挪了 2 格。',
    steps: [
      {
        kind: 'choice',
        prompt: '哪一條比較長？',
        choices: ['上面的', '下面的', '一樣長'],
        answer: '一樣長',
        visual: {
          type: 'bars',
          grid: true,
          bars: [
            { label: '上面的', color: '#c86dd7', length: 5 },
            { label: '下面的', color: '#f0b429', length: 5, offset: 2 },
          ],
        },
      },
    ],
  },
  {
    id: 'st-straw',
    intro: '三根吸管放在格子上。',
    steps: [
      {
        kind: 'choice',
        prompt: '哪一根吸管最短？',
        choices: ['紅色', '綠色', '藍色'],
        answer: '綠色',
        visual: {
          type: 'bars',
          grid: true,
          bars: [
            { label: '紅色', color: '#e25555', length: 6 },
            { label: '綠色', color: '#3dce9a', length: 4, offset: 3 },
            { label: '藍色', color: '#5b9fd9', length: 7, offset: 1 },
          ],
        },
      },
    ],
  },
  {
    id: 'st-hand',
    intro: '用手掌量桌子：書桌量了 5 個手掌長，餐桌量了 8 個手掌長。',
    steps: [{ kind: 'choice', prompt: '哪一張桌子比較長？', choices: ['書桌', '餐桌', '一樣長'], answer: '餐桌' }],
  },
  {
    id: 'st-snake',
    intro: '動物園裡，綠蛇有 7 格長，黃蛇有 9 格長。',
    steps: [{ kind: 'number', prompt: '黃蛇比綠蛇長幾格？', answer: 2, unit: '格' }],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['比長短，要先把起點對齊', '對齊以後，尾巴超出去最多的最長', '沒對齊就比，很容易看錯'],
  number: ['數格子，就知道有幾格長', '沒對齊也沒關係，數格子一樣能比', '長幾格：兩條的格子數相減'],
  challenge: ['用迴紋針、手掌量，數字大的比較長', 'A 比 B 高、B 比 C 高，A 就最高', '一樣多格，就是一樣長'],
}

const F = tagFamilies({
  align: alignItem,
  cells: cellsItem,
  off: offsetCompareItem,
  diff: diffItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.align, 4), ...unique(F.cells, 2)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.cells, 3), ...unique(F.off, 2), F.diff()])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const comparePlay: MathPlayUnit = { round, families: F }
