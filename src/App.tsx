import { MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { RestPrompt } from './components/RestPrompt'
import { ScrollToTop } from './components/ScrollToTop'
import { DeferredReload } from './lib/swUpdate'
import { SoundProvider } from './components/SoundProvider'
import { AuthProfileProvider, useAuthProfile } from './context/AuthProfileContext'
import { ExamGame } from './games/ExamGame'
import { MathPlayGame } from './games/MathPlayGame'
import { ChinesePlayGame } from './games/ChinesePlayGame'
import { StrokeGame } from './games/StrokeGame'
import { TwPlayGame } from './games/TwPlayGame'
import { ExamHub } from './pages/ExamHub'
import { Home } from './pages/Home'
import { MathHub } from './pages/MathHub'
import { ModeHub } from './pages/ModeHub'
import { ProfileSelect } from './pages/ProfileSelect'
import { WrongBook } from './pages/WrongBook'
import { TwHub } from './pages/TwHub'
import { LEGACY_EXAM_SLUG } from './content/exams'

/** /exam/... → /exam/math/... */
function LegacyExamRedirect() {
  const { pathname } = useLocation()
  return <Navigate to={`/exam/${LEGACY_EXAM_SLUG}${pathname.slice('/exam'.length)}`} replace />
}

function AppRoutes() {
  const { ready, activeProfile } = useAuthProfile()
  const location = useLocation()

  if (!ready) {
    return (
      <div className="panel empty">
        <p>載入中…</p>
      </div>
    )
  }

  if (!activeProfile && location.pathname !== '/profiles') {
    return <Navigate to="/profiles" replace />
  }

  return (
    <>
      <DeferredReload />
      {activeProfile ? <RestPrompt /> : null}
      <Routes>
        <Route path="/profiles" element={<ProfileSelect />} />
        <Route path="/" element={<Home />} />
        {/* 錯題本（沿用舊網址） */}
        <Route path="/review" element={<WrongBook key="chinese" subject="chinese" />} />
        <Route path="/math-review" element={<WrongBook key="math" subject="math" />} />
        <Route path="/tw-review" element={<WrongBook key="tw" subject="tw" />} />
        <Route path="/lesson/:lessonId" element={<ModeHub />} />
        <Route path="/lesson/:lessonId/stroke" element={<StrokeGame />} />
        <Route path="/lesson/:lessonId/recognize" element={<ChinesePlayGame mode="recognize" />} />
        <Route path="/lesson/:lessonId/radical" element={<ChinesePlayGame mode="radical" />} />
        <Route path="/lesson/:lessonId/punct" element={<ChinesePlayGame mode="punct" />} />
        <Route path="/lesson/:lessonId/sentence" element={<ChinesePlayGame mode="sentence" />} />
        <Route path="/math/:unitId" element={<MathHub />} />
        <Route path="/math/:unitId/:modeId" element={<MathPlayGame />} />
        <Route path="/tw/:lessonId" element={<TwHub />} />
        <Route path="/tw/:lessonId/:modeId" element={<TwPlayGame />} />
        <Route path="/exam/:examId" element={<ExamHub />} />
        <Route path="/exam/:examId/stage/:level" element={<ExamGame />} />
        <Route path="/exam/:examId/q/:no" element={<ExamGame />} />
        <Route path="/exam/:examId/mock/:level" element={<ExamGame mock />} />
        {/* 舊網址（只有數學一份時）：導到數學 */}
        <Route path="/exam" element={<LegacyExamRedirect />} />
        <Route path="/exam/stage/:level" element={<LegacyExamRedirect />} />
        <Route path="/exam/q/:no" element={<LegacyExamRedirect />} />
        <Route path="/exam/mock/:level" element={<LegacyExamRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AuthProfileProvider>
      <SoundProvider>
        {/* 系統設定「減少動態效果」時，動畫自動關掉 */}
        <MotionConfig reducedMotion="user">
          <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <ScrollToTop />
            <div className="app-shell">
              <AppRoutes />
            </div>
          </BrowserRouter>
        </MotionConfig>
      </SoundProvider>
    </AuthProfileProvider>
  )
}
