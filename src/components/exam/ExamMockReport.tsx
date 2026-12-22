import { Link } from 'react-router-dom'
import { stepsFor, type ExamQuestion } from '../../content/exam-g1-math-final/questions'
import { EXAM_BADGE_SCORE } from '../../lib/examProgress'
import { ConfettiBurst } from '../ConfettiBurst'
import { ExamBadge } from './ExamBadge'
import { examAnswerText } from './ExamSteps'

export type MockRecord = {
  qNo: number
  stepIndex: number
  ok: boolean
  given: string
}

type Props = {
  stageName: string
  questions: ExamQuestion[]
  records: MockRecord[]
  score: number
  best: number
  isNewBest: boolean
  badgeJustEarned: boolean
  onRetry: () => void
  onBack: () => void
}

/** 模擬考：成績單＋考卷檢討（錯的題目排前面並展開） */
export function ExamMockReport({
  stageName,
  questions,
  records,
  score,
  best,
  isNewBest,
  badgeJustEarned,
  onRetry,
  onBack,
}: Props) {
  const rows = questions.map((q) => {
    const rs = records.filter((r) => r.qNo === q.no)
    const correct = rs.filter((r) => r.ok).length
    return { q, rs, correct, allOk: correct === stepsFor(q, true).length }
  })
  const wrongRows = rows.filter((r) => !r.allOk)
  const okRows = rows.filter((r) => r.allOk)
  const passed = score >= EXAM_BADGE_SCORE

  return (
    <>
      {badgeJustEarned && (
        <div className="celebrate-overlay" aria-hidden>
          <ConfettiBurst />
        </div>
      )}

      <div className="panel game-stage exam-report">
        <p className="exam-kicker">{stageName}・模擬考成績單</p>
        <p className={`exam-report__score${passed ? ' exam-report__score--pass' : ''}`}>
          {score}
          <small>分</small>
        </p>
        <p className="muted exam-report__best">
          {isNewBest ? '新的最高分！' : `最高分 ${best} 分`}
          {passed ? '　這一關達到勇者標準 ✓' : `　${EXAM_BADGE_SCORE} 分以上就達標`}
        </p>

        {badgeJustEarned && (
          <div className="exam-report__badge">
            <ExamBadge earned size="lg" />
            <p>恭喜拿到「期末考勇者徽章」！</p>
          </div>
        )}

        <ol className="exam-report__sheet">
          {rows.map(({ q, correct, allOk }) => (
            <li key={q.no} className={allOk ? 'is-ok' : 'is-wrong'}>
              <span className="exam-report__mark" aria-hidden>
                {allOk ? '✓' : '✗'}
              </span>
              第 {q.no} 題
              <span className="muted">
                {correct}/{stepsFor(q, true).length}
              </span>
            </li>
          ))}
        </ol>

        <div className="actions exam-report__actions">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            回專區
          </button>
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            再考一次
          </button>
        </div>
      </div>

      <h2 className="section-label exam-review-title">考卷檢討</h2>

      {wrongRows.length === 0 && (
        <p className="panel exam-review-allok">全部答對，太厲害了！下面可以複習每題學會了什麼。</p>
      )}

      {[...wrongRows, ...okRows].map(({ q, rs, allOk }) => (
        <details key={q.no} className={`exam-review${allOk ? '' : ' exam-review--wrong'}`} open={!allOk}>
          <summary>
            <span className="exam-report__mark" aria-hidden>
              {allOk ? '✓' : '✗'}
            </span>
            第 {q.no} 題　{q.title}
          </summary>

          {!allOk && (
            <ul className="exam-review__steps">
              {rs
                .filter((r) => !r.ok)
                .map((r) => {
                  const step = stepsFor(q, true)[r.stepIndex]
                  return (
                    <li key={r.stepIndex}>
                      {step.context && <p className="exam-review__context">{step.context}</p>}
                      <p className="exam-review__prompt">{step.prompt}</p>
                      <p className="exam-review__given">
                        我的答案：<span>{r.given || '（沒有作答）'}</span>
                      </p>
                      <p className="exam-review__right">
                        正確答案：<span>{examAnswerText(step)}</span>
                      </p>
                    </li>
                  )
                })}
            </ul>
          )}

          {!allOk && (
            <div className="exam-trap">
              <strong>小心陷阱</strong>
              <p>{q.tip.trap}</p>
            </div>
          )}

          <div className="exam-learn">
            <strong>這題我學會了</strong>
            <ul>
              {q.tip.learn.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          {!allOk && (
            <Link className="btn btn-primary exam-review__redo" to={`/exam/q/${q.no}`}>
              再練一次這題
            </Link>
          )}
        </details>
      ))}
    </>
  )
}
