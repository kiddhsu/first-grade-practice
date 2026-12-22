import { useParams } from 'react-router-dom'
import { hasMathPlay } from '../content/math-play'
import { getMathUnit } from '../content/math-hanlin-g1/units'
import { MathGame } from './MathGame'
import { MathPlayGame } from './MathPlayGame'

/** 已改版的單元走新版玩法，其餘維持舊版四選一 */
export function MathGameRoute() {
  const { unitId = '' } = useParams()
  const unit = getMathUnit(Number(unitId))
  return unit && hasMathPlay(unit.kind) ? <MathPlayGame /> : <MathGame />
}
