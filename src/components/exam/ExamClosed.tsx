import { Link } from 'react-router-dom'
import type { ExamPhase } from '../../content/exam/event'

type Props = {
  /** 沒給：找不到這份考試（例如網址打錯） */
  title?: string
  phase?: ExamPhase
  /** 結束後還能看成果時給專區網址 */
  hubPath?: string
}

export function ExamClosed({ title, phase, hubPath }: Props) {
  let text = '找不到這個期末考專區。'
  if (title) {
    text =
      phase === 'before'
        ? `「${title}」還沒開始喔。`
        : hubPath
          ? `「${title}」已經結束了，不能再練習。去看看你的成果吧！`
          : `「${title}」已經結束了。`
  }
  return (
    <div className="panel empty">
      <p>{text}</p>
      {hubPath ? (
        <div className="exam-closed__btns">
          <Link className="btn btn-primary" to={hubPath}>
            看我的成果
          </Link>
          <Link className="btn btn-ghost" to="/">
            回首頁
          </Link>
        </div>
      ) : (
        <Link className="btn btn-ghost" to="/">
          回首頁
        </Link>
      )}
    </div>
  )
}
