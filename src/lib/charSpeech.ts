/**
 * 唸一個國字：破音字單獨唸時，裝置語音不知道要唸哪個音（例如「了」可能唸成ㄌㄧㄠˇ），
 * 所以改用老師上課的唸法「好了的了」，用詞語把讀音固定下來。其他字照舊只唸那個字。
 */
const PHRASES: Record<string, { zhuyin: string; words: string[] }> = {
  了: { zhuyin: '˙ㄌㄜ', words: ['好了', '來了'] },
  的: { zhuyin: '˙ㄉㄜ', words: ['我的', '你的'] },
  樂: { zhuyin: 'ㄌㄜˋ', words: ['快樂', '歡樂'] },
  長: { zhuyin: 'ㄔㄤˊ', words: ['長短', '很長'] },
  和: { zhuyin: 'ㄏㄜˊ', words: ['和平', '和好'] },
  那: { zhuyin: 'ㄋㄚˋ', words: ['那裡', '那個'] },
  興: { zhuyin: 'ㄒㄧㄥˋ', words: ['高興', '興趣'] },
  差: { zhuyin: 'ㄔㄚ', words: ['差別', '相差'] },
  什: { zhuyin: 'ㄕㄣˊ', words: ['什麼'] },
  麼: { zhuyin: '˙ㄇㄜ', words: ['什麼', '怎麼'] },
}

/**
 * zhuyin：畫面上教的讀音，和表上不同時就只唸字（不確定要唸哪個音，不亂加）
 * avoid：不能拿來唸的詞（例如組詞題的答案，唸出來就洩題了）
 */
export function charSpeech(char: string, zhuyin?: string, avoid: string[] = []): string {
  const p = PHRASES[char]
  if (!p || (zhuyin && zhuyin !== p.zhuyin)) return char
  const word = p.words.find((w) => !avoid.includes(w))
  return word ? `${word}的${char}` : char
}
