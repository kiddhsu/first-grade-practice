import type { PlayItem } from '../content/math-play/types'
import { hasTwAudio, playTw } from './twAudio'

/** 連連看、排順序、分類箱點到臺語詞就念（放在元件外，函式才不會每次重建） */
export function sayTw(word: string) {
  if (hasTwAudio(word)) playTw(word)
}

/** 閩南語題目這一步要念的臺語（玩法和錯題本共用） */
export function twVoiceFor(item: PlayItem, si: number): { word: string; when: 'before' | 'after' } | null {
  const step = item.steps[si]
  // 問「這個臺語詞是什麼」：題目一出來就念
  if (/^(tap|mean)-/.test(item.id) && item.wrongTw && hasTwAudio(item.wrongTw.tw)) {
    return { word: item.wrongTw.tw, when: 'before' }
  }
  // 答案是臺語詞（情境、國語換臺語、看圖說臺語）：作答後再念，才不會洩題
  if (step?.kind === 'choice' && /^(scene|say|pic)-/.test(item.id) && hasTwAudio(step.answer)) {
    return { word: step.answer, when: 'after' }
  }
  return null
}
