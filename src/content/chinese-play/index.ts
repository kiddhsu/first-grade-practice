/**
 * 國語新版玩法：字詞小偵探、部首分類、標點小偵探、句型拼拼
 * （筆順田字格另外在 StrokeGame，寫完多一步組詞）
 */
import { lessons } from '../grade1-vol1'
import { charSpeech } from '../../lib/charSpeech'
import { pickN, shuffle } from '../../lib/speech'
import type { CharEntry, GameMode, Lesson } from '../../types'
import type { PlayItem, PlayRound } from '../math-play/types'

export type ChinesePlayMode = Exclude<GameMode, 'stroke'>

const charsOf = (l: Lesson) => [...l.writingChars, ...l.readingChars]

/** 同一個字只留一筆（有些字在不同課重複出現） */
function uniqChars(list: CharEntry[]) {
  const seen = new Map<string, CharEntry>()
  for (const c of list) if (!seen.has(c.char)) seen.set(c.char, c)
  return [...seen.values()]
}

/** 全部課次出現過的詞語：用來排除「填進去也成詞」的干擾選項 */
const KNOWN_WORDS = new Set(lessons.flatMap((l) => charsOf(l).flatMap((c) => c.words)))

/** 從第 1 課累積到這一課的字（部首分類需要夠多同部首的字） */
function poolUpTo(lessonId: number) {
  return uniqChars(lessons.filter((l) => l.lessonId <= lessonId).flatMap(charsOf))
}

/* ───────── 字詞小偵探 ───────── */

function listenItem(target: CharEntry, pool: CharEntry[]): PlayItem {
  const others = pickN(
    pool.filter((c) => c.char !== target.char && c.zhuyin !== target.zhuyin),
    3,
  ).map((c) => c.char)
  return {
    id: `listen-${target.char}`,
    wrongChar: target.char,
    steps: [
      {
        kind: 'choice',
        prompt: `聽聽看，是哪一個字？\n注音：${target.zhuyin}`,
        speak: charSpeech(target.char, target.zhuyin),
        choices: shuffle([target.char, ...others]),
        answer: target.char,
      },
    ],
  }
}

function fillItem(target: CharEntry, pool: CharEntry[]): PlayItem | null {
  const word = target.words.find((w) => [...w].filter((x) => x === target.char).length === 1)
  if (!word) return null
  // 換進去也是認識的詞，就不能當干擾選項
  const others = pickN(
    pool.filter((c) => c.char !== target.char && !KNOWN_WORDS.has(word.replace(target.char, c.char))),
    3,
  ).map((c) => c.char)
  if (others.length < 3) return null
  return {
    id: `fill-${target.char}-${word}`,
    wrongChar: target.char,
    steps: [
      {
        kind: 'choice',
        prompt: `聽聽看，「${word.replace(target.char, '（　）')}」要填哪個字？`,
        speak: word,
        choices: shuffle([target.char, ...others]),
        answer: target.char,
      },
    ],
  }
}

function wordItem(target: CharEntry, pool: CharEntry[]): PlayItem | null {
  const answer = pickN(target.words, 1)[0]
  const others = pickN(
    [...new Set(pool.filter((c) => c.char !== target.char).flatMap((c) => c.words))].filter(
      (w) => !w.includes(target.char),
    ),
    3,
  )
  if (!answer || others.length < 3) return null
  return {
    id: `word-${target.char}-${answer}`,
    wrongChar: target.char,
    steps: [
      {
        kind: 'choice',
        prompt: `「${target.char}」可以組成哪一個詞語？`,
        speak: charSpeech(target.char, target.zhuyin, [answer, ...others]),
        choices: shuffle([answer, ...others]),
        answer,
      },
    ],
  }
}

function recognizeRound(lesson: Lesson): PlayItem[] {
  const pool = uniqChars(charsOf(lesson))
  const picks = shuffle(pool)
  const items: PlayItem[] = []
  const used = new Set<string>()
  const take = (make: (c: CharEntry) => PlayItem | null, from: CharEntry[], n: number) => {
    let got = 0
    for (const c of from) {
      if (got >= n) break
      if (used.has(c.char)) continue
      const it = make(c)
      if (!it) continue
      used.add(c.char)
      items.push(it)
      got += 1
    }
  }
  take((c) => listenItem(c, pool), picks, 2)
  take((c) => fillItem(c, pool), shuffle(lesson.writingChars), 2)
  take((c) => wordItem(c, pool), shuffle(lesson.writingChars), 2)
  return shuffle(items)
}

/* ───────── 部首分類 ───────── */

/** 部首在字裡常見的樣子 */
const RADICAL_FORM: Record<string, string> = {
  手: '扌',
  水: '氵',
  人: '亻',
  辵: '辶',
  阜: '阝',
  邑: '阝',
  艸: '艹',
  糸: '糹',
  心: '忄',
  玉: '王',
  衣: '衤',
  足: '⻊',
}

export function radicalLabel(r: string) {
  return RADICAL_FORM[r] ? `${r}部（${RADICAL_FORM[r]}）` : `${r}部`
}

function groupByRadical(pool: CharEntry[]) {
  const m = new Map<string, CharEntry[]>()
  for (const c of pool) m.set(c.radical, [...(m.get(c.radical) ?? []), c])
  return m
}

function sortItem(lesson: Lesson, pool: CharEntry[]): PlayItem | null {
  const groups = groupByRadical(pool)
  const here = new Set(charsOf(lesson).map((c) => c.radical))
  // 優先選這一課出現的部首，而且要有 2 個以上的字
  const rich = shuffle([...groups.entries()].filter(([r, cs]) => cs.length >= 2 && here.has(r)))
  const backup = shuffle([...groups.entries()].filter(([r, cs]) => cs.length >= 2 && !here.has(r)))
  const chosen = [...rich, ...backup].slice(0, 3)
  if (chosen.length < 2) return null
  const items = shuffle(
    chosen.flatMap(([, cs], bin) => pickN(cs, 2).map((c) => ({ token: c.char, name: c.char, bin }))),
  )
  return {
    id: `sort-${chosen.map(([r]) => r).join('')}`,
    steps: [
      {
        kind: 'sortBins',
        prompt: '這些字是哪一個部首？一個一個放進對的箱子。',
        bins: chosen.map(([r]) => radicalLabel(r)),
        items,
      },
    ],
  }
}

function friendItem(seed: CharEntry, pool: CharEntry[]): PlayItem | null {
  const same = pool.filter((c) => c.radical === seed.radical && c.char !== seed.char)
  const others = pickN(
    pool.filter((c) => c.radical !== seed.radical),
    3,
  )
  if (!same.length || others.length < 3) return null
  const answer = pickN(same, 1)[0]
  return {
    id: `friend-${seed.char}-${answer.char}`,
    wrongChar: seed.char,
    steps: [
      {
        kind: 'choice',
        prompt: `「${seed.char}」是${radicalLabel(seed.radical)}。\n哪一個字也是${radicalLabel(seed.radical)}？`,
        choices: shuffle([answer.char, ...others.map((c) => c.char)]),
        answer: answer.char,
      },
    ],
  }
}

function whichRadicalItem(target: CharEntry, pool: CharEntry[]): PlayItem | null {
  const others = pickN(
    [...new Set(pool.map((c) => c.radical))].filter((r) => r !== target.radical),
    2,
  )
  if (others.length < 2) return null
  const answer = radicalLabel(target.radical)
  return {
    id: `which-${target.char}`,
    wrongChar: target.char,
    steps: [
      {
        kind: 'choice',
        prompt: `「${target.char}」的部首是什麼？`,
        speak: charSpeech(target.char, target.zhuyin),
        choices: shuffle([answer, ...others.map(radicalLabel)]),
        answer,
      },
    ],
  }
}

function radicalRound(lesson: Lesson): PlayItem[] {
  const pool = poolUpTo(lesson.lessonId)
  const items: PlayItem[] = []
  const sort = sortItem(lesson, pool)
  if (sort) items.push(sort)
  const seeds = shuffle(uniqChars(charsOf(lesson)))
  for (const s of seeds) {
    if (items.length >= 4) break
    const it = friendItem(s, pool)
    if (it) items.push(it)
  }
  for (const s of shuffle(lesson.writingChars)) {
    if (items.length >= 6) break
    const it = whichRadicalItem(s, pool)
    if (it && !items.some((x) => x.id === it.id)) items.push(it)
  }
  return items
}

/* ───────── 標點小偵探 ───────── */

const MARKS = ['，', '。', '？']

function placeItem(p: Lesson['punctuationItems'][number], review = false): PlayItem {
  const text = p.before + p.after
  return {
    id: `place-${p.id}`,
    steps: [
      {
        kind: 'punctPlace',
        prompt: review ? '複習前面的課：先選標點，再放到對的位置。' : '先選標點，再放到對的位置。',
        speak: text,
        text,
        at: [...p.before].length,
        mark: p.answer,
        marks: MARKS,
      },
    ],
  }
}

function toneItem(p: Lesson['punctuationItems'][number]): PlayItem {
  const ask = p.answer === '？'
  return {
    id: `tone-${p.id}`,
    steps: [
      {
        kind: 'choice',
        prompt: `「${p.before}」\n這句話是在問問題，還是在說一件事？`,
        speak: p.before,
        choices: ['在問問題，用？', '在說一件事，用。'],
        answer: ask ? '在問問題，用？' : '在說一件事，用。',
      },
    ],
  }
}

/** 從課文句型拆出「拿掉一個標點」的題目（例如「左拍拍，右也拍。」拿掉逗號） */
function patternPlaceItems(lesson: Lesson): PlayItem[] {
  const out: PlayItem[] = []
  for (const sp of lesson.sentencePatterns) {
    const full = [...sp.answer.join('')]
    full.forEach((ch, i) => {
      if (!MARKS.includes(ch)) return
      const text = [...full.slice(0, i), ...full.slice(i + 1)].join('')
      out.push({
        id: `pattern-${sp.id}-${i}`,
        steps: [
          {
            kind: 'punctPlace',
            prompt: '先選標點，再放到對的位置。',
            speak: text.replace(/[，。？]/g, ''),
            text,
            at: i,
            mark: ch,
            marks: MARKS,
          },
        ],
      })
    })
  }
  return out
}

const bare = (t: string) => t.replace(/[，。？]/g, '')

function punctRound(lesson: Lesson): PlayItem[] {
  // 同一個句子一輪只出現一次，免得前一題透露後一題的答案
  const used = new Set<string>()
  const items: PlayItem[] = []
  const add = (it: PlayItem, key: string) => {
    if (items.length >= 6 || used.has(key)) return
    used.add(key)
    items.push(it)
  }
  for (const p of shuffle(lesson.punctuationItems)) add(placeItem(p), bare(p.before + p.after))
  // 課文句型裡的標點，挑 1 題
  for (const it of shuffle(patternPlaceItems(lesson)).slice(0, 1)) {
    const st = it.steps[0]
    if (st.kind === 'punctPlace') add(it, bare(st.text))
  }
  // 複習前面的課，挑 1 題
  const earlier = lessons.filter((l) => l.lessonId < lesson.lessonId).flatMap((l) => l.punctuationItems)
  for (const p of pickN(earlier, 1)) add(placeItem(p, true), bare(p.before + p.after))
  // 分辨問句：用還沒出現過的句子
  for (const p of shuffle([...lesson.punctuationItems, ...earlier])) {
    if (!p.after && p.answer !== '，') add(toneItem(p), bare(p.before))
  }
  return shuffle(items)
}

/* ───────── 句型拼拼 ───────── */

function sentenceRound(lesson: Lesson): PlayItem[] {
  const build: PlayItem[] = lesson.sentencePatterns.map((s) => ({
    id: `build-${s.id}`,
    steps: [
      {
        kind: 'order',
        // 不顯示句型提示：提示幾乎就是答案的順序
        prompt: s.prompt,
        items: shuffle(s.tokens),
        answerOrder: s.answer,
        preview: true,
      },
    ],
  }))
  const remix: PlayItem[] = lesson.sentencePatterns
    .filter((s) => s.remix)
    .map((s) => ({
      id: `remix-${s.id}`,
      steps: [
        {
          kind: 'choice',
          context: `例句：${s.answer.join('')}`,
          prompt: s.remix!.ask.startsWith('照樣') ? s.remix!.ask : `照樣造句：${s.remix!.ask}`,
          choices: shuffle(s.remix!.choices),
          answer: s.remix!.answer,
        },
      ],
    }))
  // 先拼課文句子，再照樣造句
  return [...build, ...remix]
}

/* ───────── 組一輪 ───────── */

const LEARN: Record<ChinesePlayMode, string[]> = {
  recognize: ['聽讀音、看注音，找出對的字', '一個字可以組成好多詞語', '填空時，把整個詞語念一遍，看看通不通'],
  radical: [
    '同一個部首的字，意思常常有關係，像「拍」「拉」「找」都和手有關',
    '扌是手、亻是人、氵是水',
    '部首常常在字的左邊或上面',
  ],
  punct: ['話還沒說完，用逗號「，」', '一件事說完了，用句號「。」', '問別人問題，用問號「？」'],
  sentence: ['句子要照順序排，念起來才通順', '照樣造句：句型不變，只換其中的詞', '標點也是句子的一部分'],
}

export function buildChineseRound(lesson: Lesson, mode: ChinesePlayMode): PlayRound {
  const make = {
    recognize: recognizeRound,
    radical: radicalRound,
    punct: punctRound,
    sentence: sentenceRound,
  }[mode]
  return { items: make(lesson), learn: LEARN[mode] }
}
