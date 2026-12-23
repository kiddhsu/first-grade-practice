export const TW_MODE_ORDER = ['meaning', 'speak', 'challenge'] as const
export type TwModeId = (typeof TW_MODE_ORDER)[number]

export type TwModeMeta = {
  id: TwModeId
  path: TwModeId
  tag: string
  title: string
  subtitle: string
}

export const TW_MODE_META: Record<TwModeId, Omit<TwModeMeta, 'id' | 'path'>> = {
  meaning: {
    tag: '意思',
    title: '看圖找一找',
    subtitle: '臺語和圖連一連、點出對的圖',
  },
  speak: {
    tag: '講法',
    title: '生活怎麼說',
    subtitle: '遇到這種情況，臺語要說什麼',
  },
  challenge: {
    tag: '小遊戲',
    title: '主題小遊戲',
    subtitle: '分類箱、照順序排、看圖說臺語',
  },
}

export function getTwModes(): TwModeMeta[] {
  return TW_MODE_ORDER.map((id) => ({
    id,
    path: id,
    ...TW_MODE_META[id],
  }))
}

export function getTwMode(modeId: string): TwModeMeta | undefined {
  if (!TW_MODE_ORDER.includes(modeId as TwModeId)) return undefined
  return getTwModes().find((m) => m.id === modeId)
}

export const TW_MODES_PER_LESSON = TW_MODE_ORDER.length
export const TW_STARS_PER_MODE = 3
