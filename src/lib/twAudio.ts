import { TW_AUDIO } from '../content/taiwanese-jenpin-g1/audio.generated'

/** 這個臺語語詞有沒有預先產生的語音 */
export function hasTwAudio(tw: string) {
  return tw in TW_AUDIO
}

let current: HTMLAudioElement | null = null

/**
 * 念臺語語詞（音檔在 public/audio/tw，由 scripts/make-tw-audio.mjs 產生）
 * rate：播放速度，小於 1 比較慢（瀏覽器會保持原本的音高）
 * 回傳音檔，可以等它念完（ended）
 */
export function playTw(tw: string, rate = 1): HTMLAudioElement | null {
  const file = TW_AUDIO[tw]
  if (!file || typeof Audio === 'undefined') return null
  // 先停掉國語朗讀和上一個臺語音檔，聲音才不會疊在一起
  window.speechSynthesis?.cancel()
  current?.pause()
  const audio = new Audio(`${import.meta.env.BASE_URL}audio/tw/${file}`)
  audio.playbackRate = rate
  current = audio
  // 瀏覽器不允許自動播放時（還沒點過畫面）就安靜略過，孩子可以按「再聽一次」
  audio.play().catch(() => {})
  return audio
}

/** 停掉正在念的臺語 */
export function stopTw() {
  current?.pause()
  current = null
}

/** 題目出現時：等畫面滑進來再念，念完隔一下再慢慢念一次 */
const INTRO_DELAY = 800
const REPEAT_GAP = 1500
const REPEAT_RATE = 0.85

/**
 * 教讀：「阿公……阿公」
 * 回傳取消函式：孩子開始作答、換題時呼叫，還沒念的就不念了
 */
export function playTwIntro(tw: string): () => void {
  let cancelled = false
  let timer = window.setTimeout(() => {
    if (cancelled) return
    const first = playTw(tw)
    if (!first) return
    first.addEventListener(
      'ended',
      () => {
        if (cancelled) return
        timer = window.setTimeout(() => {
          if (!cancelled) playTw(tw, REPEAT_RATE)
        }, REPEAT_GAP)
      },
      { once: true },
    )
  }, INTRO_DELAY)
  return () => {
    cancelled = true
    window.clearTimeout(timer)
  }
}

/** 答對後：等「叮！」響完再念一次，把答案和聲音連在一起 */
export const AFTER_OK_DELAY = 600
