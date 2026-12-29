import { useFx } from '../lib/soundContext'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import HanziWriter from 'hanzi-writer'
import { ChoiceGrid } from '../components/ChoiceGrid'
import { GameResult } from '../components/GameResult'
import { getLesson } from '../content/grade1-vol1'
import { charSpeech } from '../lib/charSpeech'
import { addStars, getLessonProgress, getModeBest, starsFromCorrect, touchSession, PASS_STARS } from '../lib/progress'
import { recordWrong, strokeWrongEntry } from '../lib/wrongBook'
import { getNextChineseMode } from '../lib/modeNav'
import { pickN, shuffle, speak } from '../lib/speech'
import { hasTwStrokes, twCharDataLoader } from '../lib/strokeData'
import {
  HINT_AFTER_MISSES,
  HINT_REPLAY_MS,
  STROKE_HIGHLIGHT_SPEED,
  mistakeReason,
  revealWriter,
} from '../lib/strokeHint'
import {
  getNextChineseLessonPath,
  isChineseLessonUnlocked,
  isStageCleared,
} from '../lib/unlock'

type Phase = 'loading' | 'demo' | 'write' | 'word'

/** 每個字最多 2 分：一筆都沒寫錯 1 分、組詞答對 1 分 */
const POINTS_PER_CHAR = 2

export function StrokeGame() {
  const { lessonId = '1' } = useParams()
  const id = Number(lessonId)
  const lesson = getLesson(id)
  const navigate = useNavigate()
  const hostRef = useRef<HTMLDivElement>(null)
  const writerRef = useRef<HanziWriter | null>(null)
  const genRef = useRef(0)
  /** 標準筆畫的中心線：寫錯時判斷是不是描歪了 */
  const mediansRef = useRef<number[][][]>([])
  /** 提示那一筆的重播計時器 */
  const replayRef = useRef<number | null>(null)
  const stopReplay = () => {
    if (replayRef.current != null) window.clearInterval(replayRef.current)
    replayRef.current = null
  }

  const [queue, setQueue] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const fx = useFx()
  const [score, setScore] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [done, setDone] = useState(false)
  const [phase, setPhase] = useState<Phase>('loading')
  const [status, setStatus] = useState('準備中…')
  const [fallback, setFallback] = useState(false)
  /** 寫完後的組詞題 */
  const [word, setWord] = useState<{ answer: string; choices: string[] } | null>(null)
  const [wordResult, setWordResult] = useState<'ok' | 'wrong' | null>(null)
  /** 這個字有一部分是部首（寫完後會變藍色），要在字下面說明 */
  const [radicalPart, setRadicalPart] = useState(false)
  /** 再玩一輪：重新抽字 */
  const [round, setRound] = useState(0)
  const writePoint = useRef(0)

  useEffect(() => {
    if (!lesson) return
    setQueue(pickN(lesson.writingChars.map((c) => c.char), 5))
    setIndex(0)
    setScore(0)
    setMistakes(0)
    setDone(false)
    setWord(null)
    setWordResult(null)
  }, [lesson, round])

  const current = queue[index]
  const entry = lesson?.writingChars.find((c) => c.char === current)

  const advance = (gained: number) => {
    setWord(null)
    setWordResult(null)
    // 換字放在更新分數的外面：React 可能會重複執行 setState 的函式，放在裡面會一次跳兩個字
    const next = score + gained
    setScore(next)
    window.setTimeout(() => {
      if (index + 1 >= queue.length) {
        addStars(id, 'stroke', starsFromCorrect(next, queue.length * POINTS_PER_CHAR))
        setDone(true)
      } else {
        setIndex((i) => i + 1)
      }
    }, 700)
  }

  /** 寫完字：出一題「這個字可以組成哪個詞」 */
  const askWord = (char: string, wrote: number) => {
    writePoint.current = wrote
    const e = lesson?.writingChars.find((c) => c.char === char)
    const answer = e ? pickN(e.words, 1)[0] : undefined
    const others = pickN(
      [...new Set((lesson?.writingChars ?? []).filter((c) => c.char !== char).flatMap((c) => c.words))].filter(
        (w) => !w.includes(char),
      ),
      3,
    )
    if (!answer || others.length < 3) {
      advance(wrote + 1)
      return
    }
    setPhase('word')
    setStatus(`寫完了！「${char}」可以組成哪一個詞語？`)
    setWord({ answer, choices: shuffle([answer, ...others]) })
  }

  const startQuiz = (writer: HanziWriter, char: string, gen: number) => {
    if (gen !== genRef.current) return
    setPhase('write')
    stopReplay()
    setStatus('輪到你了！用手指在格子裡一筆一筆描')
    writer.hideCharacter()
    writer.showOutline()
    writer.quiz({
      showHintAfterMisses: HINT_AFTER_MISSES,
      onMistake: (d) => {
        if (gen !== genRef.current) return
        setMistakes((m) => m + 1)
        if (d.mistakesOnStroke >= HINT_AFTER_MISSES) {
          // 描紅手滑很常見：同一筆錯到出現提示才記進錯題本
          if (d.mistakesOnStroke === HINT_AFTER_MISSES) recordWrong(strokeWrongEntry(char))
          setStatus('看發亮的那一筆，照著描')
          // 寫錯當下 hanzi-writer 會亮一次；之後持續重播，直到這一筆描對
          if (replayRef.current == null) {
            replayRef.current = window.setInterval(() => {
              if (gen === genRef.current) writer.highlightStroke(d.strokeNum)
            }, HINT_REPLAY_MS)
          }
          return
        }
        const why = mistakeReason(d, mediansRef.current[d.strokeNum])
        setStatus(
          why.kind === 'backwards'
            ? '這一筆描反了，從另一頭開始描'
            : why.kind === 'offset'
              ? `筆畫對了，照著淡藍色的字描，往${why.dir}一點`
              : '筆順不對，從這一筆再試',
        )
      },
      onCorrectStroke: () => {
        if (gen !== genRef.current) return
        touchSession()
        stopReplay()
        setStatus('很好，繼續下一筆')
      },
      onComplete: (result) => {
        if (gen !== genRef.current) return
        stopReplay()
        askWord(char, result.totalMistakes === 0 ? 1 : 0)
      },
    })
  }

  const playDemoThenQuiz = (writer: HanziWriter, char: string, gen: number) => {
    if (gen !== genRef.current) return
    setPhase('demo')
    setStatus('先看一遍筆順…看完就可以自己寫')
    stopReplay()
    writer.cancelQuiz()
    writer.showOutline()
    writer.animateCharacter({
      onComplete: () => startQuiz(writer, char, gen),
    })
  }

  useEffect(() => {
    if (!current || !hostRef.current || done) return

    const gen = ++genRef.current
    const host = hostRef.current
    host.innerHTML = ''
    setFallback(false)
    setRadicalPart(false)
    setPhase('loading')
    setStatus('載入筆順中…')
    speak(charSpeech(current), 0.65)

    const showFallback = () => {
      if (gen !== genRef.current) return
      host.innerHTML = ''
      setFallback(true)
      setPhase('write')
      setStatus('這個字暫時只能看注音練習')
    }

    // 只用台灣教育部標準筆順；沒有資料的字不顯示其他寫法
    if (!hasTwStrokes(current)) {
      showFallback()
      return () => {
        genRef.current += 1
      }
    }

    let writer: HanziWriter
    try {
      // 照外框實際寬度建立（平板上外框比較大），留白和筆畫粗細等比例放大
      const size = Math.round(host.clientWidth) || 280
      writer = HanziWriter.create(host, current, {
        width: size,
        height: size,
        padding: Math.round(size * 0.07),
        strokeColor: '#243447',
        radicalColor: '#3aa0ff',
        outlineColor: '#d7eaff',
        drawingColor: '#3dce9a',
        // 提示那一筆用橘色：預設淡紫色疊在淡藍字框上幾乎看不出來（和期末考手寫同色）
        highlightColor: '#ffb347',
        drawingWidth: Math.round(size * 0.1),
        showCharacter: false,
        showOutline: true,
        strokeAnimationSpeed: 0.55,
        delayBetweenStrokes: 500,
        strokeHighlightSpeed: STROKE_HIGHLIGHT_SPEED,
        // 順便留下標準筆畫的中心線，寫錯時用來判斷是不是描歪了
        charDataLoader: (c, onComplete, onError) =>
          twCharDataLoader(
            c,
            (data) => {
              const d = data as { medians?: number[][][]; radStrokes?: number[]; strokes?: unknown[] }
              mediansRef.current = d.medians ?? []
              // 整個字就是部首（例如「手」）時不另外說明
              const rad = d.radStrokes?.length ?? 0
              if (gen === genRef.current) setRadicalPart(rad > 0 && rad < (d.strokes?.length ?? 0))
              onComplete(data)
            },
            onError,
          ),
        // 例如離線又還沒快取到這個字
        onLoadCharDataError: showFallback,
      })
      writerRef.current = writer
      revealWriter(host)
      playDemoThenQuiz(writer, current, gen)
    } catch {
      showFallback()
    }

    return () => {
      genRef.current += 1
      stopReplay()
      writerRef.current?.cancelQuiz()
      writerRef.current = null
    }
    // 刻意不依賴 score，避免寫完一筆就重掛載把描寫清掉
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, done, id])

  if (!lesson) {
    return (
      <div className="panel empty">
        <p>這一課找不到了。</p>
        <Link to="/">回首頁</Link>
      </div>
    )
  }

  if (!isChineseLessonUnlocked(id)) {
    return <Navigate to="/" replace />
  }

  if (done) {
    const stars = starsFromCorrect(score, queue.length * POINTS_PER_CHAR)
    const progress = getLessonProgress(id)
    const stageCleared = isStageCleared(progress.modesPassed, progress.modeTotal)
    const nextMode = getNextChineseMode(id, 'stroke')
    const nextStagePath = getNextChineseLessonPath(id)
    return (
      <GameResult
        passStars={PASS_STARS}
        bestStars={getModeBest(id, 'stroke')}
        stars={stars}
        message={`得到 ${score} / ${queue.length * POINTS_PER_CHAR} 分，筆順失誤 ${mistakes} 次`}
        onBack={() => navigate(`/lesson/${id}`)}
        onRetry={() => setRound((r) => r + 1)}
        onNextMode={nextMode ? () => navigate(nextMode.path) : undefined}
        nextModeLabel={nextMode ? `前往「${nextMode.title}」` : undefined}
        stageCleared={stageCleared}
        onNextStage={nextStagePath ? () => navigate(nextStagePath) : undefined}
      />
    )
  }

  return (
    <>
      <div className="top-nav">
        <Link className="chip" to={`/lesson/${id}`}>
          ← 回選單
        </Link>
      </div>
      <header className="brand brand--quiz">
        <h1>筆順田字格</h1>
        <p>
          {index + 1} / {queue.length || 1}　用手指寫一寫
        </p>
      </header>
      <div className="panel game-stage">
        <div className="prompt">
          <span className="big-char">{current}</span>
          <div className="zhuyin">{entry?.zhuyin}</div>
        </div>
        <div
          className={`writer-wrap${phase === 'write' ? ' writer-wrap--active' : ''}`}
          ref={hostRef}
        />
        {fallback && (
          <p className="muted" style={{ textAlign: 'center' }}>
            請用手指在空中書空，或看注音記住這個字。
          </p>
        )}
        <div className="actions">
          {phase === 'demo' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const writer = writerRef.current
                if (!writer || !current) return
                writer.cancelQuiz()
                startQuiz(writer, current, genRef.current)
              }}
            >
              跳過，開始描寫
            </button>
          )}
          {/* 組詞題時不能重看筆順：會清掉組詞題、整個字要重寫 */}
          {phase !== 'word' && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                const writer = writerRef.current
                if (!writer || !current) return
                playDemoThenQuiz(writer, current, genRef.current)
              }}
            >
              再看筆順
            </button>
          )}
          <button
            type="button"
            className="btn btn-sun"
            onClick={() => current && speak(charSpeech(current, entry?.zhuyin), 0.65)}
          >
            聽讀音
          </button>
          {fallback && phase !== 'word' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => current && askWord(current, 1)}
            >
              看過了，下一個
            </button>
          )}
        </div>
        <div className={`feedback ${phase === 'write' ? 'ok' : ''}`}>{status}</div>
        {phase === 'word' && radicalPart && entry?.radical && (
          <p className="stroke-radical-note">
            藍色的部分是部首，這個字屬於「{entry.radical}」部
          </p>
        )}
        {phase === 'word' && word && current && (
          <div className="stroke-word">
            <ChoiceGrid
              choices={word.choices}
              roundKey={`${index}-${current}`}
              locked={wordResult !== null}
              isCorrect={(c) => c === word.answer}
              onPick={(_c, ok) => {
                fx.play(ok ? 'ok' : 'wrong')
                setWordResult(ok ? 'ok' : 'wrong')
                if (ok) {
                  speak(word.answer, 0.75)
                  setStatus('答對了！')
                  advance(writePoint.current + 1)
                } else {
                  recordWrong({
                    id: `word:${current}`,
                    subject: 'chinese',
                    from: '筆順田字格・組詞',
                    item: {
                      id: `word-${current}`,
                      steps: [
                        {
                          kind: 'choice',
                          prompt: `「${current}」可以組成哪一個詞語？`,
                          speak: current,
                          choices: word.choices,
                          answer: word.answer,
                        },
                      ],
                    },
                  })
                  setStatus(`正確答案是「${word.answer}」`)
                }
              }}
            />
            {wordResult === 'wrong' && (
              <div className="actions">
                <button type="button" className="btn btn-primary" onClick={() => advance(writePoint.current)}>
                  看懂了，下一個字
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}
