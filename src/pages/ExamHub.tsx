import { Link } from 'react-router-dom'
import { ExamBadge } from '../components/exam/ExamBadge'
import { ExamClosed } from '../components/exam/ExamClosed'
import {
  EXAM_EVENT,
  examCountdownLabel,
  examLastDayLabel,
  isExamEventOpen,
} from '../content/exam-g1-math-final/event'
import {
  EXAM_STAGES,
  getStageQuestions,
} from '../content/exam-g1-math-final/questions'
import {
  EXAM_BADGE_SCORE,
  examBadgeProgress,
  getExamMockBest,
  getExamOverall,
  getExamStageProgress,
  hasExamBadge,
} from '../lib/examProgress'

export function ExamHub() {
  if (!isExamEventOpen()) return <ExamClosed />

  const overall = getExamOverall()
  const badge = hasExamBadge()
  const badgeProg = examBadgeProgress()

  return (
    <>
      <div className="top-nav">
        <Link className="chip" to="/">
          ← 回首頁
        </Link>
      </div>

      <header className="exam-hero">
        <span className="exam-hero__ribbon">
          {examCountdownLabel()}・練到 {examLastDayLabel()}
        </span>
        <h1>{EXAM_EVENT.title}</h1>
        <p className="exam-hero__sub">{EXAM_EVENT.subtitle}</p>
        <p className="exam-hero__range">{EXAM_EVENT.range}</p>
        <div className="exam-hero__meter">
          <div
            className="exam-hero__bar"
            style={{ width: `${Math.round((overall.done / overall.total) * 100)}%` }}
          />
        </div>
        <p className="exam-hero__stat">
          已練 {overall.done} / {overall.total} 題　★ {overall.stars} / {overall.maxStars}
        </p>
        <div className={`exam-hero__badge${badge ? ' exam-hero__badge--on' : ''}`}>
          <ExamBadge earned={badge} />
          <div>
            <strong>期末考勇者徽章</strong>
            <p>
              {badge
                ? '已經拿到了，你是期末考勇者！'
                : `三關模擬考都 ${EXAM_BADGE_SCORE} 分以上就能拿到（已達標 ${badgeProg.passed} / ${badgeProg.total} 關）`}
            </p>
          </div>
        </div>
      </header>

      <section className="grid-cards">
        {EXAM_STAGES.map((stage) => {
          const p = getExamStageProgress(stage.level)
          const qs = getStageQuestions(stage.level)
          const mockBest = getExamMockBest(stage.level)
          return (
            <div key={stage.level} className={`exam-stage-card exam-stage-card--${stage.level}`}>
              <div className="exam-stage-card__head">
                <span className={`exam-level exam-level--${stage.level}`}>{stage.name}</span>
                <span className="muted">
                  {p.done} / {p.total} 題
                </span>
              </div>
              <strong>{stage.title}</strong>
              <p className="card-blurb">{stage.focus}</p>
              <div className="exam-stage-card__btns">
                <Link className="btn btn-ghost" to={`/exam/stage/${stage.level}`}>
                  練習（7 題）
                </Link>
                <Link className="btn btn-primary" to={`/exam/mock/${stage.level}`}>
                  模擬考（7 題）
                </Link>
              </div>
              <p className={`exam-stage-card__mock${mockBest != null && mockBest >= EXAM_BADGE_SCORE ? ' is-pass' : ''}`}>
                {mockBest == null
                  ? '模擬考：還沒考過'
                  : `模擬考最高分 ${mockBest} 分${mockBest >= EXAM_BADGE_SCORE ? '　✓ 達標' : ''}`}
              </p>
              <p className="muted exam-stage-card__hint">或點題號單題練習：</p>
              <div className="exam-qchips">
                {qs.map((q) => {
                  const st = p.questions.find((x) => x.no === q.no)
                  return (
                    <Link
                      key={q.no}
                      to={`/exam/q/${q.no}`}
                      className={`exam-qchip${st?.played ? ' exam-qchip--played' : ''}${st?.stars === 3 ? ' exam-qchip--perfect' : ''}`}
                      title={q.title}
                    >
                      <span className="exam-qchip__no">{q.no}</span>
                      <span className="exam-qchip__stars">
                        {st?.played ? '★'.repeat(st.stars) + '☆'.repeat(3 - st.stars) : '—'}
                      </span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </section>
    </>
  )
}
