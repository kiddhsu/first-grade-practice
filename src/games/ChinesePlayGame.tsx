import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { GameResult } from '../components/GameResult'
import { PlayRunner } from '../components/PlayRunner'
import { buildChineseRound, type ChinesePlayMode } from '../content/chinese-play'
import { getLesson } from '../content/grade1-vol1'
import { MODE_META } from '../lib/modes'
import { getNextChineseMode } from '../lib/modeNav'
import { addStars, getLessonProgress, getModeBest, starsFromCorrect, PASS_STARS } from '../lib/progress'
import { clearWrongEntry, recordWrong } from '../lib/wrongBook'
import type { PlayItem } from '../content/math-play/types'
import { getNextChineseLessonPath, isChineseLessonUnlocked, isStageCleared } from '../lib/unlock'

/** 國語新版玩法：字詞小偵探、部首分類箱、標點偵探、句型拼拼 */
export function ChinesePlayGame({ mode }: { mode: ChinesePlayMode }) {
  const { lessonId = '1' } = useParams()
  const id = Number(lessonId)
  const lesson = getLesson(id)
  const navigate = useNavigate()
  /** 按「再玩一輪」就加一，重新出題 */
  const [nonce, setNonce] = useState(0)
  const round = useMemo(
    () => (lesson ? buildChineseRound(lesson, mode) : null),
    [lesson, mode, nonce], // eslint-disable-line react-hooks/exhaustive-deps
  )

  if (!lesson || !round) {
    return (
      <div className="panel empty">
        <p>這一課找不到了。</p>
        <Link className="btn btn-ghost" to="/">
          回首頁
        </Link>
      </div>
    )
  }
  if (!isChineseLessonUnlocked(id)) return <Navigate to="/" replace />

  // 錯題本：答錯哪一題就記哪一題
  const wrongId = (item: PlayItem) => `cn:${id}:${mode}:${item.id}`
  const from = `${lesson.title}・${MODE_META[mode].title}`

  return (
    <PlayRunner
      key={`${id}-${mode}-${nonce}`}
      title={MODE_META[mode].title}
      backTo={`/lesson/${id}`}
      round={round}
      onWrong={(item) => recordWrong({ id: wrongId(item), subject: 'chinese', from, item })}
      // 整題都對，才從錯題本拿掉
      onItemDone={(item, allOk) => allOk && clearWrongEntry(wrongId(item))}
      onFinish={(correct, total) => {
        const stars = starsFromCorrect(correct, total)
        addStars(id, mode, stars)
        return stars
      }}
      renderResult={(r, learn) => {
        const progress = getLessonProgress(id)
        const nextMode = getNextChineseMode(id, mode)
        const nextStagePath = getNextChineseLessonPath(id)
        return (
          <GameResult
            passStars={PASS_STARS}
            bestStars={getModeBest(id, mode)}
            stars={r.stars}
            message={`答對 ${r.correct} / ${r.total} 題`}
            onBack={() => navigate(`/lesson/${id}`)}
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
