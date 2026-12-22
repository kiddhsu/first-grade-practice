/**
 * 數學新版玩法：一下「形狀與形體」
 * 動手做：形體分類箱、會滾會疊／描一描：立體的面描下來是什麼形狀／生活小題
 * 「形體」指立體的東西（球、罐子、箱子）；描下來的「形狀」才是平面的
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

type Solid = 'ball' | 'can' | 'box' | 'cube'
const SOLID_NAME: Record<Solid, string> = { ball: '球', can: '罐子', box: '箱子', cube: '方塊' }

const OBJECTS: { token: string; name: string; solid: Solid }[] = [
  { token: '⚽', name: '足球', solid: 'ball' },
  { token: '🏀', name: '籃球', solid: 'ball' },
  { token: '🍊', name: '橘子', solid: 'ball' },
  { token: '🥫', name: '罐頭', solid: 'can' },
  { token: '🥁', name: '鼓', solid: 'can' },
  { token: '🧻', name: '捲筒衛生紙', solid: 'can' },
  { token: '📦', name: '紙箱', solid: 'box' },
  { token: '🧃', name: '鋁箔包', solid: 'box' },
  { token: '🎁', name: '禮物盒', solid: 'box' },
  { token: '🎲', name: '骰子', solid: 'cube' },
  { token: '🧊', name: '冰塊', solid: 'cube' },
]

/** 描下面那一面會得到的形狀 */
const TRACE: Record<Solid, { token: string; name: string } | null> = {
  ball: null,
  can: { token: 'shape:circle:#5b9fd9', name: '圓形' },
  box: { token: 'shape:rect:#3dce9a', name: '長方形' },
  cube: { token: 'shape:square:#f0b429', name: '正方形' },
}

const TRACE_CHOICES = [
  { token: 'shape:circle:#5b9fd9', name: '圓形' },
  { token: 'shape:triangle:#e25555', name: '三角形' },
  { token: 'shape:square:#f0b429', name: '正方形' },
  { token: 'shape:rect:#3dce9a', name: '長方形' },
]

/* ───────── 動手做 ───────── */

function sortItem(): PlayItem {
  const kinds: Solid[] = pickN(['ball', 'can', 'box'] as Solid[], 3)
  const items = shuffle(kinds.flatMap((k) => pickN(OBJECTS.filter((o) => o.solid === k), 2)))
  return {
    id: `sort-${items.map((i) => i.name).join('')}`,
    steps: [
      {
        kind: 'sortBins',
        prompt: '它們長得像什麼？一個一個放進對的箱子。',
        bins: kinds.map((k) => `像${SOLID_NAME[k]}`),
        items: items.map((o) => ({ token: o.token, name: o.name, bin: kinds.indexOf(o.solid) })),
      },
    ],
  }
}

function rollItem(): PlayItem {
  // 會滾的（球、罐子）和不會滾的（箱子、方塊）都要有，答案才不會全選或全不選
  const balls = pickN(OBJECTS.filter((o) => o.solid === 'ball'), rand(1, 2))
  const cans = pickN(OBJECTS.filter((o) => o.solid === 'can'), 1)
  const flats = pickN(OBJECTS.filter((o) => o.solid === 'box' || o.solid === 'cube'), 5 - balls.length - 1)
  const shown = shuffle([...balls, ...cans, ...flats])
  const roll = Math.random() < 0.5
  const answers = shown
    .filter((o) => (roll ? o.solid === 'ball' || o.solid === 'can' : o.solid !== 'ball'))
    .map((o) => `${o.token} ${o.name}`)
  return {
    id: `roll-${shown.map((o) => o.name).join('')}-${roll}`,
    steps: [
      {
        kind: 'multi',
        prompt: roll
          ? '哪些放倒推一下會滾動？全部選出來。'
          : '哪些可以穩穩的疊上去（上面再放一個）？全部選出來。',
        choices: shown.map((o) => `${o.token} ${o.name}`),
        answers,
      },
    ],
  }
}

/* ───────── 描一描 ───────── */

function traceItem(): PlayItem {
  const o = pickN(
    // 紙箱、禮物盒的底可能是長方形也可能是正方形，不拿來考
    OBJECTS.filter((x) => TRACE[x.solid] && x.name !== '紙箱' && x.name !== '禮物盒'),
    1,
  )[0]
  const t = TRACE[o.solid]!
  const choices = shuffle(TRACE_CHOICES)
  return {
    id: `trace-${o.name}`,
    steps: [
      {
        kind: 'tapOne',
        prompt: `把${o.token} ${o.name}立在紙上，沿著下面描一圈，會描出什麼形狀？`,
        items: choices.map((c) => c.token),
        labels: choices.map((c) => c.name),
        answer: choices.findIndex((c) => c.token === t.token),
      },
    ],
  }
}

function faceItem(): PlayItem {
  const isCube = Math.random() < 0.5
  return {
    id: `face-${isCube}`,
    steps: isCube
      ? [
          { kind: 'number', prompt: '🎲 骰子有幾個面？', answer: 6, unit: '個' },
          {
            kind: 'choice',
            prompt: '骰子的每一個面都是什麼形狀？',
            choices: ['正方形', '圓形', '三角形'],
            answer: '正方形',
          },
        ]
      : [
          {
            kind: 'choice',
            prompt: '⚽ 足球放在桌上，怎麼描都描不出一個形狀，為什麼？',
            choices: ['球沒有平平的面', '球太大了', '球是方的'],
            answer: '球沒有平平的面',
          },
        ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-tower',
    intro: '小明想把積木疊得高高的。',
    steps: [
      {
        kind: 'choice',
        prompt: '最上面放哪一個，最不容易滾下來？',
        choices: ['🎲 方塊', '⚽ 球', '🥫 倒著放的罐子'],
        answer: '🎲 方塊',
      },
    ],
  },
  {
    id: 'st-slide',
    intro: '把東西放在溜滑梯上面。',
    steps: [
      {
        kind: 'multi',
        prompt: '哪些會一路滾下來？全部選出來。',
        choices: ['⚽ 球', '🥫 躺著的罐頭', '📦 紙箱', '🎲 骰子'],
        answers: ['⚽ 球', '🥫 躺著的罐頭'],
      },
    ],
  },
  {
    id: 'st-stamp',
    intro: '用鋁箔包沾顏料蓋印章。',
    steps: [
      {
        kind: 'choice',
        prompt: '蓋出來的是什麼形狀？',
        choices: ['長方形', '圓形', '三角形'],
        answer: '長方形',
      },
    ],
  },
  {
    id: 'st-can',
    intro: '罐頭有兩個平平的面，旁邊是彎彎的。',
    steps: [
      {
        kind: 'choice',
        prompt: '罐頭可以怎麼放，才不會滾走？',
        choices: ['立起來放', '躺著放', '怎麼放都會滾'],
        answer: '立起來放',
      },
    ],
  },
  {
    id: 'st-count',
    intro: '桌上有 ⚽ 🥫 📦 🏀 🎲 🧻 🍊',
    steps: [
      { kind: 'number', prompt: '像球的有幾個？', answer: 3, unit: '個' },
      { kind: 'number', prompt: '像罐子的有幾個？', answer: 2, unit: '個' },
    ],
  },
  {
    id: 'st-box',
    intro: '🎁 禮物盒有 6 個面。',
    steps: [
      {
        kind: 'choice',
        prompt: '禮物盒和骰子哪裡一樣？',
        choices: ['都有平平的面，可以疊高', '都會滾來滾去', '都是圓的'],
        answer: '都有平平的面，可以疊高',
      },
    ],
  },
  {
    id: 'st-odd',
    intro: '找出不一樣的：🥫 罐頭、🥁 鼓、🧻 捲筒衛生紙、📦 紙箱',
    steps: [
      {
        kind: 'choice',
        prompt: '哪一個長得不像罐子？',
        choices: ['🥫 罐頭', '🥁 鼓', '🧻 捲筒衛生紙', '📦 紙箱'],
        answer: '📦 紙箱',
      },
    ],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['像球的東西，到處都會滾', '像罐子的，躺著會滾，立起來就不會', '像箱子、方塊的，有平平的面，可以疊高'],
  number: ['罐子的底描下來是圓形', '方塊的每一面都是正方形，一共 6 個面', '球沒有平平的面，描不出形狀'],
  challenge: ['看東西的樣子，就知道它會不會滾', '要疊高，就選有平平的面的', '立體的東西描下來，才會變成平面的形狀'],
}

const F = tagFamilies({
  sort: sortItem,
  roll: rollItem,
  trace: traceItem,
  face: faceItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.sort, 3), ...unique(F.roll, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.trace, 4), ...unique(F.face, 2)])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const shape3dPlay: MathPlayUnit = { round, families: F }
