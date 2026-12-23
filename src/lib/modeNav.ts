import { MODE_META, MODE_ORDER } from './modes'
import { getMathMode, MATH_MODE_ORDER, type MathModeId } from './mathModes'
import { TW_MODE_META, TW_MODE_ORDER, type TwModeId } from './twModes'
import { getModeBest, PASS_STARS } from './progress'
import { getMathModeStars } from './mathProgress'
import { getTwModeStars } from './twProgress'
import type { MathKind } from '../content/math-hanlin-g1/units'
import type { GameMode } from '../types'

export type NextMode = { path: string; title: string }

/**
 * 從目前這個玩法往後找第一個「還沒過關」的玩法，找到最後就從頭找；
 * 全部都過關（只剩目前這個）就回 null
 */
function nextUnpassed<T>(order: readonly T[], current: T, passed: (m: T) => boolean): T | null {
  const i = order.indexOf(current)
  for (let k = 1; k < order.length; k++) {
    const m = order[(i + k + order.length) % order.length]
    if (!passed(m)) return m
  }
  return null
}

export function getNextChineseMode(lessonId: number, mode: GameMode): NextMode | null {
  const next = nextUnpassed(MODE_ORDER, mode, (m) => getModeBest(lessonId, m) >= PASS_STARS)
  return next ? { path: `/lesson/${lessonId}/${MODE_META[next].path}`, title: MODE_META[next].title } : null
}

export function getNextMathMode(unitId: number, kind: MathKind, modeId: MathModeId): NextMode | null {
  const next = nextUnpassed(MATH_MODE_ORDER, modeId, (m) => getMathModeStars(unitId, m).stars >= PASS_STARS)
  if (!next) return null
  return { path: `/math/${unitId}/${next}`, title: getMathMode(kind, next)?.title ?? '下一個玩法' }
}

export function getNextTwMode(lessonId: number, modeId: TwModeId): NextMode | null {
  const next = nextUnpassed(TW_MODE_ORDER, modeId, (m) => getTwModeStars(lessonId, m).stars >= PASS_STARS)
  return next ? { path: `/tw/${lessonId}/${next}`, title: TW_MODE_META[next].title } : null
}
