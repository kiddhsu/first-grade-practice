import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { GameResult } from '../components/GameResult'
import { OkFeedback, StageMotion, WrongFeedback } from '../components/PlayFeedback'
import { SoundToggle } from '../components/SoundProvider'
import { useFx } from '../lib/soundContext'
import {
  ExamStepView,
  ExamVisualView,
  examAnswerText,
} from '../components/exam/ExamSteps'
import { buildMathPlayRound } from '../content/math-play'
import type { PlayRound } from '../content/math-play/types'
import { getMathUnit } from '../content/math-hanlin-g1/units'
import { getMathMode } from '../lib/mathModes'
import {
  addMathStars,
  getMathModeStars,
  getMathUnitProgress,
  starsFromCorrect,
} from '../lib/mathProgress'
import { getNextMathMode } from '../lib/modeNav'
import { touchSession, PASS_STARS } from '../lib/progress'
import { recordWrong } from '../lib/wrongBook'
import { getNextMathUnitPath, isMathUnitUnlocked, isStageCleared } from '../lib/unlock'

type Phase = 'answer' | 'ok' | 'wrong'

/** 數學新版玩法：情境＋動手操作＋列算式（沿用期末考專區的操作元件，外觀走一般練習風格） */
export function MathPlayGame() {
  const { unitId = '', modeId = 'visual' } = useParams()
  const id = Number(unitId)
  const unit = getMathUnit(id)
  const mode = unit ? getMathMode(unit.kind, modeId) : undefined
  const navigate = useNavigate()

  const [round, setRound] = useState<PlayRound | null>(null)
  const [ii, setIi] = useState(0)
  const [si, setSi] = useState(0)
  const [phase, setPhase] = useState<Phase>('answer')
  const [doneStars, setDoneStars] = useState<number | null>(null)
  /** 按「再玩一輪」就加一，重新出題 */
  const [nonce, setNonce] = useState(0)
  const correct = useRef(0)
  const total = useRef(0)
  const timerRef = useRef<number | null>(null)
  const fx = useFx()

  // 換單元／玩法時重新出一輪
  useEffect(() => {
    setRound(unit && mode ? buildMathPlayRound(unit.kind, mode.id) : null)
    setIi(0)
    setSi(0)
    setPhase('answer')
    setDoneStars(null)
    correct.current = 0
    total.current = 0
  }, [unit?.unitId, unit?.kind, mode?.id, nonce])

  useEffect(
    () => () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  if (!unit || !mode) {
    return (
      <div className="panel empty">
        <p>{unit ? '這個玩法找不到了。' : '這個單元找不到了。'}</p>
        <Link className="btn btn-ghost" to="/">
          回首頁
        </Link>
      </div>
    )
  }
  if (!isMathUnitUnlocked(id)) return <Navigate to="/" replace />
  if (!round) return null

  if (doneStars !== null) {
    const progress = getMathUnitProgress(unit.unitId)
    const stageCleared = isStageCleared(progress.modesPassed, progress.modeTotal)
    const nextMode = getNextMathMode(unit.unitId, unit.kind, mode.id)
    const nextStagePath = getNextMathUnitPath(unit.unitId)
    return (
      <GameResult
        passStars={PASS_STARS}
        bestStars={getMathModeStars(unit.unitId, mode.id).stars}
        stars={doneStars}
        message={
          doneStars >= 3
            ? '算得又快又準，太強了！'
            : doneStars >= 1
              ? '很棒，再玩一輪會更熟！'
              : '沒關係，再試一次就好。'
        }
        onBack={() => navigate(`/math/${unit.unitId}`)}
        onRetry={() => setNonce((n) => n + 1)}
        onNextMode={nextMode ? () => navigate(nextMode.path) : undefined}
        nextModeLabel={nextMode ? `前往「${nextMode.title}」` : undefined}
        stageCleared={stageCleared}
        onNextStage={nextStagePath ? () => navigate(nextStagePath) : undefined}
      >
        <div className="play-learn">
          <strong>這輪我學會了</strong>
          <ul>
            {round.learn.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </GameResult>
    )
  }

  const item = round.items[ii]
  const step = item.steps[si]

  const next = () => {
    if (si + 1 < item.steps.length) {
      setSi(si + 1)
      setPhase('answer')
      return
    }
    if (ii + 1 < round.items.length) {
      setIi(ii + 1)
      setSi(0)
      setPhase('answer')
      return
    }
    const stars = starsFromCorrect(correct.current, total.current)
    addMathStars(id, mode.id, stars)
    setDoneStars(stars)
  }

  const onAnswer = (ok: boolean) => {
    if (phase !== 'answer') return
    touchSession()
    total.current += 1
    fx.play(ok ? 'ok' : 'wrong')
    if (ok) {
      correct.current += 1
      setPhase('ok')
      timerRef.current = window.setTimeout(next, 900)
    } else {
      setPhase('wrong')
      // 記進錯題本：有題型家族的，重練時出同一類的新題（不讓孩子背答案）
      recordWrong({
        id: item.family ? `math:${unit.kind}:${item.family}` : `math:${unit.unitId}:${mode.id}:${item.id}`,
        subject: 'math',
        from: `${unit.title}・${mode.title}`,
        item,
        ...(item.family ? { math: { kind: unit.kind, family: item.family } } : {}),
      })
    }
  }

  return (
    <>
      <div className="top-nav">
        <Link className="chip" to={`/math/${unit.unitId}`}>
          ← 回選單
        </Link>
        <SoundToggle />
      </div>
      <header className="brand brand--quiz">
        <h1>{mode.title}</h1>
        <p>
          第 {ii + 1} / {round.items.length} 題
          {item.steps.length > 1 ? `　小題 ${si + 1} / ${item.steps.length}` : ''}
        </p>
      </header>
      <StageMotion className="panel game-stage play-stage" key={`${item.id}-${si}`}>
        {item.intro && <p className="play-intro">{item.intro}</p>}
        {step.context && <p className="play-intro">{step.context}</p>}
        <p className="prompt" style={{ whiteSpace: 'pre-line' }}>
          {step.prompt}
        </p>
        {'visual' in step && step.visual && <ExamVisualView visual={step.visual} />}
        <ExamStepView
          step={step}
          done={phase !== 'answer'}
          result={phase === 'ok' ? 'ok' : phase === 'wrong' ? 'wrong' : null}
          onAnswer={onAnswer}
        />
        {phase === 'ok' && <OkFeedback />}
        {phase === 'wrong' && (
          <WrongFeedback>
            <p className="exam-wrong__answer">
              正確答案：
              <span style={{ whiteSpace: 'pre-line' }}>{examAnswerText(step)}</span>
            </p>
            <button type="button" className="btn btn-primary" onClick={next}>
              看懂了，繼續
            </button>
          </WrongFeedback>
        )}
      </StageMotion>
    </>
  )
}
