import HanziWriter from 'hanzi-writer'
import { useEffect, useRef, useState } from 'react'
import { markWrong } from '../../lib/progress'
import { hasTwStrokes, twCharDataLoader } from '../../lib/strokeData'

/** 同一筆錯這麼多次就提示；被提示過的字算錯 */
const HINT_AFTER = 3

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
  const onAnswerRef = useRef(onAnswer)
  const [hint, setHint] = useState('用手指在格子裡，一筆一筆寫出來')
  const [failed, setFailed] = useState(!hasTwStrokes(char))

  useEffect(() => {
    onAnswerRef.current = onAnswer
  }, [onAnswer])

  const finish = (ok: boolean, given: string) => {
    if (answeredRef.current) return
    answeredRef.current = true
    if (!ok) markWrong(char)
    onAnswerRef.current(ok, given)
  }

  useEffect(() => {
    const host = hostRef.current
    if (!host || !hasTwStrokes(char)) return
    host.innerHTML = ''
    worstRef.current = 0
    answeredRef.current = false
    const writer = HanziWriter.create(host, char, {
      width: 240,
      height: 240,
      padding: 18,
      showCharacter: false,
      showOutline: false,
      strokeColor: '#243447',
      outlineColor: '#d7eaff',
      drawingColor: '#3dce9a',
      highlightColor: '#ffb347',
      drawingWidth: 26,
      strokeAnimationSpeed: 0.8,
      delayBetweenStrokes: 250,
      charDataLoader: twCharDataLoader,
      onLoadCharDataError: () => setFailed(true),
    })
    writerRef.current = writer
    writer.quiz({
      showHintAfterMisses: HINT_AFTER,
      onMistake: (d) => {
        worstRef.current = Math.max(worstRef.current, d.mistakesOnStroke)
        setHint(d.mistakesOnStroke >= HINT_AFTER ? '看發亮的那一筆，照著寫' : '這一筆不對，再想一想')
      },
      onCorrectStroke: () => setHint('很好，繼續寫下一筆'),
      onComplete: () => {
        const ok = worstRef.current < HINT_AFTER
        finish(ok, ok ? `寫出「${char}」` : `看了提示才寫出「${char}」`)
      },
    })
    return () => {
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
    writerRef.current = HanziWriter.create(host, char, {
      width: 170,
      height: 170,
      padding: 14,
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
      <div className="writer-wrap exam-bigchar exam-bigchar--text" aria-label={char}>
        {char}
      </div>
    )
  }
  return <div className="writer-wrap exam-bigchar" ref={hostRef} aria-label={char} />
}
