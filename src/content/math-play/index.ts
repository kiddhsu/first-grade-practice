import type { MathKind } from '../math-hanlin-g1/units'
import type { MathModeId } from '../../lib/mathModes'
import { add10Play } from './add10'
import { add20Play } from './add20'
import { addSub2Play } from './addSub2'
import { calendarPlay } from './calendar'
import { classifyPlay } from './classify'
import { clockPlay } from './clock'
import { comparePlay } from './compare'
import { count10Play } from './count10'
import { count100Play } from './count100'
import { count30Play } from './count30'
import { lengthPlay } from './length'
import { moneyPlay } from './money'
import { orderPlay } from './order'
import { shapePlay } from './shape'
import { shape3dPlay } from './shape3d'
import { splitPlay } from './split'
import { sub10Play } from './sub10'
import { sub20Play } from './sub20'
import type { MathPlayUnit, PlayItem, PlayRound } from './types'

/** 新版玩法的單元（一上、一下全部 18 個） */
const UNITS: Partial<Record<MathKind, MathPlayUnit>> = {
  count10: count10Play,
  compare: comparePlay,
  order: orderPlay,
  split: splitPlay,
  shape: shapePlay,
  add10: add10Play,
  sub10: sub10Play,
  count30: count30Play,
  clock: clockPlay,
  add20: add20Play,
  length: lengthPlay,
  sub20: sub20Play,
  count100: count100Play,
  shape3d: shape3dPlay,
  money: moneyPlay,
  calendar: calendarPlay,
  addSub2: addSub2Play,
  classify: classifyPlay,
}

export function hasMathPlay(kind: string) {
  return Boolean(UNITS[kind as MathKind])
}

export function buildMathPlayRound(kind: MathKind, mode: MathModeId): PlayRound | null {
  return UNITS[kind]?.round(mode) ?? null
}

/** 錯題重練：依題型家族出一題新的（avoidId：盡量不要和原題一模一樣） */
export function buildMathPlayItem(kind: string, family: string, avoidId?: string): PlayItem | null {
  const make = UNITS[kind as MathKind]?.families[family]
  if (!make) return null
  let item = make()
  for (let i = 0; i < 8 && item.id === avoidId; i++) item = make()
  return item
}
