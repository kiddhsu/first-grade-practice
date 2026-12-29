import { Link, useParams } from 'react-router-dom'
import { ExamBadge } from '../components/exam/ExamBadge'
import { ExamClosed } from '../components/exam/ExamClosed'
import {
  examCountdownLabel,
  examEventPhase,
  examLastDayLabel,
} from '../content/exam/event'
import { examPath, getExam, getStageQuestions } from '../content/exams'
import {
  EXAM_BADGE_SCORE,
  examBadgeProgress,
  getExamMockBest,
  getExamOverall,
  getExamStageProgress,
  hasExamBadge,
} from '../lib/examProgress'

export function ExamHub() {
  const { examId } = useParams()
  const exam = getExam(examId)
  if (!exam) return <ExamClosed />
  const { event } = exam
  const phase = examEventPhase(event)
  if (phase === 'before' || phase === 'over') return <ExamClosed title={event.title} phase={phase} />
  // 結束後只看成果：獎狀、最高分、星星，不能再練習
  const ended = phase === 'results'

  const overall = getExamOverall(exam)
  const badge = hasExamBadge(exam)
  const badgeProg = examBadgeProgress(exam)

  return (
    <>
      <div className="top-nav">
        <Link className="chip" to="/">
          ← 回首頁
        </Link>
      </div>

      <header className="exam-hero">
        <span className="exam-hero__ribbon">
          {ended ? '特訓結束了，辛苦了！' : `${examCountdownLabel(event)}・練到 ${examLastDayLabel(event)}`}
        </span>
        <h1>{event.title}</h1>
        <p className="exam-hero__sub">{event.subtitle}</p>
        <p className="exam-hero__range">{event.range}</p>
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
          <ExamBadge earned={badge} name={exam.badge.name} char={exam.badge.char} />
          <div>
            <strong>{exam.badge.name}</strong>
            {badge ? (
              <p>{`特訓完成，${exam.subject}獎狀拿到了！`}</p>
            ) : ended ? (
              <>
                <p>{`這次模擬考達標 ${badgeProg.passed} / ${badgeProg.total} 關`}</p>
                <p>{`三關都 ${EXAM_BADGE_SCORE} 分以上才能拿到獎狀`}</p>
              </>
            ) : (
              <>
                <p>{`三關模擬考都 ${EXAM_BADGE_SCORE} 分以上就能拿到`}</p>
                <p>{`已達標 ${badgeProg.passed} / ${badgeProg.total} 關`}</p>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="grid-cards">
        {exam.stages.map((stage) => {
          const p = getExamStageProgress(exam, stage.level)
          const qs = getStageQuestions(exam, stage.level)
          const mockBest = getExamMockBest(exam, stage.level)
          // 這一關每題都練過了，才把模擬考當主要按鈕；之前先引導去練習
          const practiced = p.done >= p.total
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
              {!ended && (
              <div className="exam-stage-card__btns">
                <Link
                  className={`btn ${practiced ? 'btn-ghost' : 'btn-primary'}`}
                  to={examPath(exam, `/stage/${stage.level}`)}
                >
                  練習（{qs.length} 題）
                </Link>
                <Link
                  className={`btn ${practiced ? 'btn-primary' : 'btn-ghost'}`}
                  to={examPath(exam, `/mock/${stage.level}`)}
                >
                  模擬考（{qs.length} 題）
                </Link>
              </div>
              )}
              <p className={`exam-stage-card__mock${mockBest != null && mockBest >= EXAM_BADGE_SCORE ? ' is-pass' : ''}`}>
                {mockBest == null
                  ? '模擬考：還沒考過'
                  : `模擬考最高分 ${mockBest} 分${mockBest >= EXAM_BADGE_SCORE ? '　✓ 達標' : ''}`}
              </p>
              <p className="muted exam-stage-card__hint">{ended ? '每一題的星星：' : '或點題號單題練習：'}</p>
              <div className="exam-qchips">
                {qs.map((q) => {
                  const st = p.questions.find((x) => x.no === q.no)
                  const cls = `exam-qchip${st?.played ? ' exam-qchip--played' : ''}${st?.stars === 3 ? ' exam-qchip--perfect' : ''}${ended ? ' exam-qchip--static' : ''}`
                  const inner = (
                    <>
                      <span className="exam-qchip__no">{q.no}</span>
                      <span className="exam-qchip__stars">
                        {st?.played ? '★'.repeat(st.stars) + '☆'.repeat(3 - st.stars) : '—'}
                      </span>
                    </>
                  )
                  return ended ? (
                    <span key={q.no} className={cls} title={q.title}>
                      {inner}
                    </span>
                  ) : (
                    <Link key={q.no} to={examPath(exam, `/q/${q.no}`)} className={cls} title={q.title}>
                      {inner}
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
