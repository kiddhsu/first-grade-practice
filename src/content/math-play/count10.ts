/**
 * 數學新版玩法：一上「10 以內的數」
 * 動手做：點一個數一個、點出幾個／填一填：看圖寫數、數字順序、0／生活小題：數一數生活裡的東西
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { FRUITS, rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

/* ───────── 動手做 ───────── */

/** 每一個都點一下，邊點邊數，再說出一共幾個 */
function countAllItem(): PlayItem {
  const n = rand(3, 10)
  const f = shuffle(FRUITS)[0]
  return {
    id: `all-${n}-${f.name}`,
    steps: [
      {
        kind: 'takeAway',
        mark: 'count',
        prompt: `點一個、數一個：每一${f.unit}${f.name}都要點到，不要重複。`,
        emoji: f.emoji,
        total: n,
        take: n,
      },
      {
        kind: 'number',
        prompt: `最後點到的是第幾個，就是一共有幾${f.unit}。\n一共有幾${f.unit}${f.name}？`,
        answer: n,
        unit: f.unit,
        visual: { type: 'groups', groups: [{ emoji: f.emoji, count: n }] },
      },
    ],
  }
}

/** 從一堆裡點出指定的數量 */
function pickOutItem(): PlayItem {
  const total = rand(6, 10)
  const n = rand(2, total - 1)
  const f = shuffle(FRUITS)[0]
  return {
    id: `pick-${total}-${n}-${f.name}`,
    intro: `籃子裡有很多${f.name}，要拿 ${n} ${f.unit}給小美。`,
    steps: [
      {
        kind: 'takeAway',
        mark: 'count',
        prompt: `點出 ${n} ${f.unit}${f.name}，點到第 ${n} 個就停。`,
        emoji: f.emoji,
        total,
        take: n,
      },
    ],
  }
}

/* ───────── 填一填 ───────── */

function lookItem(): PlayItem {
  const n = rand(1, 10)
  const f = shuffle(FRUITS)[0]
  return {
    id: `look-${n}-${f.name}`,
    steps: [
      {
        kind: 'number',
        prompt: `數一數，有幾${f.unit}${f.name}？`,
        answer: n,
        unit: f.unit,
        visual: { type: 'groups', groups: [{ emoji: f.emoji, count: n }] },
      },
    ],
  }
}

function zeroItem(): PlayItem {
  const f = shuffle(FRUITS)[0]
  return {
    id: `zero-${f.name}`,
    steps: [
      {
        kind: 'number',
        prompt: `盤子裡有幾${f.unit}${f.name}？\n一個都沒有，要用哪個數字？`,
        answer: 0,
        unit: f.unit,
        visual: { type: 'groups', groups: [{ emoji: f.emoji, count: 0, label: '盤子' }] },
      },
    ],
  }
}

function seqItem(): PlayItem {
  const down = Math.random() < 0.4
  const start = down ? rand(4, 10) : rand(0, 7)
  const nums = [0, 1, 2, 3].map((i) => (down ? start - i : start + i))
  const hole = rand(1, 3)
  return {
    id: `seq-${down}-${start}-${hole}`,
    steps: [
      {
        kind: 'number',
        prompt: `${down ? '倒著數' : '數字接龍'}：\n${nums.map((n, i) => (i === hole ? '□' : n)).join('、')}\n□ 是多少？`,
        answer: nums[hole],
      },
    ],
  }
}

function moreItem(): PlayItem {
  const a = rand(1, 9)
  let b = rand(1, 9)
  while (b === a) b = rand(1, 9)
  const f = shuffle(FRUITS)[0]
  return {
    id: `more-${a}-${b}`,
    steps: [
      {
        kind: 'choice',
        prompt: `哪一邊的${f.name}比較多？`,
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
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-hand',
    intro: '伸出一隻手，數數看手指頭。',
    steps: [{ kind: 'number', prompt: '一隻手有幾根手指頭？', answer: 5, unit: '根' }],
  },
  {
    id: 'st-legs',
    intro: '小狗站在草地上。',
    steps: [
      {
        kind: 'number',
        prompt: '小狗有幾隻腳？',
        answer: 4,
        unit: '隻',
        visual: { type: 'groups', groups: [{ emoji: '🐾', count: 4, label: '腳印' }] },
      },
    ],
  },
  {
    id: 'st-eggs',
    intro: '雞媽媽生了 6 顆蛋，又生了 1 顆。',
    steps: [{ kind: 'number', prompt: '比 6 多 1，現在有幾顆蛋？', answer: 7, unit: '顆' }],
  },
  {
    id: 'st-empty',
    intro: '早上冰箱裡有 3 瓶牛奶，全家都喝完了。',
    steps: [{ kind: 'number', prompt: '冰箱裡還有幾瓶牛奶？', answer: 0, unit: '瓶' }],
  },
  {
    id: 'st-ten',
    intro: '老師說：「比 9 多 1 的數，是我們最喜歡的數。」',
    steps: [{ kind: 'number', prompt: '比 9 多 1 是多少？', answer: 10 }],
  },
  {
    id: 'st-car',
    intro: '停車場停了一些車。',
    steps: [
      {
        kind: 'number',
        prompt: '數一數，有幾輛車？',
        answer: 8,
        unit: '輛',
        visual: { type: 'groups', groups: [{ emoji: '🚗', count: 8 }] },
      },
    ],
  },
  {
    id: 'st-fish',
    intro: '哥哥釣到 5 條魚，弟弟釣到 3 條魚。',
    steps: [{ kind: 'choice', prompt: '誰釣到的魚比較多？', choices: ['哥哥', '弟弟', '一樣多'], answer: '哥哥' }],
  },
  {
    id: 'st-cake',
    intro: '妹妹今年 7 歲，蛋糕上插的蠟燭一歲一根。',
    steps: [{ kind: 'number', prompt: '要插幾根蠟燭？', answer: 7, unit: '根' }],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['點一個、數一個，不要漏掉也不要重複', '最後數到幾，就是一共有幾個', '要拿幾個，數到那個數就停'],
  number: ['一個都沒有，就用 0', '往後數，數字多 1；倒著數，數字少 1', '比多少：一個對一個，多出來的那邊比較多'],
  challenge: ['手指、腳、蠟燭，生活裡到處都要數數', '比幾多 1，就是往後數一個', '全部用完了，就是 0'],
}

const F = tagFamilies({
  all: countAllItem,
  pick: pickOutItem,
  look: lookItem,
  zero: zeroItem,
  seq: seqItem,
  more: moreItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.all, 3), ...unique(F.pick, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.look, 2), F.zero(), ...unique(F.seq, 2), F.more()])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const count10Play: MathPlayUnit = { round, families: F }
