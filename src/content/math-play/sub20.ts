/**
 * 數學新版玩法：一下「20 以內的減法」
 * 動手做：十格板拆十再減、劃掉算剩幾個／列算式：看圖寫算式、填缺的數、用加法檢查／生活小題：拿走與比多少
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { FRUITS, rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

/** 要借位的一組：a 是 11～18，b 比 a 的個位大 */
function borrowPair() {
  const a = rand(11, 18)
  const ones = a - 10
  const b = rand(ones + 1, 9)
  return { a, b }
}

/* ───────── 動手做 ───────── */

/** 拆十再減：13 － 5，先拿走 3 個變 10，再拿走 2 個 */
function frameItem(): PlayItem {
  const { a, b } = borrowPair()
  const ones = a - 10
  return {
    id: `frame-${a}-${b}`,
    intro: `算 ${a} － ${b}：十格板上有 ${a} 個點，要拿走 ${b} 個。`,
    steps: [
      {
        kind: 'number',
        prompt: `先把散的 ${ones} 個拿走，還要再拿走幾個？`,
        answer: b - ones,
        visual: { type: 'tenFrame', a: 10, b: ones },
      },
      {
        kind: 'number',
        prompt: `從 10 個裡再拿走 ${b - ones} 個，剩下幾個？\n所以 ${a} － ${b} ＝ □`,
        answer: a - b,
        visual: { type: 'tenFrame', a: 10, b: ones, crossed: b },
      },
    ],
  }
}

function takeItem(): PlayItem {
  const { a, b } = borrowPair()
  const f = pickN(FRUITS, 1)[0]
  return {
    id: `take-${a}-${b}-${f.emoji}`,
    intro: `有 ${a} ${f.unit}${f.name}，吃掉 ${b} ${f.unit}。`,
    steps: [
      { kind: 'takeAway', prompt: `點一點，劃掉吃掉的 ${b} ${f.unit}。`, emoji: f.emoji, total: a, take: b },
      { kind: 'number', prompt: `還剩幾${f.unit}？`, answer: a - b, unit: f.unit },
    ],
  }
}

/* ───────── 列算式 ───────── */

function pictureEqItem(): PlayItem {
  const { a, b } = borrowPair()
  const f = pickN(FRUITS, 1)[0]
  return {
    id: `pic-${a}-${b}-${f.emoji}`,
    steps: [
      {
        kind: 'equation',
        prompt: '看圖寫算式：原本 － 拿走 ＝ 剩下',
        a,
        op: '-',
        b,
        c: a - b,
        visual: { type: 'groups', groups: [{ emoji: f.emoji, count: a, crossed: b }] },
      },
    ],
  }
}

function missingItem(): PlayItem {
  const { a, b } = borrowPair()
  return {
    id: `miss-${a}-${b}`,
    steps: [{ kind: 'number', prompt: `${a} － □ ＝ ${a - b}\n□ 是多少？`, answer: b }],
  }
}

/** 用加法檢查減法 */
function checkItem(): PlayItem {
  const { a, b } = borrowPair()
  const c = a - b
  const right = `${c} ＋ ${b} ＝ ${a}`
  const wrongs = [`${a} ＋ ${b} ＝ ${a + b}`, `${c} ＋ ${a} ＝ ${c + a}`]
  return {
    id: `check-${a}-${b}`,
    steps: [
      {
        kind: 'choice',
        prompt: `${a} － ${b} ＝ ${c}\n可以用哪一題加法來檢查？`,
        choices: shuffle([right, ...wrongs]),
        answer: right,
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

type Story = { text: string; a: number; b: number; ask: string; unit: string }

const STORIES: Story[] = [
  { text: '樹上有 13 顆蘋果，掉下來 5 顆。', a: 13, b: 5, ask: '樹上還有幾顆蘋果？', unit: '顆' },
  { text: '小華有 15 張卡片，送給弟弟 7 張。', a: 15, b: 7, ask: '小華還有幾張卡片？', unit: '張' },
  { text: '停車場有 12 輛車，開走了 4 輛。', a: 12, b: 4, ask: '停車場還有幾輛車？', unit: '輛' },
  { text: '盤子裡有 16 塊餅乾，大家吃掉 9 塊。', a: 16, b: 9, ask: '盤子裡還剩幾塊餅乾？', unit: '塊' },
  { text: '教室裡有 14 個小朋友，6 個去上廁所。', a: 14, b: 6, ask: '教室裡還有幾個小朋友？', unit: '個' },
  { text: '哥哥有 14 顆彈珠，弟弟有 9 顆彈珠。', a: 14, b: 9, ask: '哥哥比弟弟多幾顆彈珠？', unit: '顆' },
  { text: '紅花有 11 朵，黃花有 8 朵。', a: 11, b: 8, ask: '紅花比黃花多幾朵？', unit: '朵' },
  { text: '小美跳繩跳了 17 下，小芳跳了 9 下。', a: 17, b: 9, ask: '小芳比小美少跳幾下？', unit: '下' },
  { text: '一本故事書有 18 頁，已經看了 9 頁。', a: 18, b: 9, ask: '還有幾頁沒看？', unit: '頁' },
  { text: '有 12 個座位，已經坐了 7 個人。', a: 12, b: 7, ask: '還有幾個空位？', unit: '個' },
]

function storyItem(s: Story): PlayItem {
  return {
    id: `story-${s.a}-${s.b}-${s.unit}`,
    intro: s.text,
    steps: [
      { kind: 'equation', prompt: `${s.ask}先寫算式。`, a: s.a, op: '-', b: s.b, c: s.a - s.b },
      { kind: 'number', prompt: `答：${s.ask}`, answer: s.a - s.b, unit: s.unit },
    ],
  }
}

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['個位不夠減，就從 10 裡面拿', '13 － 5：先拿走 3 變 10，再拿走 2，剩 8', '劃掉拿走的，再數剩下的'],
  number: ['減完用加法檢查：剩下 ＋ 拿走 ＝ 原本', '減法的答案，不會比原本的數大', '看圖寫算式：原本 － 拿走 ＝ 剩下'],
  challenge: ['「還剩幾個」用減法', '「多幾個」「少幾個」也是用減法：大的減小的', '先寫算式，再寫答案和單位'],
}

const F = tagFamilies({
  frame: frameItem,
  take: takeItem,
  pic: pictureEqItem,
  miss: missingItem,
  check: checkItem,
  story: () => storyItem(pickN(STORIES, 1)[0]),
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.frame, 3), ...unique(F.take, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.pic, 2), ...unique(F.miss, 2), ...unique(F.check, 2)])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...storyItem(s), family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const sub20Play: MathPlayUnit = { round, families: F }
