import { MATH_MODE_ORDER } from '../lib/mathModes'
import { getMathUnitProgress, mathStarKey } from '../lib/mathProgress'
import { loadProgress, PASS_STARS } from '../lib/progress'

type Props = {
  unitId: number
  showHint?: boolean
}

/** 與國語 ModeProgress 同一套進度條／圓點語意（每單元 3 種玩法） */
export function MathUnitProgress({ unitId, showHint = false }: Props) {
  const summary = getMathUnitProgress(unitId)
  const progress = loadProgress()

  return (
    <div className="mode-progress">
      <div className="meta-row">
        <span className="muted">
          過關 {summary.modesPassed}/{summary.modeTotal} 種
        </span>
        <span className="muted">{summary.percent}%</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={summary.modesPassed}
        aria-valuemin={0}
        aria-valuemax={summary.modeTotal}
        aria-label="玩法進度"
      >
        <div className="progress-fill" style={{ width: `${summary.percent}%` }} />
      </div>
      <div className="mode-dots" aria-hidden>
        {MATH_MODE_ORDER.map((modeId) => {
          const key = mathStarKey(unitId, modeId)
          const played = Object.prototype.hasOwnProperty.call(progress.stars, key)
          const stars = progress.stars[key] ?? 0
          return (
            <span
              key={modeId}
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
