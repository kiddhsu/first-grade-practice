import { useEffect, useState } from 'react'
import { wrongCount } from '../lib/wrongBook'
import type { WrongSubject } from '../types'
import { Link } from 'react-router-dom'
import { LessonCardLink } from '../components/LessonCardLink'
import { MathUnitProgress } from '../components/MathUnitProgress'
import { ModeProgress } from '../components/ModeProgress'
import { TwLessonProgress } from '../components/TwLessonProgress'
import { useVersionPeek } from '../components/VersionPeek'
import { useAuthProfile } from '../context/AuthProfileContext'
import { examCountdownLabel, examEventPhase } from '../content/exam/event'
import type { ExamDef } from '../content/exam/types'
import { examPath, homeExams } from '../content/exams'
import { ExamBadge } from '../components/exam/ExamBadge'
import { getExamOverall, hasExamBadge } from '../lib/examProgress'
import { lessons } from '../content/grade1-vol1'
import { mathUnits } from '../content/math-hanlin-g1/units'
import { twLessons } from '../content/taiwanese-jenpin-g1/lessons'
import { getLessonProgress } from '../lib/progress'
import { getMathUnitProgress } from '../lib/mathProgress'
import { getTwLessonProgress } from '../lib/twProgress'
import {
  getChineseUnlockMap,
  getMathUnlockMap,
  getTwUnlockMap,
} from '../lib/unlock'

type Subject = 'chinese' | 'math' | 'taiwanese'

/** 課程卡片左上角的狀態：還沒開始「出發」、玩到一半「繼續」、全部過關「✓ 過關」 */
function stageTag(p: { modesDone: number; modesPassed: number; modeTotal: number }) {
  if (p.modesPassed >= p.modeTotal) return '✓ 過關'
  return p.modesDone > 0 ? '繼續' : '出發'
}

/** 第一個鎖住的 id：只有它寫出解鎖條件 */
function firstLocked<T>(ids: T[], unlock: Record<string | number, boolean>) {
  return ids.find((id) => !unlock[id as string | number])
}

const SUBJECT_KEY = 'fgc-subject'

function loadSubject(): Subject {
  try {
    const saved = localStorage.getItem(SUBJECT_KEY)
    if (saved === 'math' || saved === 'taiwanese' || saved === 'chinese') {
      return saved
    }
  } catch {
    /* ignore */
  }
  return 'chinese'
}

const HOME_LINE: Record<Subject, string> = {
  chinese: '選一課，把國字逗得乖乖聽話。',
  math: '選一關，把數字逗得歪七扭八。',
  taiwanese: '選一課，一起開心練臺語。',
}

const REVIEW_PATH: Record<Subject, string> = {
  chinese: '/review',
  math: '/math-review',
  taiwanese: '/tw-review',
}

const EXAM_SLUG: Record<Subject, string | null> = {
  chinese: 'chinese',
  math: 'math',
  taiwanese: null,
}

const WRONG_SUBJECT: Record<Subject, WrongSubject> = {
  chinese: 'chinese',
  math: 'math',
  taiwanese: 'tw',
}

export function Home() {
  const [subject, setSubject] = useState<Subject>(loadSubject)
  const versionPeek = useVersionPeek()
  const wrongLeft = wrongCount(WRONG_SUBJECT[subject])
  const { activeProfile, clearActiveProfile, user, cloudEnabled } =
    useAuthProfile()

  useEffect(() => {
    try {
      localStorage.setItem(SUBJECT_KEY, subject)
    } catch {
      /* ignore */
    }
  }, [subject])

  const chineseUnlock = getChineseUnlockMap()
  const mathUnlock = getMathUnlockMap()
  const twUnlock = getTwUnlockMap()

  const mathUp = mathUnits.filter((u) => u.semester === '一上')
  const mathDown = mathUnits.filter((u) => u.semester === '一下')
  const twUp = twLessons.filter((l) => l.semester === '一上')
  const twDown = twLessons.filter((l) => l.semester === '一下')
  const zhNextLock = firstLocked(lessons.map((l) => l.lessonId), chineseUnlock)
  const mathNextLock = firstLocked(mathUnits.map((u) => u.unitId), mathUnlock)
  const twNextLock = firstLocked(twLessons.map((l) => l.lessonId), twUnlock)

  return (
    <>
      <div className="top-nav home-profile-bar">
        {activeProfile && (
          <span className="chip chip--static home-profile-chip">
            <span
              className="home-profile-dot"
              style={{ background: activeProfile.color }}
              aria-hidden
            >
              {activeProfile.emoji}
            </span>
            {activeProfile.name}
            {cloudEnabled && user ? ' · 已同步' : ''}
          </span>
        )}
        <button
          type="button"
          className="chip"
          onClick={() => clearActiveProfile()}
        >
          切換使用者
        </button>
      </div>

      {/* 標題縮成一行，讓課程卡片往上移，打開就看得到要玩的課 */}
      <header className="home-title">
        <h1 {...versionPeek.bind}>小老師就是你</h1>
        {versionPeek.peek}
        <p>{HOME_LINE[subject]}</p>
      </header>

      <div className="subject-tabs" role="tablist" aria-label="科目">
        <button
          type="button"
          role="tab"
          aria-selected={subject === 'chinese'}
          className={`subject-tab subject-tab--zh${subject === 'chinese' ? ' subject-tab--on' : ''}`}
          onClick={() => setSubject('chinese')}
        >
          <span className="subject-tab__icon" aria-hidden>
            文
          </span>
          國語
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subject === 'math'}
          className={`subject-tab subject-tab--math${subject === 'math' ? ' subject-tab--on' : ''}`}
          onClick={() => setSubject('math')}
        >
          <span className="subject-tab__icon" aria-hidden>
            數
          </span>
          數學
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subject === 'taiwanese'}
          className={`subject-tab subject-tab--tw${subject === 'taiwanese' ? ' subject-tab--on' : ''}`}
          onClick={() => setSubject('taiwanese')}
        >
          <span className="subject-tab__icon" aria-hidden>
            臺
          </span>
          閩南語
        </button>
      </div>

      <div className="home-deck" key={subject}>
        {/* 只放這一科的期末考（閩南語沒有期末考） */}
        {homeExams()
          .filter((exam) => exam.slug === EXAM_SLUG[subject])
          .map((exam) => (
            <ExamBanner key={exam.slug} exam={exam} />
          ))}
        <div
          className={`home-actions${subject === 'taiwanese' && wrongLeft > 0 ? ' home-actions--split' : ''}`}
        >
          {/* 沒有錯題時只留一行淡色小字，不搶課程卡片的注意力 */}
          <Link
            className={`review-cta${wrongLeft > 0 ? '' : ' review-cta--empty'}`}
            to={REVIEW_PATH[subject]}
          >
            {wrongLeft > 0 ? `錯題本：還有 ${wrongLeft} 題` : '錯題本：沒有錯題 ✓'}
          </Link>
          {subject === 'taiwanese' && (
            <a
              className="tw-listen-cta"
              href="https://listen.jen-pin.com.tw/edge-agua-mxvq"
              target="_blank"
              rel="noreferrer"
            >
              聽真平課文音檔
            </a>
          )}
        </div>

        {subject === 'chinese' ? (
          <>
            <p className="section-label">國語一年級上學期</p>
            <section className="grid-cards">
              {lessons.map((lesson) => (
                <LessonCardLink
                  key={lesson.lessonId}
                  to={`/lesson/${lesson.lessonId}`}
                  unlocked={chineseUnlock[lesson.lessonId]}
                  tone="zh"
                  eyebrow={`第 ${lesson.lessonId} 關 · ${stageTag(getLessonProgress(lesson.lessonId))}`}
                  showLockHint={lesson.lessonId === zhNextLock}
                  title={lesson.title}
                >
                  <ModeProgress lessonId={lesson.lessonId} />
                </LessonCardLink>
              ))}
            </section>
          </>
        ) : subject === 'math' ? (
          <>
            <p className="section-label">數學一年級上學期</p>
            <section className="grid-cards">
              {mathUp.map((unit) => (
                <LessonCardLink
                  key={unit.unitId}
                  to={`/math/${unit.unitId}`}
                  unlocked={mathUnlock[unit.unitId]}
                  tone="math"
                  eyebrow={`第 ${unit.unitNo} 單元 · ${stageTag(getMathUnitProgress(unit.unitId))}`}
                  showLockHint={unit.unitId === mathNextLock}
                  title={unit.title}
                  blurb={unit.blurb}
                >
                  <MathUnitProgress unitId={unit.unitId} />
                </LessonCardLink>
              ))}
            </section>

            <p className="section-label">數學一年級下學期</p>
            <section className="grid-cards">
              {mathDown.map((unit) => (
                <LessonCardLink
                  key={unit.unitId}
                  to={`/math/${unit.unitId}`}
                  unlocked={mathUnlock[unit.unitId]}
                  tone="math"
                  eyebrow={`第 ${unit.unitNo} 單元 · ${stageTag(getMathUnitProgress(unit.unitId))}`}
                  showLockHint={unit.unitId === mathNextLock}
                  title={unit.title}
                  blurb={unit.blurb}
                >
                  <MathUnitProgress unitId={unit.unitId} />
                </LessonCardLink>
              ))}
            </section>
          </>
        ) : (
          <>
            <p className="section-label">閩南語一年級上學期</p>
            <section className="grid-cards">
              {twUp.map((lesson) => (
                <LessonCardLink
                  key={lesson.lessonId}
                  to={`/tw/${lesson.lessonId}`}
                  unlocked={twUnlock[lesson.lessonId]}
                  tone="tw"
                  eyebrow={`${lesson.semester}第 ${lesson.lessonNo} 課 · ${stageTag(getTwLessonProgress(lesson.lessonId))}`}
                  showLockHint={lesson.lessonId === twNextLock}
                  title={lesson.title}
                  blurb={lesson.blurb}
                >
                  <TwLessonProgress lessonId={lesson.lessonId} />
                </LessonCardLink>
              ))}
            </section>

            <p className="section-label">閩南語一年級下學期</p>
            <section className="grid-cards">
              {twDown.map((lesson) => (
                <LessonCardLink
                  key={lesson.lessonId}
                  to={`/tw/${lesson.lessonId}`}
                  unlocked={twUnlock[lesson.lessonId]}
                  tone="tw"
                  eyebrow={`${lesson.semester}第 ${lesson.lessonNo} 課 · ${stageTag(getTwLessonProgress(lesson.lessonId))}`}
                  showLockHint={lesson.lessonId === twNextLock}
                  title={lesson.title}
                  blurb={lesson.blurb}
                >
                  <TwLessonProgress lessonId={lesson.lessonId} />
                </LessonCardLink>
              ))}
            </section>
          </>
        )}
      </div>
    </>
  )
}

/** 期間限定：期末考祕密特訓入口（活動期間與結束後的成果期間才出現） */
function ExamBanner({ exam }: { exam: ExamDef }) {
  const { event } = exam
  const { done, total } = getExamOverall(exam)
  const badge = hasExamBadge(exam)
  const ended = examEventPhase(event) === 'results'
  return (
    <Link className={`exam-banner${badge ? ' exam-banner--badge' : ''}`} to={examPath(exam)}>
      <span className="exam-banner__ribbon">
        {ended ? '特訓結束了，辛苦了！' : `${event.kicker}・${examCountdownLabel(event)}`}
      </span>
      <strong className="exam-banner__title">{event.title}</strong>
      <span className="exam-banner__sub">
        {ended ? `看看你的成果・已練 ${done} / ${total} 題` : `${event.subtitle}・已練 ${done} / ${total} 題`}
      </span>
      {badge ? (
        <span className="exam-banner__go exam-banner__go--badge">
          <ExamBadge earned size="sm" name={exam.badge.name} char={exam.badge.char} />
        </span>
      ) : (
        <span className="exam-banner__go" aria-hidden>
          →
        </span>
      )}
    </Link>
  )
}
