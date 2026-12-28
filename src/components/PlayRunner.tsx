import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { PlayItem, PlayRound } from '../content/math-play/types'
import { touchSession } from '../lib/progress'
import { speak } from '../lib/speech'
import { useFx } from '../lib/soundContext'
import { AFTER_OK_DELAY, hasTwAudio, playTw, playTwIntro, stopTw } from '../lib/twAudio'
import { SpeakingChoiceContext, WordVoiceContext } from '../lib/wordVoice'
import { ExamPassage } from './exam/ExamPassage'
import { TokenIconsContext } from './exam/tokenIcons'
import { IconText } from './exam/ExamToken'
import { ExamStepView, ExamVisualView, examAnswerText } from './exam/ExamSteps'
import { OkFeedback, StageMotion, WrongFeedback } from './PlayFeedback'
import { SoundToggle } from './SoundProvider'

type Phase = 'answer' | 'ok' | 'wrong'

type Props = {
  title: string
  backTo: string
  round: PlayRound
  /** 某一步答錯 */
  onWrong?: (item: PlayItem) => void
  /** 一題（所有小步驟）做完；allOk＝整題都對 */
  onItemDone?: (item: PlayItem, allOk: boolean) => void
  /** 一輪結束：回傳星星數 */
  onFinish: (correct: number, total: number) => number
  /** 結果畫面（已附上「這輪我學會了」，放在 children） */
  renderResult: (r: { stars: number; correct: number; total: number }, learn: ReactNode) => ReactNode
  /**
   * 這一步要念的臺語語音（閩南語用）
   * before：題目一出來就念（問的就是這個詞）；after：作答後才念（答案是這個詞，先念會洩題）
   */
  voiceFor?: (item: PlayItem, stepIndex: number) => { word: string; when: 'before' | 'after' } | null
  /** 連連看、排順序、分類箱裡點到一個詞就念（閩南語用）；要是穩定的函式 */
  wordVoice?: (word: string) => void
  /** 題目上方的小字（錯題本：上次錯在哪裡） */
  labelFor?: (item: PlayItem) => string | null
  /** 左上返回按鈕的文字 */
  backLabel?: string
  /** 把題目裡的 emoji 換成圖片（閩南語用） */
  icons?: Record<string, string>
}

/** 國語／閩南語新版玩法共用：一題可有多個小步驟，題目會念給孩子聽 */
export function PlayRunner({
  title,
  backTo,
  round,
  onWrong,
  onItemDone,
  onFinish,
  renderResult,
  voiceFor,
  wordVoice,
  labelFor,
  backLabel = '← 回選單',
  icons,
}: Props) {
  const [ii, setIi] = useState(0)
  const [si, setSi] = useState(0)
  const [phase, setPhase] = useState<Phase>('answer')
  const [result, setResult] = useState<{ stars: number; correct: number; total: number } | null>(null)
  const correct = useRef(0)
  const total = useRef(0)
  const itemWrong = useRef(false)
  const timerRef = useRef<number | null>(null)
  const fx = useFx()
  // 「聽選項」：依序念每個臺語選項，念到的那個亮起來；listenRun 換號就停
  const [speakingChoice, setSpeakingChoice] = useState<string | null>(null)
  const listenRun = useRef(0)
  const stopListen = useCallback(() => {
    listenRun.current += 1
    setSpeakingChoice(null)
    stopTw()
  }, [])
  const listenChoices = async (choices: string[]) => {
    const run = ++listenRun.current
    for (const c of choices) {
      if (listenRun.current !== run) return
      setSpeakingChoice(c)
      const audio = playTw(c)
      await new Promise<void>((done) => {
        if (!audio) return done()
        audio.addEventListener('ended', () => done(), { once: true })
        audio.addEventListener('error', () => done(), { once: true })
        window.setTimeout(done, 4000) // 萬一播放被擋住，也不要卡住
      })
      if (listenRun.current !== run) return
      await new Promise((r) => window.setTimeout(r, 350))
    }
    if (listenRun.current === run) setSpeakingChoice(null)
  }

  useEffect(
    () => () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const item = round.items[ii]
  const step = item?.steps[si]
  const voice = item && step ? (voiceFor?.(item, si) ?? null) : null
  const voiceWord = voice?.word
  const voiceBefore = voice?.when === 'before'
  const answering = phase === 'answer'
  // 換題、作答後就停止念選項
  useEffect(() => stopListen, [item?.id, si, phase, stopListen])
  // 只在「答案是臺語詞」的選擇題（情境、國語換臺語、看圖說臺語）出現；四個選項都念，不會洩題
  const listenable =
    answering &&
    !!wordVoice &&
    voice?.when === 'after' &&
    step?.kind === 'choice' &&
    step.choices.length > 1 &&
    step.choices.every((c) => hasTwAudio(c))
  // 題目出現：問的是臺語詞，就等畫面滑進來再念兩次；孩子一作答，還沒念的就不念了
  useEffect(() => {
    if (!answering) return
    if (voiceWord && voiceBefore) return playTwIntro(voiceWord)
    if (step?.speak) speak(step.speak, 0.75)
  }, [step, voiceWord, voiceBefore, answering])
  // 答對：等「叮！」響完再念一次臺語，把答案和聲音連在一起（答錯不自動念，讓孩子先看正確答案）
  useEffect(() => {
    if (phase !== 'ok' || !voiceWord) return
    const t = window.setTimeout(() => playTw(voiceWord), AFTER_OK_DELAY)
    return () => window.clearTimeout(t)
  }, [phase, voiceWord])

  if (result) {
    return renderResult(
      result,
      round.learn.length > 0 && <div className="play-learn">
        <strong>這輪我學會了</strong>
        <ul>
          {round.learn.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>,
    )
  }
  if (!item || !step) return <div className="panel empty">準備題目中…</div>

  const next = () => {
    if (si + 1 < item.steps.length) {
      setSi(si + 1)
      setPhase('answer')
      return
    }
    onItemDone?.(item, !itemWrong.current)
    itemWrong.current = false
    if (ii + 1 < round.items.length) {
      setIi(ii + 1)
      setSi(0)
      setPhase('answer')
      return
    }
    const stars = onFinish(correct.current, total.current)
    setResult({ stars, correct: correct.current, total: total.current })
  }

  const onAnswer = (ok: boolean) => {
    if (phase !== 'answer') return
    touchSession()
    total.current += 1
    fx.play(ok ? 'ok' : 'wrong')
    if (ok) {
      correct.current += 1
      setPhase('ok')
      // 答對後要念臺語的，多停一下讓孩子聽完
      timerRef.current = window.setTimeout(next, voice ? AFTER_OK_DELAY + 1400 : 900)
    } else {
      itemWrong.current = true
      onWrong?.(item)
      setPhase('wrong')
    }
  }

  return (
    <>
      <div className="top-nav">
        <Link className="chip" to={backTo}>
          {backLabel}
        </Link>
        <SoundToggle />
      </div>
      <header className="brand brand--quiz">
        <h1>{title}</h1>
        <p>
          第 {ii + 1} / {round.items.length} 題
          {item.steps.length > 1 ? `　小題 ${si + 1} / ${item.steps.length}` : ''}
        </p>
      </header>
      <TokenIconsContext.Provider value={icons ?? null}>
      <WordVoiceContext.Provider value={wordVoice ?? null}>
      <StageMotion className="panel game-stage play-stage" key={`${item.id}-${si}`}>
        {labelFor?.(item) && <p className="play-from">{labelFor(item)}</p>}
        {item.passage && <ExamPassage passage={item.passage} highlight={step.highlight} />}
        {item.intro && <p className="play-intro">{item.intro}</p>}
        {step.context && <p className="play-intro">{step.context}</p>}
        <p className="prompt" style={{ whiteSpace: 'pre-line' }}>
          {voice && voiceBefore ? <PromptWithWord prompt={step.prompt} word={voice.word} /> : step.prompt}
        </p>
        {voice && voiceBefore && (
          <div className="actions">
            <button type="button" className="btn btn-sun" onClick={() => playTw(voice.word)}>
              🔊 再聽一次
            </button>
          </div>
        )}
        {step.speak && !(voice && voiceBefore) && (
          <div className="actions">
            <button type="button" className="btn btn-sun" onClick={() => speak(step.speak!, 0.75)}>
              🔊 再聽一次
            </button>
          </div>
        )}
        {'visual' in step && step.visual && <ExamVisualView visual={step.visual} />}
        {listenable && step.kind === 'choice' && (
          <div className="actions">
            <button
              type="button"
              className="btn btn-sun listen-choices"
              aria-label="把每個選項念一遍"
              onClick={() => void listenChoices(step.choices)}
            >
              {speakingChoice ? '🔊 念給你聽…' : '🔊 聽選項'}
            </button>
          </div>
        )}
        <SpeakingChoiceContext.Provider value={speakingChoice}>
          <ExamStepView
            step={step}
            done={phase !== 'answer'}
            result={phase === 'answer' ? null : phase}
            onAnswer={onAnswer}
          />
        </SpeakingChoiceContext.Provider>
        {phase === 'ok' && <OkFeedback />}
        {phase === 'wrong' && (
          <WrongFeedback>
            <p className="exam-wrong__answer">
              正確答案：
              <span style={{ whiteSpace: 'pre-line' }}>
                <IconText text={examAnswerText(step)} />
              </span>
            </p>
            {voice && (
              <button type="button" className="btn btn-sun" onClick={() => playTw(voice.word)}>
                🔊 聽臺語「{voice.word}」
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={next}>
              看懂了，繼續
            </button>
          </WrongFeedback>
        )}
      </StageMotion>
      </WordVoiceContext.Provider>
      </TokenIconsContext.Provider>
    </>
  )
}

/** 題目裡的臺語詞（例如「阿公」）可以點，點了就念 */
function PromptWithWord({ prompt, word }: { prompt: string; word: string }) {
  const mark = `「${word}」`
  const at = prompt.indexOf(mark)
  if (at < 0) return <>{prompt}</>
  return (
    <>
      {prompt.slice(0, at)}「
      <button type="button" className="prompt-word" onClick={() => playTw(word)} aria-label={`聽臺語「${word}」`}>
        {word}
      </button>
      」{prompt.slice(at + mark.length)}
    </>
  )
}
