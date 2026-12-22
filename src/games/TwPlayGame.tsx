import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { GameResult } from '../components/GameResult'
import { PlayRunner } from '../components/PlayRunner'
import { getTwLesson } from '../content/taiwanese-jenpin-g1/lessons'
import { buildTwPlayRound } from '../content/tw-play'
import { starsFromCorrect } from '../lib/progress'
import { hasTwAudio, playTw } from '../lib/twAudio'
import { getNextTwModePath } from '../lib/modeNav'
import { getTwMode } from '../lib/twModes'
import { addTwStars, clearTwWrong, getTwLessonProgress, markTwWrong } from '../lib/twProgress'
import { twReviewQuestion } from '../lib/twQuestions'
import { getNextTwLessonPath, isStageCleared, isTwLessonUnlocked } from '../lib/unlock'

/** 連連看、排順序、分類箱點到臺語詞就念（放在元件外，函式才不會每次重建） */
function sayTw(word: string) {
  if (hasTwAudio(word)) playTw(word)
}

/** 閩南語新版玩法：看圖連連看、生活怎麼說、主題小遊戲 */
export function TwPlayGame() {
  const { lessonId = '', modeId = 'meaning' } = useParams()
  const id = Number(lessonId)
  const lesson = getTwLesson(id)
  const mode = getTwMode(modeId)
  const navigate = useNavigate()
  /** 按「再玩一輪」就加一，重新出題 */
  const [nonce, setNonce] = useState(0)
  const round = useMemo(
    () => (lesson && mode ? buildTwPlayRound(lesson, mode.id) : null),
    [lesson, mode?.id, nonce], // eslint-disable-line react-hooks/exhaustive-deps
  )

  if (!lesson || !mode || !round) {
    return (
      <div className="panel empty">
        <p>這一關找不到了。</p>
        <Link className="btn btn-ghost" to="/">
          回首頁
        </Link>
      </div>
    )
  }
  if (!isTwLessonUnlocked(id)) return <Navigate to="/" replace />

  // 錯題本用的題目 id：同一個語詞只記一筆
  const wrongId = (tw: string) => `tw-play-${id}-${tw}`

  return (
    <PlayRunner
      key={`${id}-${mode.id}-${nonce}`}
      title={mode.title}
      backTo={`/tw/${id}`}
      round={round}
      wordVoice={sayTw}
      voiceFor={(item, si) => {
        const step = item.steps[si]
        // 問「這個臺語詞是什麼」：題目一出來就念
        if (/^(tap|mean)-/.test(item.id) && item.wrongTw && hasTwAudio(item.wrongTw.tw)) {
          return { word: item.wrongTw.tw, when: 'before' }
        }
        // 答案是臺語詞（情境、國語換臺語、看圖說臺語）：作答後再念，才不會洩題
        if (step?.kind === 'choice' && /^(scene|say|pic)-/.test(item.id) && hasTwAudio(step.answer)) {
          return { word: step.answer, when: 'after' }
        }
        return null
      }}
      onWrong={(item) => {
        if (!item.wrongTw) return
        const q = twReviewQuestion(item.wrongTw.lessonId, item.wrongTw.tw)
        if (q) markTwWrong({ ...q, id: wrongId(item.wrongTw.tw), lessonId: id, mode: mode.id })
      }}
      onItemDone={(item, allOk) => allOk && item.wrongTw && clearTwWrong(wrongId(item.wrongTw.tw))}
      onFinish={(correct, total) => {
        const stars = starsFromCorrect(correct, total)
        addTwStars(id, mode.id, stars)
        return stars
      }}
      renderResult={(r, learn) => {
        const progress = getTwLessonProgress(id)
        const nextModePath = getNextTwModePath(id, mode.id)
        const nextStagePath = getNextTwLessonPath(id)
        return (
          <GameResult
            stars={r.stars}
            message={`答對 ${r.correct} / ${r.total} 題`}
            onBack={() => navigate(`/tw/${id}`)}
            onRetry={() => setNonce((n) => n + 1)}
            onNextMode={nextModePath ? () => navigate(nextModePath) : undefined}
            stageCleared={isStageCleared(progress.modesDone, progress.modeTotal)}
            onNextStage={nextStagePath ? () => navigate(nextStagePath) : undefined}
          >
            {learn}
          </GameResult>
        )
      }}
    />
  )
}
