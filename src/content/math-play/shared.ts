/** 新版數學玩法共用的小工具 */
import type { PlayItem } from './types'

export const FRUITS = [
  { emoji: '🍎', name: '蘋果', unit: '顆' },
  { emoji: '🍊', name: '橘子', unit: '顆' },
  { emoji: '🍓', name: '草莓', unit: '顆' },
  { emoji: '🐟', name: '小魚', unit: '條' },
  { emoji: '🐥', name: '小雞', unit: '隻' },
  { emoji: '🎈', name: '氣球', unit: '個' },
  { emoji: '🍬', name: '糖果', unit: '顆' },
  { emoji: '🌸', name: '小花', unit: '朵' },
]

export function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** 產生 n 題、題目 id 不重複 */
export function unique(make: () => PlayItem, n: number) {
  const out: PlayItem[] = []
  const seen = new Set<string>()
  let guard = 0
  while (out.length < n && guard < 80) {
    guard += 1
    const it = make()
    if (seen.has(it.id)) continue
    seen.add(it.id)
    out.push(it)
  }
  return out
}

/** 幫每個出題函式標上題型家族名稱 */
export function tagFamilies<T extends Record<string, () => PlayItem>>(fs: T): T {
  return Object.fromEntries(
    Object.entries(fs).map(([name, make]) => [name, () => ({ ...make(), family: name })]),
  ) as T
}
