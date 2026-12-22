/**
 * 閩南語新版玩法
 * meaning 看圖連連看：連連看＋看臺語點圖＋什麼意思
 * speak 生活怎麼說：情境題（遇到這種情況要說什麼）
 * challenge 主題小遊戲：分類箱、照順序排＋看圖說臺語
 * 瀏覽器沒有臺語語音，所以不出「聽臺語」題
 */
import type { TwLesson, TwVocab } from '../taiwanese-jenpin-g1/lessons'
import { twPlay, type TwThemeGame } from '../taiwanese-jenpin-g1/play'
import type { TwModeId } from '../../lib/twModes'
import { pickN, shuffle } from '../../lib/speech'
import type { PlayItem, PlayRound } from '../math-play/types'

const withPic = (l: TwLesson) => l.vocab.filter((v) => !v.noPic)
/** 臺語寫法和國語不一樣的詞，才適合考「什麼意思」 */
const differs = (l: TwLesson) => l.vocab.filter((v) => v.tw !== v.zh)
const tag = (l: TwLesson, v: TwVocab) => ({ lessonId: l.lessonId, tw: v.tw })

/* ───────── 看圖連連看 ───────── */

function matchItem(l: TwLesson, n = 4): PlayItem | null {
  const words = pickN(withPic(l), n)
  if (words.length < 3) return null
  const right = shuffle(words)
  return {
    id: `match-${words.map((w) => w.tw).join('')}`,
    steps: [
      {
        kind: 'match',
        prompt: '連連看：先點臺語語詞，再點對的圖。',
        left: words.map((w) => w.tw),
        right: right.map((w) => w.emoji),
        rightLabels: right.map((w) => `${w.emoji}${w.zh}`),
        pairs: words.map((w) => right.indexOf(w)),
      },
    ],
  }
}

function tapPicItem(l: TwLesson, v: TwVocab): PlayItem {
  const row = shuffle([v, ...pickN(withPic(l).filter((x) => x.tw !== v.tw), 3)])
  return {
    id: `tap-${v.tw}`,
    wrongTw: tag(l, v),
    steps: [
      {
        kind: 'tapOne',
        prompt: `臺語的「${v.tw}」（${v.roman}）是哪一個？點一下。`,
        items: row.map((x) => x.emoji),
        labels: row.map((x) => `${x.emoji}${x.zh}`),
        answer: row.indexOf(v),
      },
    ],
  }
}

function meaningItem(l: TwLesson, v: TwVocab): PlayItem {
  const others = pickN(l.vocab.filter((x) => x.tw !== v.tw), 3).map((x) => x.zh)
  return {
    id: `mean-${v.tw}`,
    wrongTw: tag(l, v),
    steps: [
      {
        kind: 'choice',
        prompt: `臺語的「${v.tw}」（${v.roman}）是什麼意思？`,
        choices: shuffle([v.zh, ...others]),
        answer: v.zh,
      },
    ],
  }
}

function meaningRound(l: TwLesson): PlayItem[] {
  const items: PlayItem[] = []
  const seen = new Set<string>()
  for (let i = 0; i < 2; i++) {
    const m = matchItem(l)
    if (m && !seen.has(m.id)) {
      seen.add(m.id)
      items.push(m)
    }
  }
  // 臺語和國語寫法不同的詞考「什麼意思」，其他用看圖
  const used = new Set<string>()
  for (const v of pickN(differs(l), 2)) {
    used.add(v.tw)
    items.push(meaningItem(l, v))
  }
  for (const v of shuffle(withPic(l))) {
    if (items.length >= 6) break
    if (used.has(v.tw)) continue
    used.add(v.tw)
    items.push(tapPicItem(l, v))
  }
  return shuffle(items)
}

/* ───────── 生活怎麼說 ───────── */

function speakRound(l: TwLesson): PlayItem[] {
  const play = twPlay[l.lessonId]
  const items: PlayItem[] = (play?.scenes ?? []).map((s, i) => {
    const v = l.vocab.find((x) => x.tw === s.answer)
    return {
      id: `scene-${l.lessonId}-${i}`,
      ...(v ? { wrongTw: tag(l, v) } : {}),
      steps: [{ kind: 'choice', prompt: s.ask, choices: shuffle(s.choices), answer: s.answer }],
    }
  })
  // 再加一題「國語怎麼說」（只挑寫法不同的詞）
  const v = pickN(differs(l), 1)[0]
  if (v) {
    items.push({
      id: `say-${v.tw}`,
      wrongTw: tag(l, v),
      steps: [
        {
          kind: 'choice',
          prompt: `國語的「${v.zh}」，臺語怎麼說？`,
          choices: shuffle([v.tw, ...pickN(l.vocab.filter((x) => x.tw !== v.tw), 3).map((x) => x.tw)]),
          answer: v.tw,
        },
      ],
    })
  }
  return shuffle(items)
}

/* ───────── 主題小遊戲 ───────── */

function gameItem(l: TwLesson, g: TwThemeGame, i: number): PlayItem {
  if (g.kind === 'order') {
    return {
      id: `order-${l.lessonId}-${i}`,
      steps: [{ kind: 'order', prompt: `${g.prompt}依序點一點。`, items: shuffle(g.words), answerOrder: g.words }],
    }
  }
  // 每個箱子至少 1 個，一共最多 6 個
  const picks = g.bins.flatMap((b, bin) => pickN(b.words, 1).map((w) => ({ w, bin })))
  const rest = shuffle(g.bins.flatMap((b, bin) => b.words.map((w) => ({ w, bin })))).filter(
    (x) => !picks.some((p) => p.w === x.w),
  )
  const chosen = shuffle([...picks, ...rest.slice(0, Math.max(0, 6 - picks.length))])
  return {
    id: `sort-${l.lessonId}-${i}`,
    steps: [
      {
        kind: 'sortBins',
        prompt: g.prompt,
        bins: g.bins.map((b) => b.label),
        items: chosen.map((x) => ({ token: x.w, name: x.w, bin: x.bin })),
      },
    ],
  }
}

function picToWordItem(l: TwLesson, v: TwVocab): PlayItem {
  return {
    id: `pic-${v.tw}`,
    wrongTw: tag(l, v),
    steps: [
      {
        kind: 'choice',
        prompt: '這張圖，臺語怎麼說？',
        visual: { type: 'groups', groups: [{ emoji: v.emoji, count: 1 }] },
        choices: shuffle([v.tw, ...pickN(l.vocab.filter((x) => x.tw !== v.tw), 3).map((x) => x.tw)]),
        answer: v.tw,
      },
    ],
  }
}

function challengeRound(l: TwLesson): PlayItem[] {
  const games = (twPlay[l.lessonId]?.games ?? []).map((g, i) => gameItem(l, g, i))
  const items = pickN(games, 3)
  for (const v of shuffle(withPic(l))) {
    if (items.length >= 6) break
    items.push(picToWordItem(l, v))
  }
  return items
}

/* ───────── 組一輪 ───────── */

const LEARN: Record<TwModeId, string[]> = {
  meaning: ['看臺語，想想它是什麼東西', '有些臺語和國語寫法一樣，念法不一樣', '念念看拼音，跟著大人說一遍'],
  speak: ['遇到不同的情況，要說不同的話', '說話有禮貌，大家都喜歡', '學會的臺語，回家說給家人聽'],
  challenge: ['把語詞分類，比較記得住', '照順序排，想想誰在前、誰在後', '看到東西，試著用臺語說出來'],
}

export function buildTwPlayRound(l: TwLesson, mode: TwModeId): PlayRound {
  const make = { meaning: meaningRound, speak: speakRound, challenge: challengeRound }[mode]
  return { items: make(l), learn: LEARN[mode] }
}
