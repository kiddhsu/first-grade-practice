import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * 新版 App 下載好時，不在孩子作答到一半時重新整理（會整輪重來、模擬考不算分），
 * 等回到首頁、選單、專區這類不在作答的頁面才重新整理。
 */
const EVENT = 'fgc-update-ready'
let pending = false

/** 作答中的頁面：錯題本、各玩法、期末考的關卡／單題／模擬考 */
export function isPlayPath(pathname: string) {
  return (
    /^\/(review|math-review|tw-review)\/?$/.test(pathname) ||
    /^\/(lesson|math|tw)\/[^/]+\/[^/]+/.test(pathname) ||
    /^\/exam\/[^/]+\/(stage|q|mock)\//.test(pathname)
  )
}

/** 給 registerSW 的 onNeedReload 用：只做記號，由 DeferredReload 決定何時重新整理 */
export function markUpdateReady() {
  pending = true
  window.dispatchEvent(new Event(EVENT))
}

/** 放在 Router 裡：有新版且目前不在作答時才重新整理 */
export function DeferredReload() {
  const { pathname } = useLocation()
  useEffect(() => {
    const check = () => {
      if (pending && !isPlayPath(pathname)) window.location.reload()
    }
    check()
    window.addEventListener(EVENT, check)
    return () => window.removeEventListener(EVENT, check)
  }, [pathname])
  return null
}
