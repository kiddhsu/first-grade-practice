/**
 * 產生臺語語音（public/audio/tw/*.mp3）與對照表（src/content/taiwanese-jenpin-g1/audio.generated.ts）
 *
 * 語音來源：意傳科技「媠聲」臺語語音合成（https://hapsing.ithuan.tw），CC BY-SA 4.0
 * 用臺羅拼音合成（用漢字合成會念錯），所以課本資料的 roman 要寫對。
 *
 * 用法：node scripts/make-tw-audio.mjs
 *   已經有的音檔不會重抓；改了某個詞的拼音，會產生新的檔名。
 *   加 --force 全部重抓。
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'

const SRC = 'src/content/taiwanese-jenpin-g1/lessons.ts'
const OUT_DIR = 'public/audio/tw'
const MAP_FILE = 'src/content/taiwanese-jenpin-g1/audio.generated.ts'
const API = 'https://hapsing.ithuan.tw/bangtsam?taibun='
const force = process.argv.includes('--force')

// 從課本資料讀出「臺語寫法 → 拼音」
const text = readFileSync(SRC, 'utf8')
const words = new Map()
for (const m of text.matchAll(/tw: '([^']+)', zh: '[^']*', roman: '([^']+)'/g)) {
  const [, tw, roman] = m
  if (words.has(tw) && words.get(tw) !== roman) throw new Error(`「${tw}」在不同課的拼音不一樣：${words.get(tw)} / ${roman}`)
  words.set(tw, roman)
}
if (!words.size) throw new Error(`在 ${SRC} 找不到語詞`)

/** 檔名：拼音去掉聲調符號＋拼音的雜湊（聲調不同的詞不會撞名） */
function fileName(roman) {
  const ascii = roman
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const hash = createHash('sha1').update(roman.normalize('NFC')).digest('hex').slice(0, 6)
  return `${ascii}-${hash}.mp3`
}

mkdirSync(OUT_DIR, { recursive: true })
const map = {}
let fetched = 0
for (const [tw, roman] of words) {
  const name = fileName(roman)
  map[tw] = name
  const path = `${OUT_DIR}/${name}`
  if (!force && existsSync(path)) continue
  const res = await fetch(API + encodeURIComponent(roman))
  if (!res.ok) throw new Error(`「${tw}」（${roman}）合成失敗：HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  // MP3 開頭是 ID3 標籤或 0xFFEx 的音框
  const isMp3 = buf.subarray(0, 3).toString() === 'ID3' || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
  if (!isMp3 || buf.length < 1000) throw new Error(`「${tw}」（${roman}）回傳的不是正常的音檔（${buf.length} bytes）`)
  writeFileSync(path, buf)
  fetched += 1
  console.log(`${tw}\t${roman}\t${name}\t${(buf.length / 1024).toFixed(1)}KB`)
  // 不要連續狂打對方的伺服器
  await new Promise((r) => setTimeout(r, 300))
}

// 刪掉用不到的舊音檔（例如拼音改過）
const keep = new Set(Object.values(map))
for (const f of readdirSync(OUT_DIR)) {
  if (!keep.has(f)) {
    rmSync(`${OUT_DIR}/${f}`)
    console.log(`刪除用不到的 ${f}`)
  }
}

const entries = Object.entries(map)
  .map(([tw, f]) => `  '${tw}': '${f}',`)
  .join('\n')
writeFileSync(
  MAP_FILE,
  `// 由 scripts/make-tw-audio.mjs 產生，不要手動修改
/** 臺語語詞 → public/audio/tw/ 底下的音檔 */
export const TW_AUDIO: Record<string, string> = {
${entries}
}
`,
)
console.log(`完成：${words.size} 個語詞，這次下載 ${fetched} 個`)
