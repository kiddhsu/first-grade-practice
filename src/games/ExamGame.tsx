import { createPortal } from 'react-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { GameResult } from '../components/GameResult'
import { OkFeedback, StageMotion, StarRow, WrongFeedback } from '../components/PlayFeedback'
import { SoundToggle } from '../components/SoundProvider'
import { useFx } from '../lib/soundContext'
import { ExamClosed } from '../components/exam/ExamClosed'
import { ExamMockReport, type MockRecord } from '../components/exam/ExamMockReport'
import {
  ExamStepView,
  ExamVisualView,
  examAnswerText,
  sameEquation,
} from '../components/exam/ExamSteps'
import { examEventPhase } from '../content/exam/event'
import { stepsFor, type ExamQuestion, type ExamStep } from '../content/exam/types'
import {
  examPath,
  getExam,
  getExamQuestion,
  getExamStage,
  getStageQuestions,
} from '../content/exams'
import {
  hasExamBadge,
  isExamAllPlayed,
  mockScore,
  saveExamMock,
  saveExamQuestion,
  saveExamStage,
} from '../lib/examProgress'
import { touchSession } from '../lib/progress'
import { shuffle } from '../lib/speech'
import { settleExamStep, wrongCount } from '../lib/wrongBook'
import { ExamPassage } from '../components/exam/ExamPassage'

/** picked：模擬考已作答、短暫停留後換下一題（不揭曉對錯） */
type Phase = 'answer' | 'ok' | 'wrong' | 'picked' | 'tip'

type MockResult = {
  score: number
  best: number
  isNewBest: boolean
  badgeJustEarned: boolean
  records: MockRecord[]
}

const LEVEL_TAG = { 1: '初級', 2: '中級', 3: '困難' } as const

/** 模擬考：打亂選項／排序詞的位置，避免重考時背位置作答（keepChoiceOrder 的題目不動） */
function mixChoices(q: ExamQuestion): ExamQuestion {
  if (q.keepChoiceOrder) return q
  const mockSteps = stepsFor(q, true).map((s): ExamStep => {
    if (s.kind === 'choice' || s.kind === 'multi') return { ...s, choices: shuffle(s.choices) }
    if (s.kind === 'order') return { ...s, items: shuffle(s.items) }
    return s
  })
  return { ...q, mockSteps }
}

/** mock：模擬考模式（作答不揭曉，考完一起檢討） */
export function ExamGame({ mock = false }: { mock?: boolean }) {
  const { examId, level: levelParam, no: noParam } = useParams()
  const navigate = useNavigate()
  const exam = getExam(examId)

  const level = levelParam ? Number(levelParam) : null
  const singleNo = noParam ? Number(noParam) : null

  const [attempt, setAttempt] = useState(0)

  const questions: ExamQuestion[] = useMemo(() => {
    if (!exam) return []
    if (level != null) {
      const list = getStageQuestions(exam, level)
      // 模擬考：大題順序每次（含重考）重新打亂；小題順序不動。練習照題號
      // 標題以「【壓軸」開頭的題目固定排在最後
      if (!mock) return list
      const isFinale = (q: ExamQuestion) => q.title.startsWith('【壓軸')
      return [...shuffle(list.filter((q) => !isFinale(q))), ...list.filter(isFinale)].map(mixChoices)
    }
    if (singleNo != null) {
      const q = getExamQuestion(exam, singleNo)
      return q ? [q] : []
    }
    return []
    // attempt：沒在裡面用到，但重考時要靠它重新打亂
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [exam, level, singleNo, mock, attempt])

  const [qi, setQi] = useState(0)
  const [si, setSi] = useState(0)
  const [phase, setPhase] = useState<Phase>('answer')
  const [qStars, setQStars] = useState(0)
  const [qCorrect, setQCorrect] = useState(0)
  const [doneStars, setDoneStars] = useState<number | null>(null)
  const [mockResult, setMockResult] = useState<MockResult | null>(null)
  /** 模擬考作答到一半按「回專區」：先問一下 */
  const [askLeave, setAskLeave] = useState(false)
  /** 模擬考已經答了至少一小題（用來攔「上一頁」） */
  const [mockStarted, setMockStarted] = useState(false)

  const totalCorrect = useRef(0)
  const totalSteps = useRef(0)
  const timerRef = useRef<number | null>(null)
  const fx = useFx()
  const records = useRef<MockRecord[]>([])

  // 換關卡時整個重來
  useEffect(() => {
    setQi(0)
    setSi(0)
    setPhase('answer')
    setQCorrect(0)
    setDoneStars(null)
    setMockResult(null)
    setMockStarted(false)
    totalCorrect.current = 0
    totalSteps.current = 0
    records.current = []
  }, [examId, level, singleNo, mock, attempt])

  useEffect(
    () => () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  // 模擬考作答中按裝置的「上一頁」（含邊緣滑動）：先多放一筆同網址的歷史紀錄，
  // 按上一頁只會退回這一筆、畫面不動，再跳出跟「← 回專區」一樣的確認
  const guardLeave = mock && mockStarted && !mockResult
  const guardPushed = useRef(false)
  useEffect(() => {
    if (!guardLeave) return
    window.history.pushState(window.history.state, '', window.location.href)
    guardPushed.current = true
    const onPop = () => {
      window.history.pushState(window.history.state, '', window.location.href)
      setAskLeave(true)
    }
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      // 交卷後還在同一頁：把多放的那筆拿掉，免得之後要多按一次上一頁
      if (guardPushed.current && window.location.pathname.includes('/mock/')) window.history.back()
      guardPushed.current = false
    }
  }, [guardLeave])

  if (!exam) return <ExamClosed />
  const eventPhase = examEventPhase(exam.event)
  if (eventPhase !== 'open')
    return (
      <ExamClosed
        title={exam.event.title}
        phase={eventPhase}
        hubPath={eventPhase === 'results' ? examPath(exam) : undefined}
      />
    )

  const hubPath = examPath(exam)
  const stage = level != null ? getExamStage(exam, level) : null
  const q = questions[qi]

  if (!q || (level != null && !stage) || (mock && level == null)) {
    return (
      <div className="panel empty">
        <p>{level != null && !stage ? '這一關找不到了。' : '這一題找不到了。'}</p>
        <Link className="btn btn-ghost" to={hubPath}>
          回期末考專區
        </Link>
      </div>
    )
  }

  const qSteps = stepsFor(q, mock)
  const step = qSteps[si]

  const nextStep = (correctSoFar: number) => {
    if (si + 1 < qSteps.length) {
      setSi(si + 1)
      setPhase('answer')
      return
    }
    setQStars(saveExamQuestion(exam, q.no, correctSoFar, qSteps.length))
    setPhase('tip')
  }

  const finishMock = () => {
    if (level == null) return
    const had = hasExamBadge(exam)
    const score = mockScore(totalCorrect.current, totalSteps.current)
    const { best, isNewBest } = saveExamMock(exam, level, score)
    setMockResult({
      score,
      best,
      isNewBest,
      badgeJustEarned: !had && hasExamBadge(exam),
      records: [...records.current],
    })
  }

  /** 模擬考：直接往下一小題／下一題，全部做完出成績單 */
  const mockNext = () => {
    if (si + 1 < qSteps.length) {
      setSi(si + 1)
      setPhase('answer')
      return
    }
    if (qi + 1 < questions.length) {
      setQi(qi + 1)
      setSi(0)
      setQCorrect(0)
      setPhase('answer')
      return
    }
    finishMock()
  }

  const onAnswer = (answeredOk: boolean, given: string) => {
    if (phase !== 'answer') return
    // 「另一種算式」：和指定的前一小題寫成一樣就不算對
    let ok = answeredOk
    if (step.kind === 'equation' && step.notSameAs != null) {
      const prev = records.current.find((r) => r.qNo === q.no && r.stepIndex === step.notSameAs)
      if (prev && sameEquation(prev.given, given)) ok = false
    }
    touchSession()
    settleExamStep(exam, q, step, si, mock, ok)
    // 模擬考不揭曉對錯，只給「已作答」的輕聲
    fx.play(mock ? 'tap' : ok ? 'ok' : 'wrong')
    totalSteps.current += 1
    const nextCorrect = qCorrect + (ok ? 1 : 0)
    setQCorrect(nextCorrect)
    if (mock) {
      if (ok) totalCorrect.current += 1
      records.current.push({ qNo: q.no, stepIndex: si, ok, given })
      setMockStarted(true)
      setPhase('picked')
      timerRef.current = window.setTimeout(mockNext, 450)
      return
    }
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
      navigate(hubPath)
      return
    }
    setDoneStars(saveExamStage(exam, level, totalCorrect.current, totalSteps.current))
  }

  if (mockResult && stage) {
    return (
      <ExamMockReport
        exam={exam}
        stageName={stage.name}
        questions={[...questions].sort((a, b) => a.no - b.no)}
        records={mockResult.records}
        score={mockResult.score}
        best={mockResult.best}
        isNewBest={mockResult.isNewBest}
        badgeJustEarned={mockResult.badgeJustEarned}
        onRetry={() => {
          window.scrollTo(0, 0)
          setAttempt((n) => n + 1)
        }}
        onBack={() => navigate(hubPath)}
        practicePath={examPath(exam, `/stage/${stage.level}`)}
      />
    )
  }

  if (doneStars !== null && level != null) {
    const nextLevel = exam.stages.find((s) => s.level === level + 1)
    const wrongSubject = exam.subject === '數學' ? 'math' : 'chinese'
    const wrongs = wrongCount(wrongSubject)
    return (
      <GameResult
        stars={doneStars}
        message={
          doneStars >= 3
            ? '考試題目難不倒你，太強了！'
            : wrongs > 0
              ? '很棒！答錯的題目都收進錯題本了，再做一次會更穩。'
              : '很棒！再練一次會更穩。'
        }
        onBack={() => navigate(hubPath)}
        backLabel="回專區"
        onRetry={() => {
          window.scrollTo(0, 0)
          setAttempt((n) => n + 1)
        }}
        retryLabel="再練一次"
        retryFirst={doneStars < 2}
        onNextMode={nextLevel ? () => navigate(examPath(exam, `/stage/${nextLevel.level}`)) : undefined}
        nextModeLabel={nextLevel ? `前往${nextLevel.name}` : undefined}
        stageCleared={isExamAllPlayed(exam) && !nextLevel}
        extraActions={
          wrongs > 0 ? (
            <button
              type="button"
              className="btn btn-sun"
              onClick={() => navigate(wrongSubject === 'math' ? '/math-review' : '/review')}
            >
              去錯題本（{wrongs} 題）
            </button>
          ) : undefined
        }
      />
    )
  }

  const headTitle = stage
    ? `${stage.name}｜${mock ? '模擬考' : stage.title}`
    : `第 ${q.no} 題單題練習`

  return (
    <>
      <div className="top-nav">
        <Link
          className="chip"
          to={hubPath}
          onClick={(e) => {
            // 模擬考已經開始作答：離開這次就不算分，先確認
            if (mock && records.current.length > 0) {
              e.preventDefault()
              setAskLeave(true)
            }
          }}
        >
          ← 回專區
        </Link>
        <SoundToggle />
      </div>
      {askLeave &&
        createPortal(
          <div className="rest-overlay" role="dialog" aria-modal="true" aria-labelledby="leave-title">
            <div className="rest-banner">
              <strong id="leave-title">模擬考還沒考完喔！</strong>
              <span className="muted">現在離開，這次就不算分，下次要從頭考。</span>
              <div className="actions">
                <button type="button" className="btn btn-primary" autoFocus onClick={() => setAskLeave(false)}>
                  繼續考
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    guardPushed.current = false
                    navigate(hubPath, { replace: true })
                  }}
                >
                  離開
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      <header className="brand brand--quiz brand--exam">
        <p className="exam-kicker">
          {mock ? '模擬考：作答中不會告訴你對錯，考完一起檢討' : exam.event.title}
        </p>
        <h1>{headTitle}</h1>
        {questions.length > 1 && (
          <div className="exam-progress" role="img" aria-label={`第 ${qi + 1} 題，共 ${questions.length} 題`}>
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
          <StarRow stars={qStars} />
          <p className="muted exam-tip__score">
            一次就答對 {qCorrect} / {qSteps.length} 小題
          </p>
          <div className="exam-learn">
            <strong>這題我學會了</strong>
            <ul>
              {q.tip.learn.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="exam-trap">
            <strong>小心陷阱</strong>
            <p>{q.tip.trap}</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={nextQuestion}>
            {qi + 1 < questions.length
              ? '下一題'
              : level == null
                ? '完成，回專區'
                : '看這一關成績'}
          </button>
        </div>
      ) : (
        <StageMotion className="panel game-stage exam-stage" key={`${q.no}-${si}`}>
          <div className="exam-qhead">
            <span className={`exam-level exam-level--${q.level}`}>{LEVEL_TAG[q.level]}</span>
            <span className="exam-qno">第 {q.no} 題</span>
            <span className="muted exam-unit-tag">{q.unit}</span>
          </div>
          <p className="exam-qtitle">{q.title}</p>
          {q.passage && <ExamPassage passage={q.passage} highlight={step.highlight} />}
          {q.intro && <p className="exam-intro">{q.intro}</p>}
          {step.context && <p className="exam-intro exam-context">{step.context}</p>}
          <p className="prompt" style={{ whiteSpace: 'pre-line' }}>
            {step.prompt}
          </p>
          {'visual' in step && step.visual && (
            <ExamVisualView visual={step.visual} revealed={!mock && (phase === 'ok' || phase === 'wrong')} />
          )}
          <ExamStepView
            step={step}
            done={phase !== 'answer'}
            result={phase === 'ok' ? 'ok' : phase === 'wrong' ? 'wrong' : null}
            reveal={!mock}
            onAnswer={onAnswer}
          />
          <p className="muted exam-substep">
            小題 {si + 1} / {qSteps.length}
          </p>
          {phase === 'ok' && <OkFeedback />}
          {phase === 'picked' && <p className="feedback exam-picked">已作答，下一題</p>}
          {phase === 'wrong' && (
            <WrongFeedback>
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
            </WrongFeedback>
          )}
        </StageMotion>
      )}
    </>
  )
}
