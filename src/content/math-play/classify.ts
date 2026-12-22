/**
 * 數學新版玩法：一下「分類整理」
 * 動手做：照種類或顏色放進分類箱，再數一數／看統計表：幾個、最多、多幾個／生活小題：兩種條件一起看
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

const KINDS = [
  { name: '水果', items: [['🍎', '蘋果'], ['🍌', '香蕉'], ['🍇', '葡萄'], ['🍉', '西瓜']] },
  { name: '動物', items: [['🐶', '小狗'], ['🐱', '小貓'], ['🐰', '兔子'], ['🐷', '小豬']] },
  { name: '交通工具', items: [['🚗', '汽車'], ['🚌', '公車'], ['🚲', '腳踏車'], ['✈️', '飛機']] },
  { name: '文具', items: [['✏️', '鉛筆'], ['📏', '尺'], ['✂️', '剪刀'], ['🖍️', '蠟筆']] },
]

const COLORS = [
  { name: '紅色', hex: '#e25555' },
  { name: '藍色', hex: '#5b9fd9' },
  { name: '黃色', hex: '#f0b429' },
]
const SHAPES = [
  { kind: 'circle', name: '圓形' },
  { kind: 'triangle', name: '三角形' },
  { kind: 'square', name: '正方形' },
]

/* ───────── 動手做：分類箱 ───────── */

function kindSortItem(): PlayItem {
  const kinds = pickN(KINDS, rand(2, 3))
  const items = shuffle(
    kinds.flatMap((k, bin) =>
      pickN(k.items, rand(1, 3)).map(([token, name]) => ({ token, name, bin })),
    ),
  )
  const counts = kinds.map((_, b) => items.filter((it) => it.bin === b).length)
  const max = Math.max(...counts)
  const top = kinds.filter((_, b) => counts[b] === max)
  const steps: PlayItem['steps'] = [
    { kind: 'sortBins', prompt: '照種類分一分：一個一個放進對的箱子。', bins: kinds.map((k) => k.name), items },
  ]
  if (top.length === 1)
    steps.push({
      kind: 'choice',
      prompt: '分好了！哪一類最多？',
      context: items.map((i) => i.token).join(' '),
      choices: kinds.map((k) => k.name),
      answer: top[0].name,
    })
  else {
    const k = rand(0, kinds.length - 1)
    steps.push({ kind: 'number', prompt: `分好了！${kinds[k].name}有幾個？`, answer: counts[k], unit: '個' })
  }
  return { id: `ks-${items.map((i) => i.name).join('')}`, steps }
}

function colorSortItem(): PlayItem {
  const cols = pickN(COLORS, 3)
  const items = shuffle(
    Array.from({ length: rand(5, 7) }, () => {
      const c = rand(0, 2)
      const sh = pickN(SHAPES, 1)[0]
      return { token: `shape:${sh.kind}:${cols[c].hex}`, name: `${cols[c].name}${sh.name}`, bin: c }
    }),
  )
  const k = rand(0, 2)
  return {
    id: `cs-${items.map((i) => i.name).join('')}`,
    steps: [
      { kind: 'sortBins', prompt: '這次照顏色分：形狀不一樣也沒關係。', bins: cols.map((c) => c.name), items },
      {
        kind: 'number',
        prompt: `${cols[k].name}的有幾個？`,
        answer: items.filter((i) => i.bin === k).length,
        unit: '個',
      },
    ],
  }
}

/* ───────── 看統計表 ───────── */

function tableItem(): PlayItem {
  const k = pickN(KINDS, 1)[0]
  const rows = pickN(k.items, 3)
  // 三個數都不一樣，才有唯一的最多、最少
  const nums = pickN([2, 3, 4, 5, 6, 7, 8, 9], 3)
  const maxI = nums.indexOf(Math.max(...nums))
  const minI = nums.indexOf(Math.min(...nums))
  const ask = rand(0, 2)
  const visual = {
    type: 'table' as const,
    head: [k.name, ...rows.map(([e, n]) => `${e} ${n}`)],
    rows: [['數量', ...nums.map(String)]],
  }
  const step: PlayItem['steps'][number] =
    ask === 0
      ? { kind: 'choice', prompt: '哪一種最多？', choices: rows.map(([, n]) => n), answer: rows[maxI][1], visual }
      : ask === 1
        ? { kind: 'choice', prompt: '哪一種最少？', choices: rows.map(([, n]) => n), answer: rows[minI][1], visual }
        : {
            kind: 'number',
            prompt: `${rows[maxI][1]}比${rows[minI][1]}多幾個？`,
            answer: nums[maxI] - nums[minI],
            unit: '個',
            visual,
          }
  return { id: `tb-${rows.map(([, n]) => n).join('')}-${nums.join('')}-${ask}`, steps: [step] }
}

function tallyItem(): PlayItem {
  const k = pickN(KINDS, 1)[0]
  const kinds = pickN(k.items, 3)
  const list = shuffle(kinds.flatMap(([e]) => Array(rand(2, 6)).fill(e) as string[]))
  const pick = rand(0, 2)
  const total = list.length
  return {
    id: `ty-${list.join('')}-${pick}`,
    intro: `大家最喜歡的${k.name}：${list.join(' ')}`,
    steps: [
      {
        kind: 'number',
        prompt: `喜歡 ${kinds[pick][0]} ${kinds[pick][1]}的有幾人？`,
        answer: list.filter((e) => e === kinds[pick][0]).length,
        unit: '人',
      },
      { kind: 'number', prompt: '一共有幾人投票？', answer: total, unit: '人' },
    ],
  }
}

/* ───────── 生活小題：兩個條件一起看（隨機出） ───────── */

function twoWayItem(): PlayItem {
  const items = Array.from({ length: rand(7, 9) }, () => {
    const c = pickN(COLORS, 1)[0]
    const s = pickN(SHAPES, 1)[0]
    return { c, s }
  })
  // 問的組合一定至少有一個
  const { c: pc, s: ps } = pickN(items, 1)[0]
  const both = items.filter((x) => x.c === pc && x.s === ps).length
  return {
    id: `tw-${items.map((x) => x.c.name + x.s.name).join('')}-${pc.name}${ps.name}`,
    steps: [
      {
        kind: 'number',
        prompt: `是${pc.name}、又是${ps.name}的，有幾個？`,
        answer: both,
        unit: '個',
        visual: { type: 'shapeSet', items: items.map((x) => `shape:${x.s.kind}:${x.c.hex}`) },
      },
      {
        kind: 'number',
        prompt: `${pc.name}的一共有幾個？（什麼形狀都算）`,
        answer: items.filter((x) => x.c === pc).length,
        unit: '個',
        visual: { type: 'shapeSet', items: items.map((x) => `shape:${x.s.kind}:${x.c.hex}`) },
      },
    ],
  }
}

const STORIES: PlayItem[] = [
  {
    id: 'st-shoes',
    intro: '鞋櫃裡有：👟 球鞋 4 雙、👡 涼鞋 2 雙、🥾 雨鞋 3 雙。',
    steps: [
      { kind: 'choice', prompt: '哪一種鞋子最多？', choices: ['球鞋', '涼鞋', '雨鞋'], answer: '球鞋' },
      { kind: 'number', prompt: '一共有幾雙鞋？', answer: 9, unit: '雙' },
    ],
  },
  {
    id: 'st-lunch',
    intro: '午餐想吃什麼？舉手的有：🍛 咖哩飯 8 人、🍜 麵 5 人、🍙 飯糰 8 人。',
    steps: [
      {
        kind: 'multi',
        prompt: '哪些最多人想吃？全部選出來。',
        choices: ['咖哩飯', '麵', '飯糰'],
        answers: ['咖哩飯', '飯糰'],
      },
      { kind: 'number', prompt: '想吃咖哩飯的比想吃麵的多幾人？', answer: 3, unit: '人' },
    ],
  },
  {
    id: 'st-way',
    intro: '分類的方法不只一種。',
    steps: [
      {
        kind: 'choice',
        prompt: '紅色的蘋果、紅色的車子、黃色的香蕉、黃色的公車，照什麼分，會分成「紅色」和「黃色」？',
        choices: ['照顏色分', '照種類分', '照大小分'],
        answer: '照顏色分',
      },
      {
        kind: 'choice',
        prompt: '同樣這 4 樣，照種類分，蘋果會和誰同一類？',
        choices: ['香蕉', '車子', '公車'],
        answer: '香蕉',
      },
    ],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['分類要先決定「照什麼分」：種類、顏色、形狀', '一樣的放在一起，比較好數', '照顏色分時，形狀不一樣也放同一箱'],
  number: ['統計表一看，就知道誰最多、誰最少', '多幾個：多的減少的', '每一類加起來，就是全部的數量'],
  challenge: ['兩個條件都要符合，才算數', '同樣的東西，換一種分法，分出來就不一樣', '一樣多的時候，最多的可能不只一個'],
}

const F = tagFamilies({
  kindSort: kindSortItem,
  colorSort: colorSortItem,
  table: tableItem,
  tally: tallyItem,
  twoWay: twoWayItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.kindSort, 3), ...unique(F.colorSort, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.table, 4), ...unique(F.tally, 2)])
  } else {
    items = shuffle([...unique(F.twoWay, 3), ...pickN(STORIES, 3).map((s) => ({ ...s, family: 'story' }))])
  }
  return { items, learn: LEARN[mode] }
}

export const classifyPlay: MathPlayUnit = { round, families: F }
