/**
 * 數學新版玩法：一上「順序與多少」
 * 動手做：點出第幾個、比多少／填一填：誰排第幾、前一個後一個／生活小題：排隊與比多少
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { FRUITS, rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

const ANIMALS = [
  { emoji: '🐶', name: '小狗' },
  { emoji: '🐱', name: '小貓' },
  { emoji: '🐰', name: '兔子' },
  { emoji: '🐻', name: '小熊' },
  { emoji: '🐼', name: '貓熊' },
  { emoji: '🐸', name: '青蛙' },
  { emoji: '🐷', name: '小豬' },
  { emoji: '🐤', name: '小雞' },
]

function queue(n: number) {
  return pickN(ANIMALS, n)
}

/* ───────── 動手做 ───────── */

function tapPosItem(): PlayItem {
  const line = queue(rand(5, 7))
  const fromLeft = Math.random() < 0.6
  const pos = rand(1, line.length)
  const answer = fromLeft ? pos - 1 : line.length - pos
  return {
    id: `tap-${line.map((a) => a.name).join('')}-${fromLeft}-${pos}`,
    steps: [
      {
        kind: 'tapOne',
        prompt: `從${fromLeft ? '左' : '右'}邊數過來，第 ${pos} 個是誰？點一下。`,
        items: line.map((a) => a.emoji),
        labels: line.map((a, i) => `${a.name}（從${fromLeft ? '左' : '右'}邊數第 ${fromLeft ? i + 1 : line.length - i} 個）`),
        answer,
      },
    ],
  }
}

function moreLessItem(): PlayItem {
  const a = rand(2, 9)
  let b = rand(1, 9)
  while (b === a) b = rand(1, 9)
  const f = shuffle(FRUITS)[0]
  const big = Math.max(a, b)
  const small = Math.min(a, b)
  return {
    id: `ml-${a}-${b}-${f.name}`,
    steps: [
      {
        kind: 'choice',
        prompt: `一個對一個比比看，哪一邊的${f.name}比較多？`,
        choices: ['左邊', '右邊', '一樣多'],
        answer: a > b ? '左邊' : '右邊',
        visual: {
          type: 'groups',
          groups: [
            { emoji: f.emoji, count: a, label: '左邊' },
            { emoji: f.emoji, count: b, label: '右邊' },
          ],
        },
      },
      {
        kind: 'number',
        prompt: `多的那邊比少的那邊多幾${f.unit}？`,
        context: `左邊有 ${a} ${f.unit}，右邊有 ${b} ${f.unit}。`,
        answer: big - small,
        unit: f.unit,
      },
    ],
  }
}

/* ───────── 填一填 ───────── */

function whichPosItem(): PlayItem {
  const line = queue(rand(5, 7))
  const i = rand(0, line.length - 1)
  return {
    id: `pos-${line.map((a) => a.name).join('')}-${i}`,
    steps: [
      {
        kind: 'number',
        prompt: `排隊時，左邊是前面。\n${line[i].name}${line[i].emoji} 從前面數是第幾個？`,
        answer: i + 1,
        visual: { type: 'row', items: line.map((a) => a.emoji) },
      },
    ],
  }
}

function frontCountItem(): PlayItem {
  const line = queue(rand(5, 7))
  const i = rand(1, line.length - 1)
  return {
    id: `front-${line.map((a) => a.name).join('')}-${i}`,
    steps: [
      {
        kind: 'number',
        prompt: `${line[i].name}${line[i].emoji} 的前面有幾隻動物？`,
        answer: i,
        unit: '隻',
        visual: { type: 'row', items: line.map((a) => a.emoji) },
      },
    ],
  }
}

function neighborItem(): PlayItem {
  const n = rand(2, 9)
  const before = Math.random() < 0.5
  return {
    id: `nb-${n}-${before}`,
    steps: [
      {
        kind: 'number',
        prompt: `排第 ${n} 的${before ? '前一個' : '後一個'}，是排第幾？`,
        answer: before ? n - 1 : n + 1,
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-line',
    intro: '小朋友排隊買冰淇淋，小明排第 4 個。',
    steps: [{ kind: 'number', prompt: '小明前面有幾個人？', answer: 3, unit: '個' }],
  },
  {
    id: 'st-self',
    intro: '小華的前面有 2 個人。',
    steps: [{ kind: 'number', prompt: '小華排第幾個？（別忘了算自己）', answer: 3 }],
  },
  {
    id: 'st-race',
    intro: '賽跑時，小安跑第 2 名，小美就在小安的後面一名。',
    steps: [{ kind: 'number', prompt: '小美是第幾名？', answer: 3 }],
  },
  {
    id: 'st-cups',
    intro: '桌上有 6 個杯子，只有 4 根吸管，一個杯子插一根。',
    steps: [
      { kind: 'choice', prompt: '杯子和吸管，哪一個比較多？', choices: ['杯子', '吸管', '一樣多'], answer: '杯子' },
      { kind: 'number', prompt: '還差幾根吸管，每個杯子才都有？', context: '6 個杯子，4 根吸管。', answer: 2, unit: '根' },
    ],
  },
  {
    id: 'st-chairs',
    intro: '有 5 個小朋友玩搶椅子，只放了 5 張椅子。',
    steps: [{ kind: 'choice', prompt: '小朋友和椅子，哪一個比較多？', choices: ['小朋友', '椅子', '一樣多'], answer: '一樣多' }],
  },
  {
    id: 'st-floor',
    intro: '大樓從下往上數，小安家住第 3 層，奶奶家在小安家的上面一層。',
    steps: [{ kind: 'number', prompt: '奶奶家住第幾層？', answer: 4 }],
  },
  {
    id: 'st-books',
    intro: '書架上從左邊數過來，第 1 本是故事書，第 2 本是圖鑑，第 3 本是繪本。',
    steps: [{ kind: 'choice', prompt: '從左邊數第 2 本是什麼？', choices: ['故事書', '圖鑑', '繪本'], answer: '圖鑑' }],
  },
  {
    id: 'st-total',
    intro: '小明排第 3 個，他的後面還有 2 個人，沒有別人了。',
    steps: [{ kind: 'number', prompt: '這一排一共有幾個人？', answer: 5, unit: '個' }],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['從哪一邊開始數很重要：從左數和從右數不一樣', '一個對一個比，多出來的那邊比較多', '多幾個：數一數沒配到的有幾個'],
  number: ['排第幾，要從前面一個一個數到自己', '排第 5 的前面有 4 個', '前一個少 1，後一個多 1'],
  challenge: ['前面有幾個人，再加上自己，就是排第幾', '一個配一個，配完還剩的就是多的', '「第幾個」是位置，「幾個」是數量'],
}

const F = tagFamilies({
  tap: tapPosItem,
  ml: moreLessItem,
  pos: whichPosItem,
  front: frontCountItem,
  nb: neighborItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.tap, 3), ...unique(F.ml, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.pos, 2), ...unique(F.front, 2), ...unique(F.nb, 2)])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const orderPlay: MathPlayUnit = { round, families: F }
