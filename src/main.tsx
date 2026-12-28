import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './index.css'
import { markUpdateReady } from './lib/swUpdate'

// 新版下載好先不重新整理，等孩子離開作答頁面（見 lib/swUpdate.ts）
registerSW({ immediate: true, onNeedReload: markUpdateReady })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
