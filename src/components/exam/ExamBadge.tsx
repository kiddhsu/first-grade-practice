type Props = {
  earned: boolean
  size?: 'sm' | 'md' | 'lg'
}

/** 期末考勇者徽章：沒拿到是灰色，拿到會發亮 */
export function ExamBadge({ earned, size = 'md' }: Props) {
  return (
    <span
      className={`exam-badge exam-badge--${size}${earned ? ' exam-badge--on' : ''}`}
      role="img"
      aria-label={earned ? '期末考勇者徽章（已獲得）' : '期末考勇者徽章（尚未獲得）'}
    >
      <span className="exam-badge__ribbon" aria-hidden />
      <span className="exam-badge__medal" aria-hidden>
        <span className="exam-badge__char">勇</span>
      </span>
    </span>
  )
}
