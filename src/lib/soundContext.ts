import { createContext, useContext } from 'react'

export type SoundName = 'ok' | 'wrong' | 'star' | 'drop' | 'tap'

export type SoundApi = {
  play: (name: SoundName) => void
  muted: boolean
  toggle: () => void
}

export const SoundContext = createContext<SoundApi>({
  play: () => {},
  muted: true,
  toggle: () => {},
})

/** 播放遊戲音效（靜音時不會出聲） */
export function useFx() {
  return useContext(SoundContext)
}
