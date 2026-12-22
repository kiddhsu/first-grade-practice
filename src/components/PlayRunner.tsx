import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { PlayItem, PlayRound } from '../content/math-play/types'
import { touchSession } from '../lib/progress'
import { speak } from '../lib/speech'
import { ExamStepView, ExamVisualView, examAnswerText } from './exam/ExamSteps'

type Phase = 'answer' | 'ok' | 'wrong'

type Props = {
  title: string
  backTo: string
  round: PlayRound
  /** 某一步答錯 */
  onWrong?: (item: PlayItem) => void
  /** 一題（所有小步驟）做完；allOk＝整題都對 */
  onItemDone?: (item: PlayItem, allOk: boolean) => void
  /** 一輪結束：回傳星星數 */
  onFinish: (correct: number, total: number) => number
  /** 結果畫面（已附上「這輪我學會了」，放在 children） */
  renderResult: (r: { stars: number; correct: number; total: number }, learn: ReactNode) => ReactNode
}

/** 國語／閩南語新版玩法共用：一題可有多個小步驟，題目會念給孩子聽 */
export function PlayRunner({ title, backTo, round, onWrong, onItemDone, onFinish, renderResult }: Props) {
  const [ii, setIi] = useState(0)
  const [si, setSi] = useState(0)
  const [phase, setPhase] = useState<Phase>('answer')
  const [result, setResult] = useState<{ stars: number; correct: number; total: number } | null>(null)
  const correct = useRef(0)
  const total = useRef(0)
  const itemWrong = useRef(false)
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const item = round.items[ii]
  const step = item?.steps[si]
  useEffect(() => {
    if (step?.speak) speak(step.speak, 0.75)
  }, [step])

  if (result) {
    return renderResult(
      result,
      <div className="play-learn">
        <strong>這輪我學會了</strong>
        <ul>
          {round.learn.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>,
    )
  }
  if (!item || !step) return <div className="panel empty">準備題目中…</div>

  const next = () => {
    if (si + 1 < item.steps.length) {
      setSi(si + 1)
      setPhase('answer')
      return
    }
    onItemDone?.(item, !itemWrong.current)
    itemWrong.current = false
    if (ii + 1 < round.items.length) {
      setIi(ii + 1)
      setSi(0)
      setPhase('answer')
      return
    }
    const stars = onFinish(correct.current, total.current)
    setResult({ stars, correct: correct.current, total: total.current })
  }

  const onAnswer = (ok: boolean) => {
    if (phase !== 'answer') return
    touchSession()
    total.current += 1
    if (ok) {
      correct.current += 1
      setPhase('ok')
      timerRef.current = window.setTimeout(next, 900)
    } else {
      itemWrong.current = true
      onWrong?.(item)
      setPhase('wrong')
    }
  }

  return (
    <>
      <div className="top-nav">
        <Link className="chip" to={backTo}>
          ← 回選單
        </Link>
      </div>
      <header className="brand brand--quiz">
        <h1>{title}</h1>
        <p>
          第 {ii + 1} / {round.items.length} 題
          {item.steps.length > 1 ? `　小題 ${si + 1} / ${item.steps.length}` : ''}
        </p>
      </header>
      <div className="panel game-stage play-stage" key={`${item.id}-${si}`}>
        {item.intro && <p className="play-intro">{item.intro}</p>}
        {step.context && <p className="play-intro">{step.context}</p>}
        <p className="prompt" style={{ whiteSpace: 'pre-line' }}>
          {step.prompt}
        </p>
        {step.speak && (
          <div className="actions">
            <button type="button" className="btn btn-sun" onClick={() => speak(step.speak!, 0.75)}>
              🔊 再聽一次
            </button>
          </div>
        )}
        {'visual' in step && step.visual && <ExamVisualView visual={step.visual} />}
        <ExamStepView
          step={step}
          done={phase !== 'answer'}
          result={phase === 'answer' ? null : phase}
          onAnswer={onAnswer}
        />
        {phase === 'ok' && <p className="feedback ok">答對了！</p>}
        {phase === 'wrong' && (
          <div className="actions continue-actions exam-wrong">
            <p className="exam-wrong__answer">
              正確答案：
              <span style={{ whiteSpace: 'pre-line' }}>{examAnswerText(step)}</span>
            </p>
            <button type="button" className="btn btn-primary" onClick={next}>
              看懂了，繼續
            </button>
          </div>
        )}
      </div>
    </>
  )
}
