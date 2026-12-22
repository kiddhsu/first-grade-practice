import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { GameResult } from '../components/GameResult'
import { ExamClosed } from '../components/exam/ExamClosed'
import {
  ExamStepView,
  ExamVisualView,
  examAnswerText,
} from '../components/exam/ExamSteps'
import { isExamEventOpen } from '../content/exam-g1-math-final/event'
import {
  EXAM_STAGES,
  getExamQuestion,
  getExamStage,
  getStageQuestions,
  type ExamQuestion,
} from '../content/exam-g1-math-final/questions'
import {
  isExamAllPlayed,
  saveExamQuestion,
  saveExamStage,
} from '../lib/examProgress'
import { touchSession } from '../lib/progress'

type Phase = 'answer' | 'ok' | 'wrong' | 'tip'

const LEVEL_TAG = { 1: '初級', 2: '中級', 3: '困難' } as const

export function ExamGame() {
  const { level: levelParam, no: noParam } = useParams()
  const navigate = useNavigate()

  const level = levelParam ? Number(levelParam) : null
  const singleNo = noParam ? Number(noParam) : null

  const questions: ExamQuestion[] = useMemo(() => {
    if (level != null) return getStageQuestions(level)
    if (singleNo != null) {
      const q = getExamQuestion(singleNo)
      return q ? [q] : []
    }
    return []
  }, [level, singleNo])

  const [qi, setQi] = useState(0)
  const [si, setSi] = useState(0)
  const [phase, setPhase] = useState<Phase>('answer')
  const [qStars, setQStars] = useState(0)
  const [qCorrect, setQCorrect] = useState(0)
  const [doneStars, setDoneStars] = useState<number | null>(null)

  const totalCorrect = useRef(0)
  const totalSteps = useRef(0)
  const timerRef = useRef<number | null>(null)

  // 換關卡時整個重來
  useEffect(() => {
    setQi(0)
    setSi(0)
    setPhase('answer')
    setQCorrect(0)
    setDoneStars(null)
    totalCorrect.current = 0
    totalSteps.current = 0
  }, [level, singleNo])

  useEffect(
    () => () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  if (!isExamEventOpen()) return <ExamClosed />

  const stage = level != null ? getExamStage(level) : null
  const q = questions[qi]

  if (!q || (level != null && !stage)) {
    return (
      <div className="panel empty">
        <p>這一題找不到了。</p>
        <Link className="btn btn-ghost" to="/exam">
          回期末考專區
        </Link>
      </div>
    )
  }

  const step = q.steps[si]

  const nextStep = (correctSoFar: number) => {
    if (si + 1 < q.steps.length) {
      setSi(si + 1)
      setPhase('answer')
      return
    }
    setQStars(saveExamQuestion(q.no, correctSoFar, q.steps.length))
    setPhase('tip')
  }

  const onAnswer = (ok: boolean) => {
    if (phase !== 'answer') return
    touchSession()
    totalSteps.current += 1
    const nextCorrect = qCorrect + (ok ? 1 : 0)
    setQCorrect(nextCorrect)
    if (ok) {
      totalCorrect.current += 1
      setPhase('ok')
      timerRef.current = window.setTimeout(() => nextStep(nextCorrect), 900)
    } else {
      setPhase('wrong')
    }
  }

  const nextQuestion = () => {
    if (qi + 1 < questions.length) {
      setQi(qi + 1)
      setSi(0)
      setQCorrect(0)
      setPhase('answer')
      return
    }
    if (level == null) {
      navigate('/exam')
      return
    }
    setDoneStars(saveExamStage(level, totalCorrect.current, totalSteps.current))
  }

  if (doneStars !== null && level != null) {
    const nextLevel = EXAM_STAGES.find((s) => s.level === level + 1)
    return (
      <GameResult
        stars={doneStars}
        message={
          doneStars >= 3
            ? '考試題目難不倒你，太強了！'
            : doneStars >= 1
              ? '很棒！錯的題目回專區再練一次會更穩。'
              : '沒關係，看懂陷阱再挑戰一次就好。'
        }
        onBack={() => navigate('/exam')}
        onNextMode={nextLevel ? () => navigate(`/exam/stage/${nextLevel.level}`) : undefined}
        stageCleared={isExamAllPlayed() && !nextLevel}
      />
    )
  }

  const headTitle = stage ? `${stage.name}｜${stage.title}` : `第 ${q.no} 題單題練習`

  return (
    <>
      <div className="top-nav">
        <Link className="chip" to="/exam">
          ← 回專區
        </Link>
      </div>

      <header className="brand brand--quiz brand--exam">
        <p className="exam-kicker">期末考衝刺營</p>
        <h1>{headTitle}</h1>
        {questions.length > 1 && (
          <div className="exam-progress" aria-label={`第 ${qi + 1} 題，共 ${questions.length} 題`}>
            {questions.map((x, i) => (
              <span
                key={x.no}
                className={`exam-progress__dot${i < qi ? ' exam-progress__dot--done' : ''}${i === qi ? ' exam-progress__dot--now' : ''}`}
              />
            ))}
          </div>
        )}
      </header>

      {phase === 'tip' ? (
        <div className="panel game-stage exam-tip">
          <p className="exam-tip__head">第 {q.no} 題完成！</p>
          <div className="stars result-stars">
            {'★'.repeat(qStars)}
            {'☆'.repeat(3 - qStars)}
          </div>
          <p className="muted exam-tip__score">
            一次就答對 {qCorrect} / {q.steps.length} 小題
          </p>
          <div className="exam-trap">
            <strong>小心陷阱</strong>
            <p>{q.tip.trap}</p>
          </div>
          <details className="exam-parent">
            <summary>給爸媽看：這題在考什麼</summary>
            <p>
              <b>核心考點</b>
              {q.tip.core}
            </p>
            <p>
              <b>數學系爸爸破題</b>
              {q.tip.dad}
            </p>
          </details>
          <button type="button" className="btn btn-primary" onClick={nextQuestion}>
            {qi + 1 < questions.length
              ? '下一題'
              : level == null
                ? '完成，回專區'
                : '看這一關成績'}
          </button>
        </div>
      ) : (
        <div className="panel game-stage exam-stage" key={`${q.no}-${si}`}>
          <div className="exam-qhead">
            <span className={`exam-level exam-level--${q.level}`}>{LEVEL_TAG[q.level]}</span>
            <span className="exam-qno">第 {q.no} 題</span>
            <span className="muted exam-unit-tag">{q.unit}</span>
          </div>
          <p className="exam-qtitle">{q.title}</p>
          {q.intro && <p className="exam-intro">{q.intro}</p>}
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
          <p className="muted exam-substep">
            小題 {si + 1} / {q.steps.length}
          </p>
          {phase === 'ok' && <p className="feedback ok">答對了！</p>}
          {phase === 'wrong' && (
            <div className="actions continue-actions exam-wrong">
              <p className="exam-wrong__answer">
                正確答案：
                <span style={{ whiteSpace: 'pre-line' }}>{examAnswerText(step)}</span>
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => nextStep(qCorrect)}
              >
                看懂了，繼續
              </button>
            </div>
          )}
        </div>
      )}
    </>
  )
}
