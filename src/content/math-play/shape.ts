/**
 * 數學新版玩法：一上「認識形狀」（圓形、三角形、正方形、長方形）
 * 動手做：放進分類箱、點出指定形狀／數一數：有幾個、幾個角幾條邊、找不一樣／生活小題：生活中的形狀
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

type Kind = 'circle' | 'triangle' | 'square' | 'rect'

const NAME: Record<Kind, string> = {
  circle: '圓形',
  triangle: '三角形',
  square: '正方形',
  rect: '長方形',
}
const KINDS = Object.keys(NAME) as Kind[]
const COLORS = ['#e25555', '#f0b429', '#3dce9a', '#5b9fd9', '#c86dd7']

const token = (k: Kind) => `shape:${k}:${shuffle(COLORS)[0]}`

/* ───────── 動手做 ───────── */

function sortItem(): PlayItem {
  const kinds = pickN(KINDS, 3)
  // 每一種至少 1 個，一共 6 個
  const picks = shuffle([...kinds, ...Array.from({ length: 3 }, () => kinds[rand(0, 2)])])
  return {
    id: `sort-${picks.join('')}`,
    steps: [
      {
        kind: 'sortBins',
        prompt: '一個一個放進對的箱子。',
        bins: kinds.map((k) => NAME[k]),
        items: picks.map((k) => ({ token: token(k), name: NAME[k], bin: kinds.indexOf(k) })),
      },
    ],
  }
}

function tapShapeItem(): PlayItem {
  const target = shuffle(KINDS)[0]
  const others = KINDS.filter((k) => k !== target)
  const row = shuffle([target, ...Array.from({ length: 4 }, () => others[rand(0, others.length - 1)])])
  return {
    id: `tap-${target}-${row.join('')}`,
    steps: [
      {
        kind: 'tapOne',
        prompt: `哪一個是${NAME[target]}？點一下。`,
        items: row.map(token),
        labels: row.map((k) => NAME[k]),
        answer: row.indexOf(target),
      },
    ],
  }
}

/* ───────── 數一數 ───────── */

function countItem(): PlayItem {
  const target = shuffle(KINDS)[0]
  const n = rand(2, 5)
  const others = KINDS.filter((k) => k !== target)
  const set = shuffle([
    ...Array.from({ length: n }, () => target),
    ...Array.from({ length: rand(3, 5) }, () => others[rand(0, others.length - 1)]),
  ])
  return {
    id: `count-${target}-${set.join('')}`,
    steps: [
      {
        kind: 'number',
        prompt: `數一數，有幾個${NAME[target]}？`,
        answer: n,
        unit: '個',
        visual: { type: 'shapeSet', items: set.map(token) },
      },
    ],
  }
}

const CORNERS: { k: Kind; what: '角' | '邊'; n: number }[] = [
  { k: 'triangle', what: '角', n: 3 },
  { k: 'triangle', what: '邊', n: 3 },
  { k: 'square', what: '角', n: 4 },
  { k: 'square', what: '邊', n: 4 },
  { k: 'rect', what: '角', n: 4 },
  { k: 'rect', what: '邊', n: 4 },
  { k: 'circle', what: '角', n: 0 },
]

function cornerItem(): PlayItem {
  const c = shuffle(CORNERS)[0]
  return {
    id: `corner-${c.k}-${c.what}`,
    steps: [
      {
        kind: 'number',
        prompt: `${NAME[c.k]}有幾個${c.what === '角' ? '尖尖的角' : '直直的邊'}？${c.k === 'circle' ? '\n（沒有就填 0）' : ''}`,
        answer: c.n,
        unit: c.what === '角' ? '個' : '條',
        visual: { type: 'shapeSet', items: [token(c.k)] },
      },
    ],
  }
}

function oddItem(): PlayItem {
  const [main, odd] = pickN(KINDS, 2)
  const row = Array.from({ length: 5 }, () => main)
  const at = rand(0, 4)
  row[at] = odd
  return {
    id: `odd-${main}-${odd}-${at}`,
    steps: [
      {
        kind: 'tapOne',
        prompt: '哪一個和別人不一樣？點一下。',
        items: row.map(token),
        labels: row.map((k) => NAME[k]),
        answer: at,
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

const SHAPE_CHOICES = ['圓形', '三角形', '正方形', '長方形']

const STORIES: PlayItem[] = [
  { id: 'st-clock', intro: '教室牆上掛著時鐘 🕒。', steps: [{ kind: 'choice', prompt: '時鐘的鐘面是什麼形狀？', choices: SHAPE_CHOICES, answer: '圓形' }] },
  { id: 'st-coin', intro: '小美的撲滿裡有好多 1 元硬幣 🪙。', steps: [{ kind: 'choice', prompt: '硬幣是什麼形狀？', choices: SHAPE_CHOICES, answer: '圓形' }] },
  { id: 'st-door', intro: '教室的門 🚪 又高又窄。', steps: [{ kind: 'choice', prompt: '門比較像什麼形狀？', choices: SHAPE_CHOICES, answer: '長方形' }] },
  { id: 'st-sign', intro: '路邊的「慢」字警告標誌 ⚠️，有三個尖尖的角。', steps: [{ kind: 'choice', prompt: '這個標誌是什麼形狀？', choices: SHAPE_CHOICES, answer: '三角形' }] },
  { id: 'st-paper', intro: '摺紙用的色紙，四條邊都一樣長。', steps: [{ kind: 'choice', prompt: '色紙是什麼形狀？', choices: SHAPE_CHOICES, answer: '正方形' }] },
  { id: 'st-roll', intro: '小明想讓東西在地上滾來滾去。', steps: [{ kind: 'choice', prompt: '哪一種形狀最會滾？', choices: SHAPE_CHOICES, answer: '圓形' }] },
  {
    id: 'st-fold',
    intro: '一張正方形色紙，沿著對角線（從一個角到對面的角）對摺。',
    steps: [{ kind: 'choice', prompt: '摺好會變成什麼形狀？', choices: SHAPE_CHOICES, answer: '三角形' }],
  },
  { id: 'st-book', intro: '小安的課本 📕 拿在手上，一邊長一邊短。', steps: [{ kind: 'choice', prompt: '課本的封面是什麼形狀？', choices: SHAPE_CHOICES, answer: '長方形' }] },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['圓形圓圓的，沒有角', '三角形有 3 個角', '正方形 4 條邊一樣長，長方形有長邊也有短邊'],
  number: ['三角形有 3 個角、3 條邊', '正方形和長方形都有 4 個角、4 條邊', '找不一樣：先看大家都長什麼樣子'],
  challenge: ['時鐘、硬幣是圓形', '門、課本是長方形', '色紙是正方形，對摺可以變三角形'],
}

const F = tagFamilies({
  sort: sortItem,
  tap: tapShapeItem,
  count: countItem,
  corner: cornerItem,
  odd: oddItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.sort, 3), ...unique(F.tap, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.count, 3), ...unique(F.corner, 2), F.odd()])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const shapePlay: MathPlayUnit = { round, families: F }
