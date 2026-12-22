import type { MathKind } from '../math-hanlin-g1/units'
import type { MathModeId } from '../../lib/mathModes'
import { buildAdd10Round } from './add10'
import type { PlayRound } from './types'

/** 已改成新版玩法的單元；其他單元維持舊版四選一 */
const BUILDERS: Partial<Record<MathKind, (mode: MathModeId) => PlayRound>> = {
  add10: buildAdd10Round,
}

export function hasMathPlay(kind: MathKind) {
  return Boolean(BUILDERS[kind])
}

export function buildMathPlayRound(kind: MathKind, mode: MathModeId): PlayRound | null {
  const build = BUILDERS[kind]
  return build ? build(mode) : null
}
