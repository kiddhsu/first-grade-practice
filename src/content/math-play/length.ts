/**
 * 數學新版玩法：一下「長度」
 * 動手做：用尺量格數（起點不一定在 0）／比一比：長幾格、接起來多長、用不同東西量／生活小題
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
  { label: '筷子', color: '#a9743b' },
  { label: '毛線', color: '#5b9fd9' },
]

/* ───────── 動手做：用尺量 ───────── */

function rulerItem(): PlayItem {
  const t = pickN(THINGS, 1)[0]
  const length = rand(3, 12)
  return {
    id: `ruler-${t.label}-${length}`,
    steps: [
      {
        kind: 'number',
        prompt: `${t.label}從 0 開始量，${t.label}有幾格長？`,
        answer: length,
        unit: '格',
        visual: { type: 'bars', grid: true, ruler: true, bars: [{ ...t, length }] },
      },
    ],
  }
}

/** 起點不在 0：要數格子，或用「結束 － 開始」 */
function offsetRulerItem(): PlayItem {
  const t = pickN(THINGS, 1)[0]
  const offset = rand(1, 4)
  const length = rand(3, 9)
  return {
    id: `offr-${t.label}-${offset}-${length}`,
    intro: `${t.label}沒有放在 0 的地方，從 ${offset} 開始。`,
    steps: [
      {
        kind: 'number',
        prompt: `${t.label}的另一頭到幾？`,
        answer: offset + length,
        visual: { type: 'bars', grid: true, ruler: true, bars: [{ ...t, length, offset }] },
      },
      {
        kind: 'number',
        prompt: `${t.label}有幾格長？（不是看到幾，要數有幾格）`,
        answer: length,
        unit: '格',
        visual: { type: 'bars', grid: true, ruler: true, bars: [{ ...t, length, offset }] },
      },
    ],
  }
}

/* ───────── 比一比 ───────── */

function makeBars(n: number): ExamBar[] {
  const lens = pickN([3, 4, 5, 6, 7, 8, 9, 10, 11], n)
  return pickN(THINGS, n).map((t, i) => ({ ...t, length: lens[i] }))
}

function diffItem(): PlayItem {
  const bars = makeBars(2)
  const [x, y] = [...bars].sort((p, q) => q.length - p.length)
  return {
    id: `diff-${x.label}${x.length}-${y.label}${y.length}`,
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

/** 兩段接起來 */
function joinItem(): PlayItem {
  const a = rand(2, 7)
  const b = rand(2, 7)
  return {
    id: `join-${a}-${b}`,
    intro: `把兩段緞帶頭接尾接起來。`,
    steps: [
      {
        kind: 'number',
        prompt: `紅緞帶 ${a} 格長，藍緞帶 ${b} 格長，接起來有幾格長？`,
        answer: a + b,
        unit: '格',
        visual: {
          type: 'bars',
          grid: true,
          bars: [
            { label: '紅緞帶', color: '#e25555', length: a },
            { label: '藍緞帶', color: '#5b9fd9', length: b, offset: a },
          ],
        },
      },
    ],
  }
}

/** 用不同的東西量，數字不一樣 */
function unitItem(): PlayItem {
  const clips = rand(6, 10)
  const erasers = rand(2, 4)
  return {
    id: `unit-${clips}-${erasers}`,
    intro: `量同一本書：用迴紋針量是 ${clips} 個長，用橡皮擦量是 ${erasers} 個長。`,
    steps: [
      {
        kind: 'choice',
        prompt: '為什麼兩個數字不一樣？',
        choices: ['迴紋針比較短，要用比較多個', '書變長了', '有一個量錯了'],
        answer: '迴紋針比較短，要用比較多個',
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-steps',
    intro: '哥哥用大步量教室，走了 8 步；妹妹用小步量同一間教室，走了 12 步。',
    steps: [
      {
        kind: 'choice',
        prompt: '誰量得對？',
        choices: ['兩個人都對', '只有哥哥對', '只有妹妹對'],
        answer: '兩個人都對',
      },
      {
        kind: 'choice',
        prompt: '要比教室和走廊誰比較長，應該怎麼量？',
        choices: ['用同一個人的步子量', '哥哥量教室、妹妹量走廊', '隨便誰量都可以'],
        answer: '用同一個人的步子量',
      },
    ],
  },
  {
    id: 'st-pencil',
    intro: '小明把鉛筆放在尺上，鉛筆一頭在 3，另一頭在 10。',
    steps: [
      {
        kind: 'number',
        prompt: '鉛筆有幾格長？',
        answer: 7,
        unit: '格',
        visual: {
          type: 'bars',
          grid: true,
          ruler: true,
          bars: [{ label: '鉛筆', color: '#f0b429', length: 7, offset: 3 }],
        },
      },
    ],
  },
  {
    id: 'st-desk',
    intro: '桌子和門搬不動，不能放在一起比。',
    steps: [
      {
        kind: 'choice',
        prompt: '怎麼知道桌子比較寬，還是門比較寬？',
        choices: ['用一條繩子先量桌子，再拿去比門', '用眼睛看一下就好', '比誰比較重'],
        answer: '用一條繩子先量桌子，再拿去比門',
      },
    ],
  },
  {
    id: 'st-clips',
    intro: '用迴紋針量：橡皮擦 3 個長，鉛筆 8 個長，彩色筆 6 個長。',
    steps: [
      {
        kind: 'choice',
        prompt: '哪一個最長？',
        choices: ['橡皮擦', '鉛筆', '彩色筆'],
        answer: '鉛筆',
      },
      { kind: 'number', prompt: '鉛筆比彩色筆長幾個迴紋針？', answer: 2, unit: '個' },
    ],
  },
  {
    id: 'st-straws',
    intro: '兩根吸管接起來，一根 6 格長、一根 5 格長。',
    steps: [{ kind: 'number', prompt: '接起來一共有幾格長？', answer: 11, unit: '格' }],
  },
  {
    id: 'st-rope',
    intro: '跳繩 12 格長，剪掉 4 格。',
    steps: [{ kind: 'number', prompt: '跳繩還剩幾格長？', answer: 8, unit: '格' }],
  },
  {
    id: 'st-hands',
    intro: '爸爸用手掌量桌子是 5 個手掌長，小美量同一張桌子是 8 個手掌長。',
    steps: [
      {
        kind: 'choice',
        prompt: '誰的手掌比較大？',
        choices: ['爸爸', '小美', '一樣大'],
        answer: '爸爸',
      },
    ],
  },
  {
    id: 'st-three',
    intro: '三條緞帶放在格子上比一比。',
    steps: [
      {
        kind: 'choice',
        prompt: '哪一條最短？',
        choices: ['紅緞帶', '藍緞帶', '綠緞帶'],
        answer: '綠緞帶',
        visual: {
          type: 'bars',
          grid: true,
          bars: [
            { label: '紅緞帶', color: '#e25555', length: 7, offset: 1 },
            { label: '藍緞帶', color: '#5b9fd9', length: 6 },
            { label: '綠緞帶', color: '#3dce9a', length: 5, offset: 3 },
          ],
        },
      },
    ],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['用尺量，要從 0 開始對齊', '沒有從 0 開始，就要數有幾格，不是看到幾', '尺上的一格一格，長度都一樣'],
  number: ['用同一種東西量，數字大的比較長', '兩段接起來，長度要加起來', '東西越短，要用越多個才量得完'],
  challenge: ['比長短，要用同樣的東西量', '搬不動的東西，可以用繩子幫忙比', '「長幾格」「剩幾格」也可以用加減來算'],
}

const F = tagFamilies({
  ruler: rulerItem,
  offRuler: offsetRulerItem,
  diff: diffItem,
  join: joinItem,
  unit: unitItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.ruler, 3), ...unique(F.offRuler, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.diff, 2), ...unique(F.join, 3), F.unit()])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const lengthPlay: MathPlayUnit = { round, families: F }
