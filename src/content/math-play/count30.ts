/**
 * 數學新版玩法：一上「30 以內的數」
 * 動手做：10 個一圈再數／填一填：數字接龍、排大小、幾個十和幾個一／生活小題：數字在生活
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

/* ───────── 動手做 ───────── */

function circleItem(): PlayItem {
  const n = rand(11, 30)
  return {
    id: `circle-${n}`,
    steps: [
      { kind: 'groupTen', prompt: '10 個一圈：點一整排，就把它圈起來。', count: n },
      {
        kind: 'number',
        prompt: '圈好的每排是 10 個，再加上沒圈的。\n一共有幾顆☆？',
        answer: n,
        unit: '顆',
        visual: { type: 'stars', count: n },
      },
    ],
  }
}

const PACKS = [
  { pack: '📦', one: '🍬', name: '糖果', unit: '顆', box: '一盒' },
  { pack: '🧺', one: '🥚', name: '雞蛋', unit: '顆', box: '一籃' },
  { pack: '📦', one: '🖍️', name: '蠟筆', unit: '枝', box: '一盒' },
]

function packItem(): PlayItem {
  const tens = rand(1, 2)
  const ones = rand(1, 9)
  const p = shuffle(PACKS)[0]
  return {
    id: `pack-${tens}-${ones}-${p.name}`,
    steps: [
      {
        kind: 'number',
        prompt: `${p.box}${p.pack}裡有 10 ${p.unit}${p.name}。\n一共有幾${p.unit}${p.name}？`,
        answer: tens * 10 + ones,
        unit: p.unit,
        visual: {
          type: 'groups',
          groups: [
            { emoji: p.pack, count: tens, label: `${p.box} 10 ${p.unit}` },
            { emoji: p.one, count: ones, label: '散的' },
          ],
        },
      },
    ],
  }
}

/* ───────── 填一填 ───────── */

function seqItem(down: boolean): PlayItem {
  // 4 個連續數，挖掉中間其中一格
  const start = down ? rand(5, 30) : rand(1, 27)
  const nums = [0, 1, 2, 3].map((i) => (down ? start - i : start + i))
  const hole = rand(1, 3)
  const text = nums.map((n, i) => (i === hole ? '□' : String(n))).join('、')
  return {
    id: `seq-${down}-${start}-${hole}`,
    steps: [
      {
        kind: 'number',
        prompt: `${down ? '倒著數' : '數字接龍'}：\n${text}\n□ 是多少？`,
        answer: nums[hole],
      },
    ],
  }
}

function neighborItem(): PlayItem {
  const n = rand(2, 29)
  const more = Math.random() < 0.5
  return {
    id: `nb-${n}-${more}`,
    steps: [{ kind: 'number', prompt: `比 ${n} ${more ? '多' : '少'} 1 的數是多少？`, answer: more ? n + 1 : n - 1 }],
  }
}

function tensOnesItem(): PlayItem {
  const tens = rand(1, 2)
  const ones = rand(0, 9)
  return {
    id: `to-${tens}-${ones}`,
    steps: [
      {
        kind: 'number',
        prompt: `${tens} 個十和 ${ones} 個一，合起來是多少？`,
        answer: tens * 10 + ones,
      },
    ],
  }
}

function sortItem(): PlayItem {
  const set = new Set<number>()
  while (set.size < 4) set.add(rand(1, 30))
  const nums = [...set]
  const small = Math.random() < 0.5
  const sorted = [...nums].sort((x, y) => (small ? x - y : y - x)).map(String)
  return {
    id: `sort-${sorted.join('-')}`,
    steps: [
      {
        kind: 'order',
        prompt: small ? '從小排到大：依序點一點。' : '從大排到小：依序點一點。',
        items: shuffle(nums.map(String)),
        answerOrder: sorted,
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-queue',
    intro: '排隊買冰淇淋，小美排第 18 個。',
    steps: [{ kind: 'number', prompt: '小美後面那個人，排第幾個？', answer: 19 }],
  },
  {
    id: 'st-egg',
    intro: '一盒雞蛋有 10 顆。媽媽買了 2 盒，又買了 6 顆散的。',
    steps: [{ kind: 'number', prompt: '一共有幾顆雞蛋？', answer: 26, unit: '顆' }],
  },
  {
    id: 'st-date',
    intro: '月曆上，今天是 23 號。',
    steps: [{ kind: 'number', prompt: '明天是幾號？', answer: 24, unit: '號' }],
  },
  {
    id: 'st-rope',
    intro: '哥哥跳繩，已經跳了 29 下。',
    steps: [{ kind: 'number', prompt: '再跳 1 下，一共跳了幾下？', answer: 30, unit: '下' }],
  },
  {
    id: 'st-pencil',
    intro: '一捆鉛筆有 10 枝，老師有 3 捆。',
    steps: [{ kind: 'number', prompt: '老師一共有幾枝鉛筆？', answer: 30, unit: '枝' }],
  },
  {
    id: 'st-lift',
    intro: '電梯停在 12 樓，往下走 1 層。',
    steps: [{ kind: 'number', prompt: '電梯現在在幾樓？', answer: 11, unit: '樓' }],
  },
  {
    id: 'st-sticker',
    intro: '小明有 21 張貼紙，小華有 19 張貼紙。',
    steps: [{ kind: 'choice', prompt: '誰的貼紙比較多？', choices: ['小明', '小華', '一樣多'], answer: '小明' }],
  },
  {
    id: 'st-between',
    intro: '老師說：「我想的數，比 20 大，比 25 小。」',
    steps: [{ kind: 'choice', prompt: '老師想的數可能是哪一個？', choices: ['18', '23', '26', '30'], answer: '23' }],
  },
  {
    id: 'st-book',
    intro: '圖書館的書照號碼排好：16 號、17 號、□ 號、19 號。',
    steps: [{ kind: 'number', prompt: '□ 是幾號？', answer: 18, unit: '號' }],
  },
  {
    id: 'st-class',
    intro: '班上的座號從 1 號排到 28 號，小安是最後一號。',
    steps: [{ kind: 'number', prompt: '小安前面那一號是幾號？', answer: 27, unit: '號' }],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['10 個圈一圈，數起來又快又不會錯', '一盒 10 個，2 盒就是 20 個', '先數幾個十，再加上散的幾個一'],
  number: [
    '往後數，數字多 1；倒著數，數字少 1',
    '2 個十和 3 個一，合起來是 23',
    '比大小：先比幾個十，一樣多再比幾個一',
  ],
  challenge: [
    '一盒、一捆 10 個，就是 1 個十',
    '排隊、月曆、樓層，都會用到數字的順序',
    '後面一個多 1，前面一個少 1',
  ],
}

const F = tagFamilies({
  circle: circleItem,
  pack: packItem,
  seqUp: () => seqItem(false),
  seqDown: () => seqItem(true),
  nb: neighborItem,
  to: tensOnesItem,
  sort: sortItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.circle, 3), ...unique(F.pack, 3)])
  } else if (mode === 'number') {
    items = shuffle([F.seqUp(), F.seqDown(), F.nb(), ...unique(F.to, 2), F.sort()])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const count30Play: MathPlayUnit = { round, families: F }
