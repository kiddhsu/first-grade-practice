/**
 * 數學新版玩法：一下「100 以內的數」
 * 動手做：10 個一圈、一盒 10 個數一數／數字接龍：前後鄰居、多 10 少 10、幾個十幾個一、排大小／生活小題
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

const BOXES = [
  { box: '📦', thing: '✏️', name: '鉛筆', unit: '枝', boxName: '一盒' },
  { box: '📦', thing: '🥚', name: '雞蛋', unit: '顆', boxName: '一盒' },
  { box: '🍫', thing: '🍬', name: '糖果', unit: '顆', boxName: '一包' },
]

/* ───────── 動手做 ───────── */

function circleItem(): PlayItem {
  const n = rand(21, 59)
  return {
    id: `circle-${n}`,
    steps: [
      { kind: 'groupTen', prompt: '10 個圈成一圈：點一整排把它圈起來。', count: n },
      { kind: 'number', prompt: `${Math.floor(n / 10)} 個十和 ${n % 10} 個一，一共有幾個？`, answer: n, unit: '個' },
    ],
  }
}

function boxItem(): PlayItem {
  const b = pickN(BOXES, 1)[0]
  const tens = rand(2, 9)
  const ones = rand(0, 9)
  return {
    id: `box-${b.name}-${tens}-${ones}`,
    intro: `${b.boxName}${b.name}有 10 ${b.unit}。`,
    steps: [
      {
        kind: 'number',
        prompt: `${tens} ${b.boxName.slice(1)}和 ${ones} ${b.unit}散的，一共有幾${b.unit}${b.name}？`,
        answer: tens * 10 + ones,
        unit: b.unit,
        visual: {
          type: 'groups',
          groups: [
            { emoji: b.box, count: tens, label: `${tens} ${b.boxName.slice(1)}` },
            { emoji: b.thing, count: ones, label: `${ones} ${b.unit}散的` },
          ],
        },
      },
    ],
  }
}

/* ───────── 數字接龍 ───────── */

function neighborItem(): PlayItem {
  const n = rand(12, 98)
  const before = Math.random() < 0.5
  return {
    id: `nb-${n}-${before}`,
    steps: [
      {
        kind: 'number',
        prompt: before ? `${n} 的前一個數是多少？\n（比 ${n} 少 1）` : `${n} 的後一個數是多少？\n（比 ${n} 多 1）`,
        answer: before ? n - 1 : n + 1,
      },
    ],
  }
}

function tenMoreItem(): PlayItem {
  const n = rand(11, 89)
  const more = Math.random() < 0.5 || n < 20
  return {
    id: `ten-${n}-${more}`,
    steps: [
      {
        kind: 'number',
        prompt: more ? `比 ${n} 多 10 是多少？` : `比 ${n} 少 10 是多少？`,
        answer: more ? n + 10 : n - 10,
      },
    ],
  }
}

function placeItem(): PlayItem {
  const n = rand(21, 99)
  const tens = Math.floor(n / 10)
  const ones = n % 10
  const ask = rand(0, 2)
  if (ask === 0)
    return {
      id: `place-${n}-0`,
      steps: [{ kind: 'number', prompt: `${tens} 個十和 ${ones} 個一合起來是多少？`, answer: n }],
    }
  return {
    id: `place-${n}-${ask}`,
    steps: [
      {
        kind: 'number',
        prompt: ask === 1 ? `${n} 是幾個十和幾個一？\n十位是多少？` : `${n} 的個位是多少？`,
        answer: ask === 1 ? tens : ones,
      },
    ],
  }
}

function sortItem(): PlayItem {
  const nums = pickN(Array.from({ length: 89 }, (_, i) => i + 11), 4)
  // 至少有兩個十位一樣的，要看個位
  const t = Math.floor(nums[0] / 10) * 10
  const x = t + ((nums[0] % 10) + rand(1, 9)) % 10
  if (!nums.includes(x)) nums[1] = x
  const big = Math.random() < 0.5
  const order = [...nums].sort((a, b) => (big ? b - a : a - b))
  return {
    id: `sort-${nums.join('-')}-${big}`,
    steps: [
      {
        kind: 'order',
        prompt: big ? '從大排到小，依序點一點。' : '從小排到大，依序點一點。',
        items: nums.map(String),
        answerOrder: order.map(String),
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-eggs',
    intro: '一盒雞蛋有 10 顆。媽媽買了 4 盒，還有 3 顆散的。',
    steps: [{ kind: 'number', prompt: '一共有幾顆雞蛋？', answer: 43, unit: '顆' }],
  },
  {
    id: 'st-page',
    intro: '小明的故事書看到第 59 頁。',
    steps: [
      { kind: 'number', prompt: '下一頁是第幾頁？', answer: 60, unit: '頁' },
      { kind: 'number', prompt: '再往後翻 10 頁，是第幾頁？', answer: 70, unit: '頁' },
    ],
  },
  {
    id: 'st-cards',
    intro: '哥哥有 68 張卡片，弟弟有 86 張卡片。',
    steps: [
      {
        kind: 'choice',
        prompt: '誰的卡片比較多？',
        choices: ['哥哥', '弟弟', '一樣多'],
        answer: '弟弟',
      },
    ],
  },
  {
    id: 'st-line',
    intro: '大家照號碼排隊，小華拿到 37 號。',
    steps: [
      { kind: 'number', prompt: '排在小華前面一個的是幾號？', answer: 36, unit: '號' },
      { kind: 'number', prompt: '排在小華後面一個的是幾號？', answer: 38, unit: '號' },
    ],
  },
  {
    id: 'st-coins',
    intro: '撲滿裡有 7 個 10 元，還有 5 個 1 元。',
    steps: [{ kind: 'number', prompt: '撲滿裡一共有多少元？', answer: 75, unit: '元' }],
  },
  {
    id: 'st-pencils',
    intro: '老師有 52 枝鉛筆，10 枝綁成一捆。',
    steps: [
      { kind: 'number', prompt: '可以綁成幾捆？', answer: 5, unit: '捆' },
      { kind: 'number', prompt: '還剩幾枝散的？', answer: 2, unit: '枝' },
    ],
  },
  {
    id: 'st-count5',
    intro: '5 個 5 個數：5、10、15、20、□、30',
    steps: [{ kind: 'number', prompt: '□ 是多少？', answer: 25 }],
  },
  {
    id: 'st-floor',
    intro: '小美家住 9 樓，小明家比她高 10 層。',
    steps: [{ kind: 'number', prompt: '小明家住幾樓？', answer: 19, unit: '樓' }],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['10 個一圈，數圈圈比一個一個數快', '幾個十和幾個一，合起來就是一個兩位數', '43 就是 4 個十和 3 個一'],
  number: ['比大小先看十位，十位一樣再看個位', '多 10，十位多 1；少 10，十位少 1', '前一個少 1，後一個多 1'],
  challenge: ['一盒 10 個、一捆 10 枝，都是 1 個十', '68 和 86 不一樣：先看十位', '10 元一個一個數，就是 10、20、30…'],
}

const F = tagFamilies({
  circle: circleItem,
  box: boxItem,
  neighbor: neighborItem,
  tenMore: tenMoreItem,
  place: placeItem,
  sort: sortItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.circle, 3), ...unique(F.box, 3)])
  } else if (mode === 'number') {
    items = shuffle([F.neighbor(), ...unique(F.tenMore, 2), F.place(), ...unique(F.sort, 2)])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const count100Play: MathPlayUnit = { round, families: F }
