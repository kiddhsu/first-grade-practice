import { createContext, useContext } from 'react'

/**
 * 題型元件裡「點到一個詞就念出來」：閩南語用來念臺語語詞
 * 沒有提供（國語、數學、期末考）時是 null，元件就不念
 */
export const WordVoiceContext = createContext<((word: string) => void) | null>(null)

export function useWordVoice() {
  return useContext(WordVoiceContext)
}

/** 「聽選項」正在念的選項（選項格用來把它亮起來）；沒在念是 null */
export const SpeakingChoiceContext = createContext<string | null>(null)

export function useSpeakingChoice() {
  return useContext(SpeakingChoiceContext)
}
