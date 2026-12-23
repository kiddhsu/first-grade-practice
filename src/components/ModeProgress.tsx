import { MODE_ORDER } from '../lib/modes'
import { getLessonProgress, loadProgress, PASS_STARS, starKey } from '../lib/progress'

type Props = {
  lessonId: number
  /** 首頁較精簡；模式選單可顯示說明 */
  showHint?: boolean
}

export function ModeProgress({ lessonId, showHint = false }: Props) {
  const summary = getLessonProgress(lessonId)
  const progress = loadProgress()
  const percent = Math.round((summary.modesPassed / summary.modeTotal) * 100)

  return (
    <div className="mode-progress">
      <div className="meta-row">
        <span className="muted">
          過關 {summary.modesPassed}/{summary.modeTotal} 種
        </span>
        <span className="muted">{percent}%</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={summary.modesPassed}
        aria-valuemin={0}
        aria-valuemax={summary.modeTotal}
        aria-label="玩法進度"
      >
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <div className="mode-dots" aria-hidden>
        {MODE_ORDER.map((mode) => {
          const key = starKey(lessonId, mode)
          const played = Object.prototype.hasOwnProperty.call(progress.stars, key)
          const stars = progress.stars[key] ?? 0
          return (
            <span
              key={mode}
              className={`mode-dot${stars >= PASS_STARS ? ' mode-dot--done' : played ? ' mode-dot--tried' : ''}`}
              title={stars >= PASS_STARS ? `過關了（${stars} 星）` : played ? `練過了（${stars} 星），拿到 ${PASS_STARS} 顆星就過關` : '還沒練'}
            />
          )
        })}
      </div>
      {showHint && (
        <p className="muted mode-progress__hint">
          亮點＝過關了（拿到 {PASS_STARS} 顆星）　半亮＝練過了，還差一點
        </p>
      )}
    </div>
  )
}
