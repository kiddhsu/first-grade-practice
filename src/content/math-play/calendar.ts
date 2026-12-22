/**
 * 數學新版玩法：一下「幾月幾日星期幾」
 * 看月曆：用真的月曆（2027 年）找星期幾、數幾天後／星期接龍：昨天今天明天、排星期、一年 12 個月／生活小題
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import type { ExamVisual } from '../exam-g1-math-final/questions'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

const YEAR = 2027
const WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

/** 這個月：1 號是星期幾、有幾天 */
function monthInfo(month: number) {
  return {
    startDay: new Date(YEAR, month - 1, 1).getDay(),
    days: new Date(YEAR, month, 0).getDate(),
  }
}

const weekdayOf = (month: number, day: number) => new Date(YEAR, month - 1, day).getDay()

function cal(month: number, marks?: number[]): ExamVisual {
  return { type: 'calendar', month, ...monthInfo(month), marks }
}

/* ───────── 看月曆 ───────── */

function weekdayItem(): PlayItem {
  const month = rand(1, 12)
  const { days } = monthInfo(month)
  const day = rand(1, days)
  const ans = WEEK[weekdayOf(month, day)]
  return {
    id: `wd-${month}-${day}`,
    steps: [
      {
        kind: 'choice',
        prompt: `看月曆：${month} 月 ${day} 日是星期幾？`,
        choices: shuffle([ans, ...pickN(WEEK.filter((w) => w !== ans), 2)]),
        answer: ans,
        visual: cal(month, [day]),
      },
    ],
  }
}

function laterItem(): PlayItem {
  const month = rand(1, 12)
  const { days } = monthInfo(month)
  const after = rand(2, 7)
  const day = rand(1, days - after)
  return {
    id: `later-${month}-${day}-${after}`,
    intro: `今天是 ${month} 月 ${day} 日。`,
    steps: [
      {
        kind: 'number',
        prompt: `再過 ${after} 天是 ${month} 月幾日？`,
        answer: day + after,
        unit: '日',
        visual: cal(month, [day]),
      },
    ],
  }
}

function countDaysItem(): PlayItem {
  const month = rand(1, 12)
  const wd = rand(0, 6)
  const { days } = monthInfo(month)
  const list = Array.from({ length: days }, (_, i) => i + 1).filter((d) => weekdayOf(month, d) === wd)
  return {
    id: `cnt-${month}-${wd}`,
    steps: [
      {
        kind: 'number',
        prompt: `${month} 月有幾個${WEEK[wd]}？`,
        answer: list.length,
        unit: '個',
        visual: cal(month),
      },
    ],
  }
}

function monthDaysItem(): PlayItem {
  const month = rand(1, 12)
  const { days } = monthInfo(month)
  return {
    id: `md-${month}`,
    steps: [
      {
        kind: 'number',
        prompt: `看月曆的最後一天：${YEAR} 年的 ${month} 月有幾天？`,
        answer: days,
        unit: '天',
        visual: cal(month),
      },
    ],
  }
}

/* ───────── 星期接龍 ───────── */

function yesterdayItem(): PlayItem {
  const today = rand(0, 6)
  const ask = rand(0, 2)
  const label = ['昨天', '明天', '後天'][ask]
  const ans = WEEK[(today + [-1, 1, 2][ask] + 7) % 7]
  return {
    id: `yt-${today}-${ask}`,
    steps: [
      {
        kind: 'choice',
        prompt: `今天是${WEEK[today]}，${label}是星期幾？`,
        choices: shuffle([ans, ...pickN(WEEK.filter((w) => w !== ans), 2)]),
        answer: ans,
      },
    ],
  }
}

function weekOrderItem(): PlayItem {
  const start = rand(0, 6)
  const seq = Array.from({ length: 4 }, (_, i) => WEEK[(start + 1 + i) % 7])
  return {
    id: `wo-${start}`,
    steps: [
      {
        kind: 'order',
        prompt: `今天是${WEEK[start]}。\n接下來的 4 天，照順序點一點。`,
        items: shuffle(seq),
        answerOrder: seq,
      },
    ],
  }
}

function monthOrderItem(): PlayItem {
  const m = rand(1, 12)
  const next = Math.random() < 0.5
  return {
    id: `mo-${m}-${next}`,
    steps: [
      {
        kind: 'number',
        prompt: next ? `${m} 月的下一個月是幾月？` : `${m} 月的前一個月是幾月？`,
        answer: next ? (m % 12) + 1 : ((m + 10) % 12) + 1,
        unit: '月',
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫，2027 年真的日子） ───────── */

const STORIES: PlayItem[] = [
  {
    id: 'st-children',
    intro: `4 月 4 日是兒童節。`,
    steps: [
      {
        kind: 'choice',
        prompt: `看月曆：${YEAR} 年的兒童節是星期幾？`,
        choices: shuffle(['星期日', '星期一', '星期六']),
        answer: WEEK[weekdayOf(4, 4)],
        visual: cal(4, [4]),
      },
    ],
  },
  {
    id: 'st-trip',
    intro: '5 月 3 日星期一，老師說：「下星期一去校外教學。」',
    steps: [
      { kind: 'number', prompt: '校外教學是 5 月幾日？', answer: 10, unit: '日', visual: cal(5, [3]) },
    ],
  },
  {
    id: 'st-week',
    intro: '認識星期和月份。',
    steps: [
      { kind: 'number', prompt: '從星期日到星期六，一個星期有幾天？', answer: 7, unit: '天' },
      { kind: 'number', prompt: '一年有幾個月？', answer: 12, unit: '個' },
    ],
  },
  {
    id: 'st-bday',
    intro: '小明的生日是 6 月 18 日，今天是 6 月 12 日。',
    steps: [
      { kind: 'number', prompt: '再過幾天是小明的生日？', answer: 6, unit: '天', visual: cal(6, [12, 18]) },
      {
        kind: 'choice',
        prompt: '小明生日那天是星期幾？',
        choices: shuffle(['星期四', '星期五', '星期六']),
        answer: WEEK[weekdayOf(6, 18)],
        visual: cal(6, [12, 18]),
      },
    ],
  },
  {
    id: 'st-weekend',
    intro: '星期六和星期日不用上學。',
    steps: [
      {
        kind: 'multi',
        prompt: `看月曆：${YEAR} 年 3 月，哪幾天是星期六？全部選出來。`,
        choices: ['6 日', '7 日', '13 日', '14 日', '20 日', '27 日'],
        answers: ['6 日', '13 日', '20 日', '27 日'],
        visual: cal(3),
      },
    ],
  },
  {
    id: 'st-yesterday',
    intro: '今天是 5 月 1 日。',
    steps: [
      {
        kind: 'choice',
        prompt: '昨天是幾月幾日？',
        choices: ['4 月 30 日', '4 月 31 日', '5 月 0 日'],
        answer: '4 月 30 日',
      },
    ],
  },
  {
    id: 'st-library',
    intro: '每個星期三下午去圖書館。',
    steps: [
      {
        kind: 'number',
        prompt: `看月曆：${YEAR} 年 6 月，一共要去圖書館幾次？`,
        answer: Array.from({ length: 30 }, (_, i) => i + 1).filter((d) => weekdayOf(6, d) === 3).length,
        unit: '次',
        visual: cal(6),
      },
    ],
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: ['月曆一排是一個星期，從星期日排到星期六', '找星期幾：往上看那一行的最上面', '再過幾天，就往後數幾格'],
  number: ['星期六的明天是星期日，又從頭開始', '12 月的下一個月是 1 月', '一個星期有 7 天，一年有 12 個月'],
  challenge: ['每個月的天數不一樣，看月曆最後一天就知道', '下星期的同一天，就是往後 7 天', '月底的明天，是下一個月的 1 日'],
}

const F = tagFamilies({
  weekday: weekdayItem,
  later: laterItem,
  countDays: countDaysItem,
  monthDays: monthDaysItem,
  yesterday: yesterdayItem,
  weekOrder: weekOrderItem,
  monthOrder: monthOrderItem,
  story: () => pickN(STORIES, 1)[0],
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.weekday, 2), ...unique(F.later, 2), F.countDays(), F.monthDays()])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.yesterday, 3), ...unique(F.weekOrder, 2), F.monthOrder()])
  } else {
    items = pickN(STORIES, 6).map((s) => ({ ...s, family: 'story' }))
  }
  return { items, learn: LEARN[mode] }
}

export const calendarPlay: MathPlayUnit = { round, families: F }
