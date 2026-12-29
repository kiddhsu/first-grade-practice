import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { GameResult } from '../components/GameResult'
import { PlayRunner } from '../components/PlayRunner'
import { getTwLesson } from '../content/taiwanese-jenpin-g1/lessons'
import { buildTwPlayRound } from '../content/tw-play'
import { starsFromCorrect, PASS_STARS } from '../lib/progress'
import { getNextTwMode } from '../lib/modeNav'
import { getTwMode } from '../lib/twModes'
import { addTwStars, getTwLessonProgress, getTwModeStars } from '../lib/twProgress'
import { sayTw, twVoiceFor } from '../lib/twVoice'
import { TW_ICONS } from '../lib/twIcons'
import { clearWrongEntry, recordWrong } from '../lib/wrongBook'
import type { PlayItem } from '../content/math-play/types'
import { getNextTwLessonPath, isStageCleared, isTwLessonUnlocked } from '../lib/unlock'

/** 閩南語新版玩法：看圖找一找、生活怎麼說、主題小遊戲 */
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
        <p>{lesson && !mode ? '這個玩法找不到了。' : '這一課找不到了。'}</p>
        <Link className="btn btn-ghost" to="/">
          回首頁
        </Link>
      </div>
    )
  }
  if (!isTwLessonUnlocked(id)) return <Navigate to="/" replace />

  // 錯題本用的題目 id：同一個語詞只記一筆
  const wrongId = (item: PlayItem) => `tw:${id}:${mode.id}:${item.wrongTw?.tw ?? item.id}`
  const from = `${lesson.title}・${mode.title}`

  return (
    <PlayRunner
      key={`${id}-${mode.id}-${nonce}`}
      title={mode.title}
      backTo={`/tw/${id}`}
      round={round}
      wordVoice={sayTw}
      voiceFor={twVoiceFor}
      icons={TW_ICONS}
      onWrong={(item) => recordWrong({ id: wrongId(item), subject: 'tw', from, item })}
      // 整題都對，才從錯題本拿掉
      onItemDone={(item, allOk) => allOk && clearWrongEntry(wrongId(item))}
      onFinish={(correct, total) => {
        const stars = starsFromCorrect(correct, total)
        addTwStars(id, mode.id, stars)
        return stars
      }}
      renderResult={(r, learn) => {
        const progress = getTwLessonProgress(id)
        const nextMode = getNextTwMode(id, mode.id)
        const nextStagePath = getNextTwLessonPath(id)
        return (
          <GameResult
            passStars={PASS_STARS}
            bestStars={getTwModeStars(id, mode.id).stars}
            stars={r.stars}
            message={`答對 ${r.correct} / ${r.total} 題`}
            onBack={() => navigate(`/tw/${id}`)}
            onRetry={() => setNonce((n) => n + 1)}
            onNextMode={nextMode ? () => navigate(nextMode.path) : undefined}
            nextModeLabel={nextMode ? `前往「${nextMode.title}」` : undefined}
            stageCleared={isStageCleared(progress.modesPassed, progress.modeTotal)}
            onNextStage={nextStagePath ? () => navigate(nextStagePath) : undefined}
          >
            {learn}
          </GameResult>
        )
      }}
    />
  )
}
