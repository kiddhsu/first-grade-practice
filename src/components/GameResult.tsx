import { useEffect, type ReactNode } from 'react'
import { useRestBreakpoint } from '../lib/restBreak'
import { useFx } from '../lib/soundContext'
import { ConfettiBurst } from './ConfettiBurst'
import { StarRow } from './PlayFeedback'

type Props = {
  stars: number
  message: string
  onBack: () => void
  /** 兩星以上且尚有下一個玩法 */
  onNextMode?: () => void
  /** 本關全部玩法都過關 */
  stageCleared?: boolean
  /** 全部完成後可進的下一關 */
  onNextStage?: () => void
  /** 再出一輪新題目 */
  onRetry?: () => void
  /** 拿到幾顆星才算過這個玩法；沒拿到就提示（錯題本不用傳） */
  passStars?: number
  /** 這個玩法最好拿過幾顆星；已經過關就不再提示「拿到 2 顆星就過關」 */
  bestStars?: number
  /** 直接指定「再玩一輪」是不是主要按鈕（沒有玩法過關判斷的地方用，例如期末考練習） */
  retryFirst?: boolean
  /** 成績下方的額外內容（如「這輪我學會了」） */
  children?: ReactNode
  /** 按鈕文字（期末考用「回專區」「前往第二關」等） */
  backLabel?: string
  nextModeLabel?: string
  retryLabel?: string
  /** 多放的按鈕（例如「去錯題本」） */
  extraActions?: ReactNode
}

export function GameResult({
  stars,
  message,
  onBack,
  onNextMode,
  stageCleared = false,
  onNextStage,
  onRetry,
  passStars,
  bestStars,
  retryFirst,
  children,
  backLabel = '回選單',
  nextModeLabel = '前往下一個玩法',
  retryLabel = '再玩一輪',
  extraActions,
}: Props) {
  useRestBreakpoint()
  const { play } = useFx()
  /** 還沒過關這個玩法：主要按鈕改成「再玩一輪」，跟提示文字同一個方向 */
  const needRetry =
    !!onRetry && (retryFirst ?? (passStars != null && (bestStars ?? stars) < passStars))
  // 有拿到星星才放音效
  useEffect(() => {
    if (stars > 0) play('star')
  }, [stars, play])
  // 已經全部過關、這一輪卻沒考好：不放彩帶、不說恭喜，照常顯示這一輪的成績
  const celebrate = stageCleared && (passStars == null || stars >= passStars)
  const showNextMode = !stageCleared && stars >= 2 && Boolean(onNextMode)
  const showNextStage = stageCleared && Boolean(onNextStage)

  return (
    <>
      {celebrate && (
        <div className="celebrate-overlay" aria-hidden>
          <ConfettiBurst />
        </div>
      )}
      <div
        className={`panel game-stage result-panel${celebrate ? ' result-panel--cleared' : ''}`}
      >
        <p
          className="brand-kicker"
          style={{ margin: 0, color: 'var(--brand-deep)' }}
        >
          小老師給星星
        </p>
        <StarRow
          stars={stars}
          className={`stars result-stars${celebrate ? ' result-stars--pop' : ''}`}
        />
        {celebrate ? (
          <>
            <p className="prompt result-congrats">恭喜過關！</p>
            <p className="muted result-congrats-sub">
              每種玩法都過關了，太厲害了！
            </p>
          </>
        ) : (
          <>
            <p className="prompt">{message}</p>
            {passStars != null && (bestStars ?? stars) < passStars && (
              <p className="muted result-pass-hint">再玩一輪，拿到 {passStars} 顆星就過關這個玩法！</p>
            )}
          </>
        )}
        {children}
        <div className="actions">
          {onRetry && (
            <button type="button" className={`btn ${needRetry ? 'btn-primary' : 'btn-ghost'}`} onClick={onRetry}>
              {retryLabel}
            </button>
          )}
          {(showNextMode || showNextStage) && (
            <button type="button" className="btn btn-ghost" onClick={onBack}>
              {backLabel}
            </button>
          )}
          {extraActions}
          {showNextMode && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onNextMode}
            >
              {nextModeLabel}
            </button>
          )}
          {showNextStage && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onNextStage}
            >
              前往下一關
            </button>
          )}
          {!showNextMode && !showNextStage && (
            <button type="button" className={`btn ${needRetry ? 'btn-ghost' : 'btn-primary'}`} onClick={onBack}>
              {backLabel}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
