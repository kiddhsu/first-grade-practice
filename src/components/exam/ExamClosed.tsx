import { Link } from 'react-router-dom'
import { EXAM_EVENT } from '../../content/exam-g1-math-final/event'

export function ExamClosed() {
  return (
    <div className="panel empty">
      <p>「{EXAM_EVENT.title}」是期間限定活動，現在沒有開放喔。</p>
      <Link className="btn btn-ghost" to="/">
        回首頁
      </Link>
    </div>
  )
}
