/**
 * 數學新版玩法樣板：一上「10 以內的加法」
 * 三種玩法：動手做（visual）／列算式（number）／生活小題（challenge）
 * 原則：單一觀念、不放陷阱壓軸題（陷阱題留給期末考專區）
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import type { PlayItem, PlayRound } from './types'

const FRUITS = [
  { emoji: '🍎', name: '蘋果', unit: '顆' },
  { emoji: '🍊', name: '橘子', unit: '顆' },
  { emoji: '🍓', name: '草莓', unit: '顆' },
  { emoji: '🐟', name: '小魚', unit: '條' },
  { emoji: '🐥', name: '小雞', unit: '隻' },
  { emoji: '🎈', name: '氣球', unit: '個' },
  { emoji: '🍬', name: '糖果', unit: '顆' },
  { emoji: '🌸', name: '小花', unit: '朵' },
]

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** 和在 2～10 之間的一組加數 */
function pair(min = 1) {
  const a = rand(min, 8)
  const b = rand(min, Math.min(9, 10 - a))
  return [a, b] as const
}

/* ───────── 動手做 ───────── */

function drawItem(): PlayItem {
  const [a, b] = pair(1)
  const f = shuffle(FRUITS)[0]
  return {
    id: `draw-${a}-${b}-${f.name}`,
    intro: `籃子裡有 ${a} ${f.unit}${f.name}，又放進 ${b} ${f.unit}。`,
    steps: [
      {
        kind: 'draw',
        prompt: '先畫 ○：原本有幾個就畫幾個，放進來的也畫上去。',
        groups: [
          { label: '原本', count: a },
          { label: '放進來', count: b },
        ],
      },
      { kind: 'number', prompt: `合起來一共有幾${f.unit}？`, answer: a + b, unit: f.unit },
    ],
  }
}

function pictureItem(): PlayItem {
  const [a, b] = pair(0)
  const f = shuffle(FRUITS)[0]
  return {
    id: `pic-${a}-${b}-${f.name}`,
    steps: [
      {
        kind: 'number',
        prompt: `左邊和右邊的${f.name}合起來，一共有幾${f.unit}？`,
        answer: a + b,
        unit: f.unit,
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

/* ───────── 列算式 ───────── */

function equationItem(): PlayItem {
  const [a, b] = pair(1)
  const f = shuffle(FRUITS)[0]
  return {
    id: `eq-${a}-${b}-${f.name}`,
    steps: [
      {
        kind: 'equation',
        prompt: '看圖寫算式：左邊 ＋ 右邊 ＝ 合起來',
        a,
        op: '+',
        b,
        c: a + b,
        commutative: true,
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

function missingItem(): PlayItem {
  const [a, b] = pair(1)
  const c = a + b
  return {
    id: `miss-${a}-${b}`,
    steps: [
      {
        kind: 'number',
        prompt: `${a} ＋ □ ＝ ${c}\n□ 是多少？`,
        answer: b,
      },
    ],
  }
}

function makeTenItem(): PlayItem {
  const good = rand(1, 9)
  const answer = `${good} 和 ${10 - good}`
  const wrong = new Set<string>()
  while (wrong.size < 3) {
    const x = rand(1, 8)
    const y = rand(1, 9)
    if (x + y !== 10) wrong.add(`${x} 和 ${y}`)
  }
  return {
    id: `ten-${good}`,
    steps: [
      {
        kind: 'choice',
        prompt: '哪兩個數合起來剛好是 10？',
        choices: shuffle([answer, ...wrong]),
        answer,
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

type Story = { text: string; a: number; b: number; ask: string; unit: string }

const STORIES: Story[] = [
  { text: '樹上有 3 隻小鳥，又飛來 4 隻。', a: 3, b: 4, ask: '一共有幾隻小鳥？', unit: '隻' },
  { text: '哥哥有 5 張貼紙，媽媽又給他 2 張。', a: 5, b: 2, ask: '哥哥現在有幾張貼紙？', unit: '張' },
  { text: '公園裡有 6 個小朋友在玩，又來了 3 個。', a: 6, b: 3, ask: '現在有幾個小朋友？', unit: '個' },
  { text: '盤子裡有 4 顆水餃，爸爸再夾 4 顆進去。', a: 4, b: 4, ask: '盤子裡有幾顆水餃？', unit: '顆' },
  { text: '妹妹左手拿 2 枝鉛筆，右手拿 6 枝。', a: 2, b: 6, ask: '妹妹一共拿幾枝鉛筆？', unit: '枝' },
  { text: '池塘裡有 7 隻青蛙，又跳來 3 隻。', a: 7, b: 3, ask: '池塘裡有幾隻青蛙？', unit: '隻' },
  { text: '早上吃了 1 顆橘子，下午吃了 5 顆。', a: 1, b: 5, ask: '今天一共吃了幾顆橘子？', unit: '顆' },
  { text: '停車場原本沒有車，開進來 5 輛。', a: 0, b: 5, ask: '現在有幾輛車？', unit: '輛' },
  { text: '書架上有 8 本故事書，老師又放上 2 本。', a: 8, b: 2, ask: '書架上有幾本故事書？', unit: '本' },
  { text: '籃子裡有 3 顆紅蘋果和 3 顆綠蘋果。', a: 3, b: 3, ask: '一共有幾顆蘋果？', unit: '顆' },
]

function storyItem(s: Story): PlayItem {
  return {
    id: `story-${s.a}-${s.b}-${s.unit}`,
    intro: s.text,
    steps: [
      {
        kind: 'equation',
        prompt: `${s.ask}先寫算式。`,
        a: s.a,
        op: '+',
        b: s.b,
        c: s.a + s.b,
        commutative: true,
      },
      { kind: 'number', prompt: `答：${s.ask}`, answer: s.a + s.b, unit: s.unit },
    ],
  }
}

/* ───────── 組一輪 ───────── */

function unique(make: () => PlayItem, n: number) {
  const out: PlayItem[] = []
  const seen = new Set<string>()
  let guard = 0
  while (out.length < n && guard < 60) {
    guard += 1
    const it = make()
    if (seen.has(it.id)) continue
    seen.add(it.id)
    out.push(it)
  }
  return out
}

const LEARN: Record<MathModeId, string[]> = {
  visual: ['兩堆合起來，就是用加法', '畫 ○ 一個一個數，就不會數錯', '合起來以後，數量會變多'],
  number: [
    '看圖寫算式：左邊 ＋ 右邊 ＝ 合起來',
    '3 ＋ 4 和 4 ＋ 3，答案一樣',
    '湊 10 的好朋友：1 和 9、2 和 8、3 和 7、4 和 6、5 和 5',
  ],
  challenge: [
    '「又來了」「一共」「合起來」都是用加法',
    '先寫算式，再寫答案和單位',
    '算完想一想：合起來的數有變多嗎？',
  ],
}

export function buildAdd10Round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(drawItem, 3), ...unique(pictureItem, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(equationItem, 3), ...unique(missingItem, 2), makeTenItem()])
  } else {
    items = pickN(STORIES, 6).map(storyItem)
  }
  return { items, learn: LEARN[mode] }
}
