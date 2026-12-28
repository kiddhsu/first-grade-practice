import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { isAtResultScreen, onRestBreakChange } from '../lib/restBreak'
import { isPlayPath } from '../lib/swUpdate'
import {
  dismissRestPrompt,
  shouldShowRestPrompt,
} from '../lib/progress'

/** 練習多久後提醒休息（分鐘） */
const REST_AFTER_MINUTES = 30

export function RestPrompt() {
  const [show, setShow] = useState(false)
  const { pathname } = useLocation()

  // 時間到了也先等：不在作答頁，或出現結算頁、成績單時才跳出；已經跳出就留著等孩子按
  useEffect(() => {
    const check = () => {
      const atBreak = !isPlayPath(pathname) || isAtResultScreen()
      setShow((s) => s || (atBreak && shouldShowRestPrompt(REST_AFTER_MINUTES)))
    }
    check()
    const id = window.setInterval(check, 30000)
    // 結算頁一出現先讓孩子看完分數、星星，3 秒後再提醒
    let later: number | undefined
    const off = onRestBreakChange(() => {
      window.clearTimeout(later)
      later = window.setTimeout(check, 3000)
    })
    return () => {
      window.clearInterval(id)
      window.clearTimeout(later)
      off()
    }
  }, [pathname])

  useEffect(() => {
    if (!show) return
    const html = document.documentElement
    const body = document.body
    const prevHtml = html.style.overflow
    const prevBody = body.style.overflow
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prevHtml
      body.style.overflow = prevBody
    }
  }, [show])

  if (!show || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="rest-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rest-title"
    >
      <div className="rest-banner">
        <strong id="rest-title">休息一下眼睛會更亮！</strong>
        <span className="muted">
          已經練習一陣子了，喝口水、看看遠方再繼續。
        </span>
        <div className="actions">
          <button
            type="button"
            className="btn btn-sun"
            onClick={() => {
              dismissRestPrompt()
              setShow(false)
            }}
          >
            再玩一會兒
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
