/**
 * 數學新版玩法：一下「數數看有多少元」（1、5、10 元）
 * 動手做：數錢包、拿出剛好的錢／算一算：兩樣一共多少、夠不夠、找錢／生活小題：柑仔店
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

/** 東西和合理的價錢範圍 */
const GOODS = [
  { emoji: '🍬', name: '糖果', min: 2, max: 9 },
  { emoji: '✏️', name: '鉛筆', min: 5, max: 15 },
  { emoji: '🧃', name: '果汁', min: 10, max: 25 },
  { emoji: '🍪', name: '餅乾', min: 8, max: 20 },
  { emoji: '📒', name: '筆記本', min: 15, max: 39 },
  { emoji: '🎈', name: '氣球', min: 5, max: 12 },
  { emoji: '🧽', name: '橡皮擦', min: 5, max: 15 },
  { emoji: '🍦', name: '冰淇淋', min: 12, max: 30 },
  { emoji: '🧸', name: '小熊玩偶', min: 25, max: 39 },
]

/** 價錢合理的東西 */
function goodsFor(price: number) {
  const ok = GOODS.filter((g) => price >= g.min && price <= g.max)
  return pickN(ok.length ? ok : GOODS.slice(-1), 1)[0]
}

const priceOf = (g: (typeof GOODS)[number]) => rand(g.min, g.max)

/** 把錢拆成硬幣：tens 個 10 元、fives 個 5 元、ones 個 1 元，由大到小排 */
function coinsOf(tens: number, fives: number, ones: number) {
  return [...Array(tens).fill(10), ...Array(fives).fill(5), ...Array(ones).fill(1)] as number[]
}

const sum = (cs: number[]) => cs.reduce((n, c) => n + c, 0)

/* ───────── 動手做 ───────── */

function countItem(): PlayItem {
  const coins = coinsOf(rand(0, 4), rand(0, 2), rand(1, 4))
  const mixed = Math.random() < 0.5 ? shuffle(coins) : coins
  const total = sum(coins)
  return {
    id: `count-${coins.join('')}-${mixed.join('')}`,
    steps: [
      {
        kind: 'number',
        prompt: '錢包裡一共有多少元？\n先數 10 元，再數 5 元，最後數 1 元。',
        answer: total,
        unit: '元',
        visual: { type: 'coins', coins: mixed },
      },
    ],
  }
}

/** 拿出剛好的錢：錢包的錢一定夠，而且一定湊得出來 */
function payItem(): PlayItem {
  const price = rand(6, 38)
  const g = goodsFor(price)
  const tens = Math.floor(price / 10)
  const rest = price % 10
  const fives = rest >= 5 ? 1 : 0
  const ones = rest % 5
  // 錢包多放一些，讓孩子自己挑
  const purse = coinsOf(tens + rand(0, 1), fives + rand(0, 1), ones + rand(1, 3))
  return {
    id: `pay-${g.name}-${price}-${purse.join('')}`,
    intro: `${g.emoji} ${g.name}一個 ${price} 元。`,
    steps: [
      {
        kind: 'payCoins',
        prompt: `從錢包拿出剛好 ${price} 元，放進盤子。`,
        amount: price,
        coins: purse,
      },
    ],
  }
}

/* ───────── 算一算 ───────── */

function totalItem(): PlayItem {
  const [x, y] = pickN(GOODS.filter((g) => g.max <= 30), 2)
  const a = priceOf(x)
  const b = priceOf(y)
  return {
    id: `total-${x.name}-${a}-${y.name}-${b}`,
    intro: `${x.emoji} ${x.name} ${a} 元，${y.emoji} ${y.name} ${b} 元。`,
    steps: [
      { kind: 'equation', prompt: '兩樣都買，一共要多少元？先寫算式。', a, op: '+', b, c: a + b, commutative: true },
      { kind: 'number', prompt: '答：一共要多少元？', answer: a + b, unit: '元' },
    ],
  }
}

/** 夠不夠：有時夠、有時不夠 */
function enoughItem(): PlayItem {
  const coins = coinsOf(rand(1, 3), rand(0, 1), rand(0, 4))
  const have = sum(coins)
  const enough = Math.random() < 0.5
  const price = enough ? rand(Math.max(3, have - 8), have) : rand(have + 1, have + 8)
  const ans = enough ? '夠' : '不夠'
  const g = goodsFor(price)
  return {
    id: `enough-${coins.join('')}-${price}`,
    intro: `${g.emoji} ${g.name}要 ${price} 元。`,
    steps: [
      { kind: 'number', prompt: '先數數看，錢包裡有多少元？', answer: have, unit: '元', visual: { type: 'coins', coins } },
      {
        kind: 'choice',
        prompt: `錢包裡有 ${have} 元，買 ${price} 元的${g.name}，錢夠不夠？`,
        choices: ['夠', '不夠'],
        answer: ans,
      },
    ],
  }
}

function changeItem(): PlayItem {
  const pay = Math.random() < 0.5 ? 10 : 20
  const price = rand(pay - 9, pay - 1)
  const g = goodsFor(price)
  return {
    id: `change-${pay}-${price}`,
    intro: `${g.emoji} ${g.name} ${price} 元，付了 ${pay} 元。`,
    steps: [
      { kind: 'equation', prompt: '老闆要找回多少元？先寫算式。', a: pay, op: '-', b: price, c: pay - price },
      { kind: 'number', prompt: '答：要找回多少元？', answer: pay - price, unit: '元' },
    ],
  }
}

/* ───────── 生活小題：柑仔店（固定題庫） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-shop1',
    intro: '柑仔店：🍬 糖果 5 元、🍪 餅乾 12 元。小明有 2 個 10 元。',
    steps: [
      { kind: 'number', prompt: '糖果和餅乾都買，一共要多少元？', answer: 17, unit: '元' },
      { kind: 'choice', prompt: '小明的 20 元夠不夠？', choices: ['夠', '不夠'], answer: '夠' },
      { kind: 'number', prompt: '付 20 元，要找回多少元？', answer: 3, unit: '元' },
    ],
  },
  {
    id: 'st-shop2',
    intro: '🎈 氣球一個 8 元。小美的錢包有 1 個 5 元、2 個 1 元。',
    steps: [
      { kind: 'number', prompt: '小美有多少元？', answer: 7, unit: '元', visual: { type: 'coins', coins: [5, 1, 1] } },
      { kind: 'choice', prompt: '夠不夠買一個氣球？', choices: ['夠', '不夠'], answer: '不夠' },
      { kind: 'number', prompt: '還差多少元？', answer: 1, unit: '元' },
    ],
  },
  {
    id: 'st-shop3',
    intro: '📒 筆記本 25 元。',
    steps: [
      {
        kind: 'payCoins',
        prompt: '拿出剛好 25 元，放進盤子。',
        amount: 25,
        coins: [10, 10, 10, 5, 5, 1, 1, 1, 1, 1],
      },
      {
        kind: 'choice',
        prompt: '25 元最少要用幾個硬幣？',
        choices: ['2 個', '3 個', '5 個'],
        answer: '3 個',
      },
    ],
  },
  {
    id: 'st-shop4',
    intro: '哥哥有 3 個 10 元，弟弟有 6 個 5 元。',
    steps: [
      { kind: 'number', prompt: '哥哥有多少元？', answer: 30, unit: '元' },
      { kind: 'number', prompt: '弟弟有多少元？', answer: 30, unit: '元' },
      { kind: 'choice', prompt: '誰的錢比較多？', choices: ['哥哥', '弟弟', '一樣多'], answer: '一樣多' },
    ],
  },
  {
    id: 'st-shop5',
    intro: '到銀行換零錢。',
    steps: [
      { kind: 'number', prompt: '1 個 10 元可以換幾個 1 元？', answer: 10, unit: '個' },
      { kind: 'number', prompt: '1 個 10 元可以換幾個 5 元？', answer: 2, unit: '個' },
    ],
  },
  {
    id: 'st-shop6',
    intro: '🍦 冰淇淋 15 元，🧃 果汁 9 元。小華有 20 元，只能買一樣。',
    steps: [
      {
        kind: 'choice',
        prompt: '買哪一樣，找回的錢比較多？',
        choices: ['冰淇淋', '果汁'],
        answer: '果汁',
      },
      { kind: 'number', prompt: '買果汁要找回多少元？', answer: 11, unit: '元' },
    ],
  },
  {
    id: 'st-shop7',
    intro: '撲滿裡倒出 2 個 10 元、3 個 5 元、4 個 1 元。',
    steps: [
      {
        kind: 'number',
        prompt: '一共有多少元？',
        answer: 39,
        unit: '元',
        visual: { type: 'coins', coins: [10, 10, 5, 5, 5, 1, 1, 1, 1] },
      },
    ],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['數錢先數大的：10 元、再 5 元、最後 1 元', '10 元一個一個數：10、20、30…', '拿錢要剛好，多了少了都不行'],
  number: ['兩樣東西的錢，加起來就是一共多少', '錢包的錢比價錢多或一樣，就夠買', '付的錢 － 價錢 ＝ 找回的錢'],
  challenge: ['1 個 10 元 ＝ 2 個 5 元 ＝ 10 個 1 元', '不夠的時候，用減法算還差多少', '先想一共多少，再想夠不夠、找多少'],
}

const F = tagFamilies({
  count: countItem,
  pay: payItem,
  total: totalItem,
  enough: enoughItem,
  change: changeItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.count, 3), ...unique(F.pay, 3)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.total, 2), ...unique(F.enough, 2), ...unique(F.change, 2)])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const moneyPlay: MathPlayUnit = { round, families: F }
