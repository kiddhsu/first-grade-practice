import { createContext, useContext } from 'react'

/**
 * 題型元件裡「點到一個詞就念出來」：閩南語用來念臺語語詞
 * 沒有提供（國語、數學、期末考）時是 null，元件就不念
 */
export const WordVoiceContext = createContext<((word: string) => void) | null>(null)

export function useWordVoice() {
  return useContext(WordVoiceContext)
}
