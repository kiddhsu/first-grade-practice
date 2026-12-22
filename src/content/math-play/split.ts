/**
 * 數學新版玩法：一上「分與合」
 * 動手做：分到兩個盤子、猜藏起來的／填一填：□ 和 □ 合成幾、找出所有合成／生活小題：分東西
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { FRUITS, rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

/** 總數 3～10，左邊 1～總數－1 */
function pair() {
  const total = rand(3, 10)
  const left = rand(1, total - 1)
  return [total, left] as const
}

/* ───────── 動手做 ───────── */

function plateItem(): PlayItem {
  const [total, left] = pair()
  const f = shuffle(FRUITS)[0]
  return {
    id: `plate-${total}-${left}-${f.name}`,
    intro: `${total} ${f.unit}${f.name}要分到兩個盤子，左盤放 ${left} ${f.unit}，剩下的都放右盤。`,
    steps: [
      {
        kind: 'draw',
        prompt: `用 ○ 代表${f.name}，兩個盤子都畫畫看。`,
        groups: [
          { label: '左盤', count: left },
          { label: '右盤', count: total - left },
        ],
      },
    ],
  }
}

function hiddenItem(): PlayItem {
  const [total, left] = pair()
  const f = shuffle(FRUITS)[0]
  return {
    id: `hide-${total}-${left}-${f.name}`,
    intro: `一共有 ${total} ${f.unit}${f.name}，有些藏在盒子🎁裡。`,
    steps: [
      {
        kind: 'number',
        prompt: `外面看得到 ${left} ${f.unit}。\n盒子裡藏了幾${f.unit}？`,
        answer: total - left,
        unit: f.unit,
        visual: {
          type: 'groups',
          groups: [
            { emoji: f.emoji, count: left, label: '外面' },
            { emoji: '🎁', count: 1, label: '盒子裡？' },
          ],
        },
      },
    ],
  }
}

/* ───────── 填一填 ───────── */

function splitNumItem(): PlayItem {
  const [total, left] = pair()
  return {
    id: `sn-${total}-${left}`,
    steps: [{ kind: 'number', prompt: `${total} 可以分成 ${left} 和 □\n□ 是多少？`, answer: total - left }],
  }
}

function joinNumItem(): PlayItem {
  const [total, left] = pair()
  return {
    id: `jn-${total}-${left}`,
    steps: [{ kind: 'number', prompt: `□ 和 ${total - left} 合起來是 ${total}\n□ 是多少？`, answer: left }],
  }
}

function zeroItem(): PlayItem {
  const total = rand(2, 9)
  return {
    id: `zero-${total}`,
    steps: [
      {
        kind: 'number',
        prompt: `${total} 可以分成 ${total} 和 □\n全部放在一邊，另一邊是多少？`,
        answer: 0,
      },
    ],
  }
}

/** 複選：哪些可以合成 n */
function allPairsItem(): PlayItem {
  const n = rand(5, 10)
  const good = shuffle(Array.from({ length: n - 1 }, (_, i) => `${i + 1} 和 ${n - i - 1}`)).slice(0, 2)
  const bad = new Set<string>()
  while (bad.size < 2) {
    const x = rand(1, n - 1)
    const y = rand(1, 9)
    if (x + y !== n) bad.add(`${x} 和 ${y}`)
  }
  return {
    id: `all-${n}-${good.join('|')}`,
    steps: [
      {
        kind: 'multi',
        prompt: `哪些可以合成 ${n}？全部選出來。`,
        choices: shuffle([...good, ...bad]),
        answers: good,
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-candy',
    intro: '8 顆糖果分給哥哥和妹妹，哥哥拿 5 顆。',
    steps: [{ kind: 'number', prompt: '妹妹拿幾顆？', answer: 3, unit: '顆' }],
  },
  {
    id: 'st-hands',
    intro: '小美兩隻手一共拿了 6 顆彈珠，打開左手有 2 顆。',
    steps: [{ kind: 'number', prompt: '右手有幾顆彈珠？', answer: 4, unit: '顆' }],
  },
  {
    id: 'st-bus',
    intro: '9 個小朋友坐兩輛車去郊遊，第一輛坐 4 個。',
    steps: [{ kind: 'number', prompt: '第二輛坐幾個小朋友？', answer: 5, unit: '個' }],
  },
  {
    id: 'st-ways',
    intro: '5 顆草莓分到兩個盤子，每個盤子至少放 1 顆。',
    steps: [
      {
        kind: 'multi',
        prompt: '下面哪些是可以的分法？全部選出來。',
        choices: ['1 和 4', '2 和 3', '3 和 3', '4 和 1', '5 和 1'],
        answers: ['1 和 4', '2 和 3', '4 和 1'],
      },
    ],
  },
  {
    id: 'st-pencil',
    intro: '鉛筆盒裡有紅色和藍色鉛筆，一共 7 枝，紅色有 3 枝。',
    steps: [{ kind: 'number', prompt: '藍色鉛筆有幾枝？', answer: 4, unit: '枝' }],
  },
  {
    id: 'st-fish',
    intro: '魚缸裡有 10 條魚，大魚和小魚一樣多。',
    steps: [{ kind: 'number', prompt: '小魚有幾條？', answer: 5, unit: '條' }],
  },
  {
    id: 'st-shoe',
    intro: '門口有 4 隻鞋子，左腳穿的有 2 隻。',
    steps: [{ kind: 'number', prompt: '右腳穿的有幾隻？', answer: 2, unit: '隻' }],
  },
  {
    id: 'st-zero',
    intro: '6 塊餅乾分給小安和小華，小安全部拿走了。',
    steps: [{ kind: 'number', prompt: '小華拿到幾塊？', answer: 0, unit: '塊' }],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['一堆東西可以分成兩堆，兩堆合起來還是一樣多', '知道全部和一邊，就能算出另一邊', '分的時候一個都不能少'],
  number: ['7 可以分成 3 和 4，3 和 4 也可以合成 7', '一個數有好多種分法', '全部放一邊，另一邊就是 0'],
  challenge: ['分東西：全部 ＝ 一邊 ＋ 另一邊', '兩邊一樣多，就是對半分', '想分法時，從 1 開始一個一個試'],
}

const F = tagFamilies({
  plate: plateItem,
  hide: hiddenItem,
  sn: splitNumItem,
  jn: joinNumItem,
  zero: zeroItem,
  all: allPairsItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.plate, 3), ...unique(F.hide, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.sn, 2), ...unique(F.jn, 2), F.zero(), F.all()])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const splitPlay: MathPlayUnit = { round, families: F }
