import { createContext } from 'react'

/** 這一區要把哪些 emoji 換成圖片（閩南語題目用）；沒有就照原本顯示 emoji */
export const TokenIconsContext = createContext<Record<string, string> | null>(null)
