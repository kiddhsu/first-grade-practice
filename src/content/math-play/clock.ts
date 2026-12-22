/**
 * 數學新版玩法：一上「時間」（整點、半點）
 * 動手做：自己撥短針和長針／看鐘：說出現在幾點／生活小題：排作息、過了幾小時
 */
import type { MathModeId } from '../../lib/mathModes'
import { pickN, shuffle } from '../../lib/speech'
import type { ExamStep } from '../exam-g1-math-final/questions'
import { rand, tagFamilies, unique } from './shared'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

const nextHour = (h: number) => (h % 12) + 1
const timeText = (h: number, m: number) => `${h} 點${m === 30 ? '半' : ''}`

/* ───────── 動手做 ───────── */

function setItem(half: boolean): PlayItem {
  // 鐘面一開始在 12 點，所以整點不出 12 點（不用撥就答對）
  const h = half ? rand(1, 12) : rand(1, 11)
  const m = half ? 30 : 0
  return {
    id: `set-${h}-${m}`,
    steps: [
      {
        kind: 'setClock',
        prompt: `撥出 ${timeText(h, m)}：先選要撥哪根針，再點數字。`,
        hour: h,
        minute: m,
      },
    ],
  }
}

function longHandItem(): PlayItem {
  const h = rand(1, 12)
  const m = Math.random() < 0.5 ? 30 : 0
  return {
    id: `long-${h}-${m}`,
    steps: [
      {
        kind: 'clockTap',
        prompt: `短針已經撥好了。\n要變成 ${timeText(h, m)}，長針要指著哪個數字？點一下。`,
        hour: h,
        minute: m,
        answer: m === 30 ? 6 : 12,
      },
    ],
  }
}

/* ───────── 看鐘 ───────── */

function readHourItem(): PlayItem {
  const h = rand(1, 12)
  return {
    id: `rh-${h}`,
    steps: [
      {
        kind: 'number',
        prompt: '長針指著 12，短針指著幾，就是幾點。\n現在是幾點？',
        answer: h,
        unit: '點',
        visual: { type: 'clock', hour: h, minute: 0 },
      },
    ],
  }
}

function readHalfItem(): PlayItem {
  const h = rand(1, 12)
  const answer = timeText(h, 30)
  return {
    id: `rhalf-${h}`,
    steps: [
      {
        kind: 'choice',
        prompt: '長針指著 6，是幾點半。\n短針剛走過哪個數字？現在是幾點半？',
        choices: shuffle([answer, timeText(nextHour(h), 30), timeText(h, 0), timeText(nextHour(h), 0)]),
        answer,
        visual: { type: 'clock', hour: h, minute: 30 },
      },
    ],
  }
}

/* ───────── 生活小題（固定題庫） ───────── */

type Routine = { title: string; acts: [string, number, number][] }

const ROUTINES: Routine[] = [
  {
    title: '上學日的早上',
    acts: [
      ['起床', 6, 30],
      ['吃早餐', 7, 0],
      ['出門上學', 7, 30],
      ['升旗', 8, 0],
    ],
  },
  {
    title: '放學後',
    acts: [
      ['放學回家', 4, 0],
      ['寫功課', 4, 30],
      ['洗澡', 6, 0],
      ['吃晚餐', 6, 30],
    ],
  },
  {
    title: '假日上午',
    acts: [
      ['起床', 8, 0],
      ['去公園', 9, 30],
      ['回到家', 11, 0],
      ['吃午餐', 12, 0],
    ],
  },
]

function routineItem(r: Routine): PlayItem {
  const shown = shuffle(r.acts)
  return {
    id: `routine-${r.title}`,
    intro: `${r.title}，小安做了這些事。看鐘面上的時間。`,
    steps: [
      {
        kind: 'order',
        prompt: '照時間先後，依序點一點：先做的先點。',
        items: shown.map(([a]) => a),
        answerOrder: r.acts.map(([a]) => a),
        visual: {
          type: 'clocks',
          items: shown.map(([a, h, m]) => ({ hour: h, minute: m, caption: a })),
        },
      },
    ],
  }
}

const STORIES: { id: string; intro: string; step: ExamStep }[] = [
  {
    id: 'st-1h',
    intro: '現在是 3 點。',
    step: { kind: 'number', prompt: '再過 1 小時，是幾點？', answer: 4, unit: '點' },
  },
  {
    id: 'st-sleep',
    intro: '現在是 7 點，弟弟 8 點要上床睡覺。',
    step: { kind: 'number', prompt: '還要再過幾小時，弟弟要睡覺？', answer: 1, unit: '小時' },
  },
  {
    id: 'st-movie',
    intro: '電影 2 點開始，4 點結束。',
    step: { kind: 'number', prompt: '電影演了幾小時？', answer: 2, unit: '小時' },
  },
  {
    id: 'st-park',
    intro: '早上 9 點出門去公園，玩了 2 小時才回家。',
    step: { kind: 'number', prompt: '回到家是幾點？', answer: 11, unit: '點' },
  },
  {
    id: 'st-half',
    intro: '現在是 10 點半。',
    step: { kind: 'number', prompt: '再過 1 小時，是幾點半？', answer: 11, unit: '點半' },
  },
  {
    id: 'st-dad',
    intro: '爸爸 5 點半回家，媽媽比爸爸早 1 小時回家。',
    step: { kind: 'number', prompt: '媽媽幾點半回家？', answer: 4, unit: '點半' },
  },
  {
    id: 'st-six',
    intro: '鐘面上，長針指著 6。',
    step: { kind: 'choice', prompt: '這時候是幾點整，還是幾點半？', choices: ['幾點整', '幾點半'], answer: '幾點半' },
  },
  {
    id: 'st-seven',
    intro: '鐘面上，短針指著 7，長針指著 12。',
    step: { kind: 'choice', prompt: '現在是幾點？', choices: ['7 點', '12 點', '7 點半', '6 點半'], answer: '7 點' },
  },
]

/* ───────── 組一輪 ───────── */

const LEARN: Record<MathModeId, string[]> = {
  visual: [
    '長針指著 12，就是幾點整',
    '長針指著 6，就是幾點半',
    '幾點半的時候，短針會走到兩個數字中間',
  ],
  number: [
    '先看長針：指著 12 是整點，指著 6 是半點',
    '整點時，短針指著幾就是幾點',
    '幾點半時，短針剛走過的那個數字就是幾點',
  ],
  challenge: [
    '照時間先後排，就知道一天先做什麼',
    '過了 1 小時，短針往前走一格',
    '長針走一整圈，就是 1 小時',
  ],
}

const storyOf = (s: (typeof STORIES)[number]): PlayItem => ({ id: s.id, intro: s.intro, steps: [s.step] })

const F = tagFamilies({
  setHour: () => setItem(false),
  setHalf: () => setItem(true),
  long: longHandItem,
  readHour: readHourItem,
  readHalf: readHalfItem,
  routine: () => routineItem(pickN(ROUTINES, 1)[0]),
  story: () => storyOf(pickN(STORIES, 1)[0]),
})

function round(mode: MathModeId): PlayRound {
  let items: PlayItem[]
  if (mode === 'visual') {
    items = shuffle([...unique(F.setHour, 2), ...unique(F.setHalf, 2), ...unique(F.long, 2)])
  } else if (mode === 'number') {
    items = shuffle([...unique(F.readHour, 3), ...unique(F.readHalf, 3)])
  } else {
    items = [
      ...pickN(ROUTINES, 2).map((r) => ({ ...routineItem(r), family: 'routine' })),
      ...pickN(STORIES, 4).map((s) => ({ ...storyOf(s), family: 'story' })),
    ]
  }
  return { items, learn: LEARN[mode] }
}

export const clockPlay: MathPlayUnit = { round, families: F }
