/**
 * 數學新版玩法：一下「20 以內的加法」
 * 動手做：十格板湊十／列算式：看圖寫算式、填缺的數、10 ＋ 幾／生活小題：故事先寫算式再答
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { FRUITS, rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

/** 會進位的一組：a 是 6～9，a ＋ b 是 11～18 */
function carryPair() {
  const a = rand(6, 9)
  const b = rand(11 - a, Math.min(9, 18 - a))
  return { a, b }
}

/* ───────── 動手做 ───────── */

/** 十格板湊十：先補滿 10，再算總數 */
function frameItem(): PlayItem {
  const { a, b } = carryPair()
  return {
    id: `frame-${a}-${b}`,
    intro: `十格板上有 ${a} 個紅點，再放 ${b} 個藍點。`,
    steps: [
      {
        kind: 'number',
        prompt: `第一個十格板還空幾格？\n（再放幾個就湊成 10）`,
        answer: 10 - a,
        unit: '格',
        visual: { type: 'tenFrame', a },
      },
      {
        kind: 'number',
        prompt: `把 ${b} 個藍點放上去，一共有幾個點？`,
        answer: a + b,
        unit: '個',
        visual: { type: 'tenFrame', a, b },
      },
    ],
  }
}

/** 拆數湊十：9 ＋ 4，把 4 拆成 1 和 3 */
function splitTenItem(): PlayItem {
  const { a, b } = carryPair()
  const need = 10 - a
  return {
    id: `split-${a}-${b}`,
    intro: `算 ${a} ＋ ${b}：先把 ${b} 拆開，幫 ${a} 湊成 10。`,
    steps: [
      {
        kind: 'number',
        prompt: `${a} 要再加幾，才會變成 10？`,
        answer: need,
        visual: { type: 'tenFrame', a },
      },
      {
        kind: 'number',
        prompt: `${b} 拆成 ${need} 和幾？`,
        answer: b - need,
      },
      {
        kind: 'number',
        prompt: `10 ＋ ${b - need} ＝ □，所以 ${a} ＋ ${b} ＝ □`,
        answer: a + b,
      },
    ],
  }
}

/* ───────── 列算式 ───────── */

function pictureEqItem(): PlayItem {
  const { a, b } = carryPair()
  const f = pickN(FRUITS, 1)[0]
  return {
    id: `pic-${a}-${b}-${f.emoji}`,
    steps: [
      {
        kind: 'equation',
        prompt: `看圖寫算式：一共有幾${f.unit}${f.name}？`,
        a,
        op: '+',
        b,
        c: a + b,
        commutative: true,
        visual: {
          type: 'groups',
          groups: [
            { emoji: f.emoji, count: a },
            { emoji: f.emoji, count: b },
          ],
        },
      },
    ],
  }
}

function missingItem(): PlayItem {
  const { a, b } = carryPair()
  return {
    id: `miss-${a}-${b}`,
    steps: [{ kind: 'number', prompt: `${a} ＋ □ ＝ ${a + b}\n□ 是多少？`, answer: b }],
  }
}

/** 10 ＋ 幾：十位是 1，個位就是加的數 */
function tenPlusItem(): PlayItem {
  const n = rand(1, 9)
  const flip = Math.random() < 0.5
  return {
    id: `ten-${n}-${flip}`,
    steps: [
      {
        kind: 'number',
        prompt: flip ? `${n} ＋ 10 ＝ □` : `10 ＋ ${n} ＝ □`,
        answer: 10 + n,
        visual: { type: 'tenFrame', a: 10, b: n },
      },
    ],
  }
}

function sameAnswerItem(): PlayItem {
  const { a, b } = carryPair()
  const sum = a + b
  const right = `${b} ＋ ${a}`
  const wrongs = shuffle(
    [`${a} ＋ ${b + 1}`, `${a - 1} ＋ ${b - 1}`, `${a + 1} ＋ ${b + 1}`, `10 ＋ ${sum - 9}`].filter(
      (x) => x !== right,
    ),
  ).slice(0, 2)
  return {
    id: `same-${a}-${b}`,
    steps: [
      {
        kind: 'choice',
        prompt: `哪一題的答案和 ${a} ＋ ${b} 一樣？`,
        choices: shuffle([right, ...wrongs]),
        answer: right,
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

type Story = { text: string; a: number; b: number; ask: string; unit: string }

const STORIES: Story[] = [
  { text: '小明有 8 張貼紙，姊姊又送他 5 張。', a: 8, b: 5, ask: '小明現在有幾張貼紙？', unit: '張' },
  { text: '公車上有 9 個人，到站又上來 6 個人。', a: 9, b: 6, ask: '公車上現在有幾個人？', unit: '個' },
  { text: '籃子裡有 7 顆橘子，媽媽又放進 7 顆。', a: 7, b: 7, ask: '籃子裡現在有幾顆橘子？', unit: '顆' },
  { text: '池塘裡有 6 隻鴨子，又游來 8 隻。', a: 6, b: 8, ask: '池塘裡現在有幾隻鴨子？', unit: '隻' },
  { text: '哥哥摺了 9 隻紙鶴，妹妹摺了 4 隻。', a: 9, b: 4, ask: '兩個人一共摺了幾隻紙鶴？', unit: '隻' },
  { text: '書架上層有 10 本書，下層有 7 本書。', a: 10, b: 7, ask: '書架上一共有幾本書？', unit: '本' },
  { text: '小美早上跳繩 8 下，下午又跳了 9 下。', a: 8, b: 9, ask: '小美一共跳了幾下？', unit: '下' },
  { text: '班上有 7 個男生戴帽子，5 個女生戴帽子。', a: 7, b: 5, ask: '一共有幾個人戴帽子？', unit: '個' },
  { text: '盒子裡有 6 枝紅筆、9 枝藍筆。', a: 6, b: 9, ask: '盒子裡一共有幾枝筆？', unit: '枝' },
  { text: '樹上有 5 隻小鳥，又飛來 8 隻。', a: 5, b: 8, ask: '樹上現在有幾隻小鳥？', unit: '隻' },
]

function storyItem(s: Story): PlayItem {
  return {
    id: `story-${s.a}-${s.b}-${s.unit}`,
    intro: s.text,
    steps: [
      { kind: 'equation', prompt: `${s.ask}先寫算式。`, a: s.a, op: '+', b: s.b, c: s.a + s.b, commutative: true },
      { kind: 'number', prompt: `答：${s.ask}`, answer: s.a + s.b, unit: s.unit },
    ],
  }
}

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['先把 10 湊滿，再看多出幾個', '9 ＋ 4：把 4 拆成 1 和 3，9 ＋ 1 ＝ 10，再加 3 是 13', '十格板滿一排就是 10'],
  number: ['加法前後換位置，答案一樣', '10 ＋ 幾，就是十幾', '答案超過 10，記得先湊十'],
  challenge: ['「又來了」「一共」「合起來」都是用加法', '先寫算式，再寫答案和單位', '算完想一想：合起來有沒有比原本多？'],
}

const F = tagFamilies({
  frame: frameItem,
  split: splitTenItem,
  pic: pictureEqItem,
  miss: missingItem,
  ten: tenPlusItem,
  same: sameAnswerItem,
  story: () => storyItem(pickN(STORIES, 1)[0]),
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.frame, 3), ...unique(F.split, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.pic, 2), ...unique(F.miss, 2), F.ten(), F.same()])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...storyItem(s), family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const add20Play: MathPlayUnit = { round, families: F }
