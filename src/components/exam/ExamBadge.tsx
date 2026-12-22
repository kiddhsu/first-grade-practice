import { DEFAULT_PROFILE_NAME, getActiveProfile } from '../../lib/profiles'

type Props = {
  earned: boolean
  size?: 'sm' | 'md' | 'lg'
  /** 獎狀名稱（給螢幕閱讀器） */
  name?: string
  /** 獎狀上的科目字，例如「國」「數」 */
  char?: string
}

/**
 * 期末考特訓獎狀：沒拿到是灰色、寫「？」；拿到是米黃色紙、紅金邊框、蓋紅色印章
 * 大張（lg）會寫上孩子的名字（使用者名稱；還是預設的「練習生」就不寫）
 */
export function ExamBadge({ earned, size = 'md', name = '期末考特訓獎狀', char = '獎' }: Props) {
  const profileName = size === 'lg' ? getActiveProfile()?.name : undefined
  const owner = profileName && profileName !== DEFAULT_PROFILE_NAME ? profileName : null
  return (
    <span
      className={`exam-badge exam-badge--${size}${earned ? ' exam-badge--on' : ''}`}
      role="img"
      aria-label={earned ? `${name}（已獲得${owner ? `，頒給 ${owner}` : ''}）` : `${name}（尚未獲得）`}
    >
      <span className="exam-badge__paper" aria-hidden>
        {earned ? (
          <>
            <span className="exam-badge__title">獎狀</span>
            {size === 'lg' && owner && <span className="exam-badge__owner">{owner}</span>}
            {size !== 'sm' && <span className="exam-badge__lines" />}
            <span className="exam-badge__stamp">{char}</span>
          </>
        ) : (
          <span className="exam-badge__lock">？</span>
        )}
      </span>
    </span>
  )
}
