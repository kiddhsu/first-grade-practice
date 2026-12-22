import { Link } from 'react-router-dom'
import { ExamClosed } from '../components/exam/ExamClosed'
import {
  EXAM_EVENT,
  examDaysLeft,
  examEndLabel,
  isExamEventOpen,
} from '../content/exam-g1-math-final/event'
import {
  EXAM_STAGES,
  getStageQuestions,
} from '../content/exam-g1-math-final/questions'
import { getExamOverall, getExamStageProgress } from '../lib/examProgress'

export function ExamHub() {
  if (!isExamEventOpen()) return <ExamClosed />

  const overall = getExamOverall()

  return (
    <>
      <div className="top-nav">
        <Link className="chip" to="/">
          ← 回首頁
        </Link>
      </div>

      <header className="exam-hero">
        <span className="exam-hero__ribbon">
          {EXAM_EVENT.kicker}・還有 {examDaysLeft()} 天（到 {examEndLabel()}）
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
      </header>

      <section className="grid-cards">
        {EXAM_STAGES.map((stage) => {
          const p = getExamStageProgress(stage.level)
          const qs = getStageQuestions(stage.level)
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
              <Link className="btn btn-primary exam-stage-card__go" to={`/exam/stage/${stage.level}`}>
                {p.done ? '整關再挑戰' : '開始挑戰'}（7 題）
              </Link>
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

      <p className="muted exam-source">{EXAM_EVENT.source}，改編為互動練習。</p>
    </>
  )
}
