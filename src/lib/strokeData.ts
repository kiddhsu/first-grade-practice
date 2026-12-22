import { TW_STROKE_CHARS } from './strokeChars.generated'

/**
 * hanzi-writer 的字資料載入器：只用台灣教育部標準筆順
 * （public/strokes/，由 scripts/build-strokes.mjs 產生）。
 *
 * 不退回 hanzi-writer 預設資料（Make Me a Hanzi 是中國大陸寫法，
 * 「艹」「辶」「阝」筆畫數和不少字的筆順都和學校教的不同）。
 * 沒有資料的字請先用 build-strokes.mjs 補轉；畫面上改成只看注音練習。
 */
export function hasTwStrokes(char: string) {
  return TW_STROKE_CHARS.has(char)
}

export function strokeDataUrl(char: string) {
  const hex = char.codePointAt(0)!.toString(16)
  return `${import.meta.env.BASE_URL}strokes/${hex}.json`
}

export function twCharDataLoader(
  char: string,
  onComplete: (data: unknown) => void,
  onError?: (err?: unknown) => void,
) {
  if (!hasTwStrokes(char)) {
    onError?.(new Error(`沒有台灣標準筆順資料：${char}`))
    return
  }
  fetch(strokeDataUrl(char))
    .then((res) => {
      if (!res.ok) throw new Error(`筆順資料載入失敗：${char}（${res.status}）`)
      return res.json()
    })
    .then(onComplete)
    .catch((err) => onError?.(err))
}
