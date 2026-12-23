import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type SubjectTone = 'zh' | 'math' | 'tw'

type Props = {
  to: string
  unlocked: boolean
  eyebrow: string
  title: string
  blurb?: string
  tone?: SubjectTone
  children?: ReactNode
}

/** 首頁關卡卡：未解鎖時不可點進，提示先玩上一關 */
export function LessonCardLink({
  to,
  unlocked,
  eyebrow,
  title,
  blurb,
  tone = 'zh',
  children,
}: Props) {
  const toneClass = `lesson-card--${tone}`

  if (!unlocked) {
    return (
      <div
        className={`lesson-card lesson-card--locked ${toneClass}`}
        aria-disabled="true"
        title="上一關每種玩法都拿到 2 顆星，就能挑戰這一關"
      >
        <span className="eyebrow">還沒解鎖</span>
        <strong>{title}</strong>
        {blurb ? <p className="card-blurb">{blurb}</p> : null}
        <p className="muted lock-hint">
          上一關每種玩法都拿到 2 顆星，就能挑戰這一關
        </p>
      </div>
    )
  }

  return (
    <Link className={`lesson-card ${toneClass}`} to={to}>
      <span className="eyebrow">{eyebrow}</span>
      <strong>{title}</strong>
      {blurb ? <p className="card-blurb">{blurb}</p> : null}
      {children}
    </Link>
  )
}
