import { buildMathPlayItem } from '../content/math-play'
import type { ExamDef, ExamQuestion, ExamStep } from '../content/exam/types'
import type { PlayItem } from '../content/math-play/types'
import { mathUnits } from '../content/math-hanlin-g1/units'
import { getTwLesson } from '../content/taiwanese-jenpin-g1/lessons'
import type { WrongEntry, WrongSubject } from '../types'
import { loadProgress, saveProgress, trimCleared, WRONG_BOOK_MAX } from './progress'

/**
 * 錯題本：答錯哪一題就記哪一題（存原題），重練時照原題出；
 * 做對就拿掉，做錯就留著。數學例外：出同一類的新題，免得孩子背答案。
 */

export function recordWrong(entry: Omit<WrongEntry, 'at'>) {
  const state = loadProgress()
  const rest = (state.wrongBook ?? []).filter((e) => e.id !== entry.id)
  state.wrongBook = [{ ...entry, at: Date.now() }, ...rest].slice(0, WRONG_BOOK_MAX)
  saveProgress(state)
}

export function clearWrongEntry(id: string) {
  const state = loadProgress()
  const book = state.wrongBook ?? []
  if (!book.some((e) => e.id === id)) return
  state.wrongBook = book.filter((e) => e.id !== id)
  state.wrongCleared = trimCleared({ ...(state.wrongCleared ?? {}), [id]: Date.now() })
  saveProgress(state)
}

export function getWrongBook(subject: WrongSubject): WrongEntry[] {
  migrateLegacyWrongs()
  return (loadProgress().wrongBook ?? []).filter((e) => e.subject === subject)
}

export function wrongCount(subject: WrongSubject) {
  return getWrongBook(subject).length
}

/** 筆順寫錯的字：重練時看著字、照筆順寫一次 */
export function strokeWrongEntry(char: string): Omit<WrongEntry, 'at'> {
  return {
    id: `stroke:${char}`,
    subject: 'chinese',
    from: '筆順田字格',
    item: {
      id: `stroke-${char}`,
      steps: [{ kind: 'write', prompt: `照筆順寫出「${char}」`, char }],
    },
  }
}

/**
 * 期末考一小題作答後：答錯記進錯題本（存這一小題＋題目情境），答對就拿掉。
 * 「另一種算式」要和前一小題比，單獨拿出來練沒有意義，不記。
 */
export function settleExamStep(exam: ExamDef, q: ExamQuestion, step: ExamStep, si: number, mock: boolean, ok: boolean) {
  if (step.kind === 'equation' && step.notSameAs != null) return
  const id = `exam:${exam.slug}:${q.no}:${si}:${mock ? 'mock' : 'practice'}`
  if (ok) {
    clearWrongEntry(id)
    return
  }
  recordWrong({
    id,
    subject: exam.subject === '數學' ? 'math' : 'chinese',
    from: `期末考第 ${q.no} 題・${q.title}`,
    item: {
      id: `exam-${exam.slug}-${q.no}-${si}`,
      ...(q.intro ? { intro: q.intro } : {}),
      ...(q.passage ? { passage: q.passage } : {}),
      steps: [step],
    },
  })
}

/** 重練時要出的題目：數學出同一類的新題，其他照原題 */
export function replayItem(entry: WrongEntry): PlayItem {
  if (entry.math) {
    const fresh = buildMathPlayItem(entry.math.kind, entry.math.family, entry.item.id)
    if (fresh) return fresh
  }
  return entry.item
}

/** 舊版的錯字本／數學錯題／閩南語錯題，搬進錯題本（搬過就清空舊的） */
function migrateLegacyWrongs() {
  const state = loadProgress()
  if (!state.wrongChars.length && !state.wrongMath.length && !state.wrongTw.length) return
  const moved: WrongEntry[] = []
  const at = Date.now()
  for (const char of state.wrongChars) moved.push({ ...strokeWrongEntry(char), at })
  for (const w of state.wrongMath) {
    const unit = mathUnits.find((u) => u.kind === w.kind)
    const from = unit?.title ?? '數學'
    if (w.play) {
      const item = buildMathPlayItem(w.kind, w.play.family)
      if (item) moved.push({ id: w.id, subject: 'math', from, item, math: { kind: w.kind, family: w.play.family }, at })
      continue
    }
    // 舊版四選一：有圖的題目搬過來看不到圖，就不搬了
    if (w.visual || w.choices.length < 2) continue
    moved.push({
      id: w.id,
      subject: 'math',
      from,
      item: { id: w.id, steps: [{ kind: 'choice', prompt: w.prompt, choices: w.choices, answer: w.answer }] },
      at,
    })
  }
  for (const w of state.wrongTw) {
    if (w.choices.length < 2) continue
    const lesson = getTwLesson(w.lessonId)
    moved.push({
      id: w.id,
      subject: 'tw',
      from: lesson?.title ?? '閩南語',
      item: {
        id: w.id,
        steps: [
          {
            kind: 'choice',
            prompt: w.picture ? `${w.picture}\n${w.prompt}` : w.prompt,
            choices: w.choices,
            answer: w.answer,
          },
        ],
      },
      at,
    })
  }
  // 舊版錯題可能是另一台還沒更新的裝置同步來的：已經練掉的不再搬進來
  const cleared = state.wrongCleared ?? {}
  const fresh = moved.filter((e) => cleared[e.id] == null)
  const ids = new Set(fresh.map((e) => e.id))
  state.wrongBook = [...fresh, ...(state.wrongBook ?? []).filter((e) => !ids.has(e.id))].slice(0, WRONG_BOOK_MAX)
  state.wrongChars = []
  state.wrongMath = []
  state.wrongTw = []
  saveProgress(state)
}
