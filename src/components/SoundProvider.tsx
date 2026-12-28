import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import useSound from 'use-sound'
import { SoundContext, type SoundName } from '../lib/soundContext'

const MUTE_KEY = 'fgc-sound-muted'
const url = (name: SoundName) => `${import.meta.env.BASE_URL}sounds/${name}.wav`

/** 全站音效：音效檔在 public/sounds（由 scripts/make-sounds.mjs 合成），可靜音並記住選擇 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === '1'
    } catch {
      return false
    }
  })
  const opts = { volume: 0.5, soundEnabled: !muted, interrupt: true }
  const [ok] = useSound(url('ok'), opts)
  const [wrong] = useSound(url('wrong'), { ...opts, volume: 0.4 })
  const [star] = useSound(url('star'), opts)
  const [drop] = useSound(url('drop'), { ...opts, volume: 0.35 })
  const [tap] = useSound(url('tap'), { ...opts, volume: 0.3 })

  // 播放函式每次 render 都可能換新，用 ref 拿最新的，play 本身保持不變
  const fns = useRef({ ok, wrong, star, drop, tap })
  fns.current = { ok, wrong, star, drop, tap }
  const play = useCallback((name: SoundName) => fns.current[name]?.(), [])

  const toggle = useCallback(() => {
    setMuted((m) => {
      try {
        localStorage.setItem(MUTE_KEY, m ? '0' : '1')
      } catch {
        /* 不能存也沒關係 */
      }
      return !m
    })
  }, [])

  const value = useMemo(() => ({ play, muted, toggle }), [play, muted, toggle])
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

/** 上方導覽列的音效開關 */
export function SoundToggle() {
  return (
    <SoundContext.Consumer>
      {({ muted, toggle }) => (
        <button
          type="button"
          className="chip top-nav__end"
          aria-pressed={!muted}
          aria-label={muted ? '打開音效（朗讀不受影響）' : '關掉音效（朗讀不受影響）'}
          onClick={toggle}
        >
          {muted ? '🔕 音效關' : '🔊 音效'}
        </button>
      )}
    </SoundContext.Consumer>
  )
}
