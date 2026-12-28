import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GameResult } from '../components/GameResult'
import { PlayRunner } from '../components/PlayRunner'
import { lessons } from '../content/grade1-vol1'
import { mathUnits } from '../content/math-hanlin-g1/units'
import type { PlayItem } from '../content/math-play/types'
import { twLessons } from '../content/taiwanese-jenpin-g1/lessons'
import { getMathUnitProgress } from '../lib/mathProgress'
import { getLessonProgress, starsFromCorrect } from '../lib/progress'
import { pickN } from '../lib/speech'
import { getTwLessonProgress } from '../lib/twProgress'
import { sayTw, twVoiceFor } from '../lib/twVoice'
import { TW_ICONS } from '../lib/twIcons'
import { getChineseUnlockMap, getMathUnlockMap, getTwUnlockMap } from '../lib/unlock'
import { clearWrongEntry, getWrongBook, replayItem, wrongCount } from '../lib/wrongBook'
import type { WrongSubject } from '../types'

/** 一輪練幾題 */
const ROUND_SIZE = 5

/** 沒有錯題時，帶孩子去第一個還沒練完的課／單元 */
function nextToPractice(subject: WrongSubject): { title: string; path: string } | null {
  if (subject === 'chinese') {
    const open = getChineseUnlockMap()
    const l = lessons.find((x) => {
      const p = getLessonProgress(x.lessonId)
      return open[x.lessonId] && p.modesPassed < p.modeTotal
    })
    return l ? { title: l.title, path: `/lesson/${l.lessonId}` } : null
  }
  if (subject === 'math') {
    const open = getMathUnlockMap()
    const u = mathUnits.find((x) => {
      const p = getMathUnitProgress(x.unitId)
      return open[x.unitId] && p.modesPassed < p.modeTotal
    })
    return u ? { title: u.title, path: `/math/${u.unitId}` } : null
  }
  const open = getTwUnlockMap()
  const l = twLessons.find((x) => {
    const p = getTwLessonProgress(x.lessonId)
    return open[x.lessonId] && p.modesPassed < p.modeTotal
  })
  return l ? { title: l.title, path: `/tw/${l.lessonId}` } : null
}

/** 錯題本：答錯的題目原題再做一次，做對就拿掉 */
export function WrongBook({ subject }: { subject: WrongSubject }) {
  const navigate = useNavigate()
  /** 按「再練一輪」就加一，重新抽題 */
  const [nonce, setNonce] = useState(0)
  const { round, idOf, fromOf } = useMemo(() => {
    const picked = pickN(getWrongBook(subject), ROUND_SIZE)
    const idOf = new Map<PlayItem, string>()
    const fromOf = new Map<PlayItem, string>()
    const items = picked.map((e) => {
      // 同一題可能在不同輪重複用到同一個物件，複製一份當這輪的 key
      const item = { ...replayItem(e) }
      idOf.set(item, e.id)
      fromOf.set(item, e.from)
      return item
    })
    return { round: { items, learn: [] }, idOf, fromOf }
    // nonce：沒在裡面用到，但「再練一輪」要靠它重新抽題
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, nonce])

  if (!round.items.length) {
    const next = nextToPractice(subject)
    return (
      <>
        <div className="top-nav">
          <Link className="chip" to="/">
            ← 回首頁
          </Link>
        </div>
        <header className="brand brand--quiz">
          <h1>錯題本</h1>
        </header>
        <div className="panel empty wrong-book-empty">
          <p className="prompt">沒有錯題，太棒了！</p>
          <p className="muted">練習時答錯的題目會自動收進這裡，再做一次答對就拿掉。</p>
          {next && (
            <Link className="btn btn-primary" to={next.path}>
              去練「{next.title}」
            </Link>
          )}
          <Link className="btn btn-ghost" to="/">
            回首頁
          </Link>
        </div>
      </>
    )
  }

  return (
    <PlayRunner
      key={nonce}
      title="錯題本"
      backTo="/"
      backLabel="← 回首頁"
      round={round}
      labelFor={(item) => (fromOf.has(item) ? `上次錯在：${fromOf.get(item)}` : null)}
      voiceFor={subject === 'tw' ? twVoiceFor : undefined}
      wordVoice={subject === 'tw' ? sayTw : undefined}
      icons={subject === 'tw' ? TW_ICONS : undefined}
      // 整題都對才拿掉；又錯了就留在錯題本
      onItemDone={(item, allOk) => {
        const id = idOf.get(item)
        if (allOk && id) clearWrongEntry(id)
      }}
      onFinish={(correct, total) => starsFromCorrect(correct, total)}
      renderResult={(r) => {
        const left = wrongCount(subject)
        return (
          <GameResult
            stars={r.stars}
            message={
              left > 0
                ? `答對 ${r.correct} / ${r.total} 題，錯題本還有 ${left} 題`
                : `答對 ${r.correct} / ${r.total} 題，錯題全部清光了！`
            }
            onBack={() => navigate('/')}
            backLabel="回首頁"
            onRetry={left > 0 ? () => setNonce((n) => n + 1) : undefined}
            retryFirst={left > 0}
          />
        )
      }}
    />
  )
}
