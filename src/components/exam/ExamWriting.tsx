import HanziWriter from 'hanzi-writer'
import { useEffect, useRef, useState } from 'react'
import {
  HINT_AFTER_MISSES,
  HINT_REPLAY_MS,
  STROKE_HIGHLIGHT_SPEED,
  mistakeReason,
  revealWriter,
} from '../../lib/strokeHint'
import { hasTwStrokes, twCharDataLoader } from '../../lib/strokeData'

/** 同一筆錯這麼多次就提示；被提示過的字算錯 */
const HINT_AFTER = HINT_AFTER_MISSES

/**
 * 位置容許度（hanzi-writer 預設 1）：一年級常把字寫偏、寫小，
 * 放寬到 1.5 讓「筆順對、位置略偏」也能過；形狀、方向、筆順照樣檢查
 */
const LENIENCY = 1.5

type WriteProps = {
  char: string
  done: boolean
  result: 'ok' | 'wrong' | null
  /** false：模擬考，答錯也不秀出正確寫法 */
  reveal: boolean
  onAnswer: (ok: boolean, given: string) => void
}

/**
 * 看注音寫國字：在田字格裡憑記憶寫（不給外框、不先示範）
 * 用台灣教育部標準筆順判斷；寫錯 3 次才提示那一筆，被提示過就算這格錯
 */
export function WriteStep({ char, done, result, reveal, onAnswer }: WriteProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const writerRef = useRef<HanziWriter | null>(null)
  const worstRef = useRef(0)
  const answeredRef = useRef(false)
  const mediansRef = useRef<number[][][]>([])
  const replayRef = useRef<number | null>(null)
  const onAnswerRef = useRef(onAnswer)
  const [hint, setHint] = useState('用手指在格子裡，一筆一筆寫出來')
  const [failed, setFailed] = useState(!hasTwStrokes(char))

  useEffect(() => {
    onAnswerRef.current = onAnswer
  }, [onAnswer])

  const stopReplay = () => {
    if (replayRef.current != null) window.clearInterval(replayRef.current)
    replayRef.current = null
  }

  const finish = (ok: boolean, given: string) => {
    if (answeredRef.current) return
    answeredRef.current = true
    onAnswerRef.current(ok, given)
  }

  useEffect(() => {
    const host = hostRef.current
    if (!host || !hasTwStrokes(char)) return
    host.innerHTML = ''
    worstRef.current = 0
    answeredRef.current = false
    // 照外框實際寬度建立（平板上外框比較大），留白和筆畫粗細等比例放大
    const size = Math.round(host.clientWidth) || 240
    const writer = HanziWriter.create(host, char, {
      width: size,
      height: size,
      padding: Math.round(size * 0.075),
      showCharacter: false,
      showOutline: false,
      strokeColor: '#243447',
      outlineColor: '#d7eaff',
      drawingColor: '#3dce9a',
      highlightColor: '#ffb347',
      strokeHighlightSpeed: STROKE_HIGHLIGHT_SPEED,
      drawingWidth: Math.round(size * 0.108),
      strokeAnimationSpeed: 0.8,
      delayBetweenStrokes: 250,
      // 順便留下標準筆畫的中心線，寫錯時用來判斷是不是位置偏了
      charDataLoader: (c, onComplete, onError) =>
        twCharDataLoader(
          c,
          (data) => {
            mediansRef.current = (data as { medians?: number[][][] }).medians ?? []
            onComplete(data)
          },
          onError,
        ),
      onLoadCharDataError: () => setFailed(true),
    })
    writerRef.current = writer
    revealWriter(host)
    writer.quiz({
      showHintAfterMisses: HINT_AFTER,
      leniency: LENIENCY,
      onMistake: (d) => {
        worstRef.current = Math.max(worstRef.current, d.mistakesOnStroke)
        if (d.mistakesOnStroke >= HINT_AFTER) {
          setHint('看發亮的那一筆，照著寫')
          // 寫錯當下 hanzi-writer 會亮一次；之後持續重播，直到這一筆寫對
          if (replayRef.current == null) {
            replayRef.current = window.setInterval(() => writer.highlightStroke(d.strokeNum), HINT_REPLAY_MS)
          }
          return
        }
        const why = mistakeReason(d, mediansRef.current[d.strokeNum])
        setHint(
          why.kind === 'backwards'
            ? '這一筆寫反了，從另一頭開始寫'
            : why.kind === 'offset'
              ? `這一筆寫對了，位置往${why.dir}一點`
              : '這一筆不對，再想一想',
        )
      },
      onCorrectStroke: () => {
        stopReplay()
        setHint('很好，繼續寫下一筆')
      },
      onComplete: () => {
        stopReplay()
        const ok = worstRef.current < HINT_AFTER
        finish(ok, ok ? `寫出「${char}」` : `看了提示才寫出「${char}」`)
      },
    })
    return () => {
      stopReplay()
      writer.cancelQuiz()
      writerRef.current = null
    }
    // finish 只用 ref，換字時才重建
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [char])

  // 練習模式寫錯：秀出正確寫法（播一次筆順）
  useEffect(() => {
    const writer = writerRef.current
    if (!writer || result !== 'wrong' || !reveal) return
    stopReplay()
    writer.cancelQuiz()
    writer.hideCharacter()
    writer.animateCharacter()
  }, [result, reveal])

  if (failed) {
    return (
      <div className="exam-input">
        <p className="feedback">這個字暫時不能手寫，請直接選「不會寫」跳過。</p>
        <button type="button" className="btn btn-ghost" disabled={done} onClick={() => finish(false, '沒有寫')}>
          不會寫
        </button>
      </div>
    )
  }

  return (
    <div className="exam-input exam-write">
      <div className={`writer-wrap${done ? '' : ' writer-wrap--active'}`} ref={hostRef} />
      {!done && <p className="muted exam-write__hint">{hint}</p>}
      {!done && (
        <button
          type="button"
          className="btn btn-ghost exam-write__skip"
          onClick={() => {
            stopReplay()
            writerRef.current?.cancelQuiz()
            finish(false, '不會寫')
          }}
        >
          不會寫
        </button>
      )}
    </div>
  )
}

/**
 * 放大的一個字（田字格）：問筆畫數、第一筆時用
 * revealed（答完、而且不是模擬考）時播一次筆順，讓孩子對答案
 */
export function BigChar({ char, revealed }: { char: string; revealed: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const writerRef = useRef<HanziWriter | null>(null)
  const tw = hasTwStrokes(char)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !tw) return
    host.innerHTML = ''
    const size = Math.round(host.clientWidth) || 170
    writerRef.current = HanziWriter.create(host, char, {
      width: size,
      height: size,
      padding: Math.round(size * 0.08),
      showCharacter: true,
      showOutline: true,
      strokeColor: '#243447',
      outlineColor: '#d7eaff',
      strokeAnimationSpeed: 0.9,
      delayBetweenStrokes: 300,
      charDataLoader: twCharDataLoader,
    })
    return () => {
      writerRef.current = null
    }
  }, [char, tw])

  useEffect(() => {
    if (revealed) writerRef.current?.animateCharacter()
  }, [revealed])

  if (!tw) {
    return (
      <div className="writer-wrap exam-bigchar exam-bigchar--text" role="img" aria-label={char}>
        {char}
      </div>
    )
  }
  return <div className="writer-wrap exam-bigchar" ref={hostRef} role="img" aria-label={char} />
}
