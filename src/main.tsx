import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { startSwUpdates } from './lib/swUpdate'

// 新版的檢查與套用時機見 lib/swUpdate.ts
startSwUpdates()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
