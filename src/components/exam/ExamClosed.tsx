import { Link } from 'react-router-dom'

/** title 沒給：找不到這份考試（例如網址打錯） */
export function ExamClosed({ title }: { title?: string }) {
  return (
    <div className="panel empty">
      <p>
        {title
          ? `「${title}」是期間限定活動，現在沒有開放喔。`
          : '找不到這個期末考專區。'}
      </p>
      <Link className="btn btn-ghost" to="/">
        回首頁
      </Link>
    </div>
  )
}
