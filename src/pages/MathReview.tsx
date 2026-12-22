import { useFx } from '../lib/soundContext'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChoiceGrid } from '../components/ChoiceGrid'
import { ContinueButton } from '../components/ContinueButton'
import {
  ExamStepView,
  ExamVisualView,
  examAnswerText,
} from '../components/exam/ExamSteps'
import { mathUnits } from '../content/math-hanlin-g1/units'
import { buildMathPlayItem, buildMathPlayRound, hasMathPlay } from '../content/math-play'
import type { PlayItem } from '../content/math-play/types'
import { MATH_MODE_ORDER, type MathModeId } from '../lib/mathModes'
import { buildMathRound, type MathQuestion } from '../lib/mathQuestions'
import {
  clearMathWrong,
  getMathUnitProgress,
  markMathWrong,
} from '../lib/mathProgress'
import { loadProgress, touchSession } from '../lib/progress'
import { pickN } from '../lib/speech'
import type { MathWrongItem } from '../types'

function MathVisual({
  visual,
}: {
  visual: NonNullable<MathQuestion['visual']>
}) {
  if (visual.type === 'dots') {
    return (
      <div className="math-dots" aria-hidden>
        {Array.from({ length: visual.count }, (_, i) => (
          <span key={i}>{visual.emoji}</span>
        ))}
      </div>
    )
  }
  if (visual.type === 'bars') {
    return (
      <div className="math-bars" aria-hidden>
        <div className="math-bar-col">
          <span className="muted">左邊</span>
          <div className="math-bar" style={{ width: `${visual.a * 10}%` }} />
        </div>
        <div className="math-bar-col">
          <span className="muted">右邊</span>
          <div className="math-bar math-bar--b" style={{ width: `${visual.b * 10}%` }} />
        </div>
      </div>
    )
  }
  if (visual.type === 'shape') {
    return <div className={`math-shape math-shape--${visual.name}`} aria-hidden />
  }
  if (visual.type === 'clock') {
    const minuteDeg = visual.half ? 180 : 0
    const hourDeg = (visual.hour % 12) * 30 + (visual.half ? 15 : 0)
    return (
      <div className="math-clock" aria-hidden>
        <div className="math-clock__face">
          <span
            className="math-clock__hand math-clock__hand--hour"
            style={{ transform: `rotate(${hourDeg}deg)` }}
          />
          <span
            className="math-clock__hand math-clock__hand--minute"
            style={{ transform: `rotate(${minuteDeg}deg)` }}
          />
          <span className="math-clock__center" />
        </div>
      </div>
    )
  }
  if (visual.type === 'coins') {
    return (
      <div className="math-coins" aria-hidden>
        {Array.from({ length: visual.tens }, (_, i) => (
          <span key={`t${i}`} className="coin coin--10">
            10
          </span>
        ))}
        {Array.from({ length: visual.fives }, (_, i) => (
          <span key={`f${i}`} className="coin coin--5">
            5
          </span>
        ))}
        {Array.from({ length: visual.ones }, (_, i) => (
          <span key={`o${i}`} className="coin coin--1">
            1
          </span>
        ))}
      </div>
    )
  }
  return null
}

function toQuestion(item: MathWrongItem): MathQuestion {
  return {
    id: item.id,
    prompt: item.prompt,
    answer: item.answer,
    choices: item.choices,
    visual: item.visual,
  }
}

/** 一題複習：舊版四選一，或新版玩法（同一類題型換一題新的） */
type Entry =
  | { type: 'legacy'; key: string; kind: string; mode: string; q: MathQuestion }
  | {
      type: 'play'
      key: string
      kind: string
      mode: string
      item: PlayItem
      /** 錯題本裡的 id；沒有代表是「沒錯題時隨機抽的」 */
      wrongId: string | null
    }

function fromWrong(w: MathWrongItem): Entry | null {
  if (w.play) {
    const item = buildMathPlayItem(w.kind, w.play.family, w.play.itemId)
    return item
      ? { type: 'play', key: w.id, kind: w.kind, mode: w.mode, item, wrongId: w.id }
      : null
  }
  return { type: 'legacy', key: w.id, kind: w.kind, mode: w.mode, q: toQuestion(w) }
}

function buildReviewPool(): Entry[] {
  const wrong = loadProgress().wrongMath
  if (wrong.length) {
    const entries = pickN(wrong, wrong.length)
      .map(fromWrong)
      .filter((e): e is Entry => e !== null)
    if (entries.length) return entries.slice(0, 5)
  }

  // 沒有錯題：優先抽星星較少／還沒玩過的單元
  const weakUnits = mathUnits
    .map((u) => ({ unit: u, progress: getMathUnitProgress(u.unitId) }))
    .filter((x) => x.progress.earned < 3 || x.progress.modesDone < x.progress.modeTotal)

  const poolUnits = weakUnits.length
    ? weakUnits.map((x) => x.unit)
    : mathUnits

  const generated: Entry[] = []
  for (const unit of pickN(poolUnits, 5)) {
    const mode = MATH_MODE_ORDER[Math.floor(Math.random() * MATH_MODE_ORDER.length)] as MathModeId
    if (hasMathPlay(unit.kind)) {
      const item = buildMathPlayRound(unit.kind, mode)?.items[0]
      if (item) {
        generated.push({ type: 'play', key: item.id, kind: unit.kind, mode, item, wrongId: null })
      }
      continue
    }
    const [q] = buildMathRound(unit.kind, mode, 1)
    if (q) generated.push({ type: 'legacy', key: q.id, kind: unit.kind, mode, q })
  }
  return generated
}

/** 答完一題：答對就從錯題本移除，答錯就（再）記進去 */
function settle(entry: Entry, ok: boolean) {
  if (entry.type === 'legacy') {
    const { q } = entry
    if (ok) clearMathWrong(q.id)
    else
      markMathWrong({
        id: q.id,
        kind: entry.kind,
        mode: entry.mode,
        prompt: q.prompt,
        answer: q.answer,
        choices: q.choices,
        ...(q.visual ? { visual: q.visual } : {}),
      })
    return
  }
  const { item } = entry
  if (ok) {
    if (entry.wrongId) clearMathWrong(entry.wrongId)
    return
  }
  if (!item.family) return
  const first = item.steps[0]
  markMathWrong({
    id: `play:${entry.kind}:${item.family}`,
    kind: entry.kind,
    mode: entry.mode,
    prompt: item.intro ?? first.prompt.split('\n')[0],
    answer: examAnswerText(first),
    choices: [],
    play: { family: item.family, itemId: item.id },
  })
}

function LegacyCard({
  q,
  isLast,
  onDone,
}: {
  q: MathQuestion
  isLast: boolean
  onDone: (ok: boolean) => void
}) {
  const fx = useFx()
  const [locked, setLocked] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [needContinue, setNeedContinue] = useState(false)
  const timer = useRef<number | null>(null)
  useEffect(
    () => () => {
      if (timer.current != null) window.clearTimeout(timer.current)
    },
    [],
  )
  return (
    <div className="panel game-stage">
      <p className="prompt" style={{ whiteSpace: 'pre-line' }}>
        {q.prompt}
      </p>
      {q.visual && <MathVisual visual={q.visual} />}
      <ChoiceGrid
        choices={q.choices}
        roundKey={q.id}
        locked={locked}
        isCorrect={(c) => c === q.answer}
        onPick={(_c, ok) => {
          touchSession()
          fx.play(ok ? 'ok' : 'wrong')
          setLocked(true)
          if (ok) {
            setFeedback('算對了！給你拍拍手')
            timer.current = window.setTimeout(() => onDone(true), 900)
          } else {
            setFeedback(`答錯了，正解是「${q.answer}」`)
            setNeedContinue(true)
          }
        }}
      />
      <div className={`feedback ${feedback.startsWith('算對') ? 'ok' : feedback ? 'bad' : ''}`}>
        {feedback}
      </div>
      <ContinueButton show={needContinue} isLast={isLast} onContinue={() => onDone(false)} />
    </div>
  )
}

function PlayCard({
  item,
  again,
  isLast,
  onDone,
}: {
  item: PlayItem
  /** 上次這類題目答錯了 */
  again: boolean
  isLast: boolean
  onDone: (ok: boolean) => void
}) {
  const fx = useFx()
  const [si, setSi] = useState(0)
  const [phase, setPhase] = useState<'answer' | 'ok' | 'wrong'>('answer')
  const anyWrong = useRef(false)
  const timer = useRef<number | null>(null)
  useEffect(
    () => () => {
      if (timer.current != null) window.clearTimeout(timer.current)
    },
    [],
  )
  const step = item.steps[si]
  const lastStep = si + 1 >= item.steps.length

  const next = () => {
    if (lastStep) {
      onDone(!anyWrong.current)
      return
    }
    setSi(si + 1)
    setPhase('answer')
  }

  return (
    <div className="panel game-stage play-stage" key={si}>
      {again && <p className="play-again">上次這類題目錯了，換一題新的再試試！</p>}
      {item.steps.length > 1 && (
        <p className="muted">
          小題 {si + 1} / {item.steps.length}
        </p>
      )}
      {item.intro && <p className="play-intro">{item.intro}</p>}
      {step.context && <p className="play-intro">{step.context}</p>}
      <p className="prompt" style={{ whiteSpace: 'pre-line' }}>
        {step.prompt}
      </p>
      {'visual' in step && step.visual && <ExamVisualView visual={step.visual} />}
      <ExamStepView
        step={step}
        done={phase !== 'answer'}
        result={phase === 'answer' ? null : phase}
        onAnswer={(ok) => {
          if (phase !== 'answer') return
          touchSession()
          fx.play(ok ? 'ok' : 'wrong')
          if (ok) {
            setPhase('ok')
            timer.current = window.setTimeout(next, 900)
          } else {
            anyWrong.current = true
            setPhase('wrong')
          }
        }}
      />
      {phase === 'ok' && <p className="feedback ok">答對了！</p>}
      {phase === 'wrong' && (
        <div className="actions continue-actions exam-wrong">
          <p className="exam-wrong__answer">
            正確答案：
            <span style={{ whiteSpace: 'pre-line' }}>{examAnswerText(step)}</span>
          </p>
          <button type="button" className="btn btn-primary" onClick={next}>
            {lastStep && isLast ? '看懂了，看成績' : '看懂了，繼續'}
          </button>
        </div>
      )}
    </div>
  )
}

export function MathReview() {
  const pool = useMemo(() => buildReviewPool(), [])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(pool.length === 0)

  const current = pool[index]

  if (done || !current) {
    return (
      <div className="panel empty">
        <p className="prompt">複習收工！數字們跟你擊掌了</p>
        {pool.length > 0 && (
          <p className="muted">
            答對 {score} / {pool.length} 題
          </p>
        )}
        <Link className="btn btn-primary" to="/">
          回首頁
        </Link>
      </div>
    )
  }

  const isLast = index + 1 >= pool.length
  const finish = (ok: boolean) => {
    settle(current, ok)
    if (ok) setScore((s) => s + 1)
    if (isLast) setDone(true)
    else setIndex(index + 1)
  }

  return (
    <>
      <div className="top-nav">
        <Link className="chip" to="/">
          ← 回首頁
        </Link>
      </div>
      <header className="brand brand--quiz">
        <h1>今天再練一輪</h1>
        <p>
          {index + 1} / {pool.length}
        </p>
      </header>
      {current.type === 'legacy' ? (
        <LegacyCard key={`${index}-${current.key}`} q={current.q} isLast={isLast} onDone={finish} />
      ) : (
        <PlayCard
          key={`${index}-${current.key}`}
          item={current.item}
          again={current.wrongId !== null}
          isLast={isLast}
          onDone={finish}
        />
      )}
    </>
  )
}
