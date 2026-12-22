/**
 * 產生台灣教育部標準筆順資料（public/strokes/*.json），給 hanzi-writer 用
 *
 * 來源：g0v/zh-stroke-data（抓自教育部〈常用國字標準字體筆順學習網〉）
 * hanzi-writer 預設資料來自 Make Me a Hanzi，是中國大陸寫法，
 * 例如「艹」「辶」「阝」筆畫數不同、「右」第一筆是橫，和學校教的不一樣。
 *
 * 用法：
 *   node scripts/build-strokes.mjs          轉國語課本 6 課的生字與認讀字
 *   node scripts/build-strokes.mjs 九十     另外加轉指定的字
 *
 * 只轉課本用到的字，不散布整套資料。
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LESSON_DIR = join(ROOT, 'src/content/grade1-vol1')
const OUT_DIR = join(ROOT, 'public/strokes')
const MANIFEST = join(ROOT, 'src/lib/strokeChars.generated.ts')

const G0V = 'https://raw.githubusercontent.com/g0v/zh-stroke-data/master/json'
const HW_CDN = 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0'

/* g0v 座標：2150×2150、y 軸朝下
 * hanzi-writer 座標：x 0～1024、y -124～900、y 軸朝上 */
const SIZE = 2150
const S = 1024 / SIZE
const px = (x) => round(x * S)
const py = (y) => round(900 - y * S)
const round = (n) => Math.round(n * 10) / 10

function lessonChars() {
  const chars = []
  for (const f of readdirSync(LESSON_DIR).filter((n) => /^lesson-\d+\.json$/.test(n)).sort()) {
    const lesson = JSON.parse(readFileSync(join(LESSON_DIR, f), 'utf8'))
    for (const c of [...lesson.writingChars, ...lesson.readingChars]) chars.push(c.char)
  }
  return chars
}

const hex = (ch) => ch.codePointAt(0).toString(16)

function outlineToPath(outline) {
  const parts = []
  for (const o of outline) {
    switch (o.type) {
      case 'M':
        parts.push(`M ${px(o.x)} ${py(o.y)}`)
        break
      case 'L':
        parts.push(`L ${px(o.x)} ${py(o.y)}`)
        break
      case 'Q':
        parts.push(`Q ${px(o.begin.x)} ${py(o.begin.y)} ${px(o.end.x)} ${py(o.end.y)}`)
        break
      case 'C':
        parts.push(
          `C ${px(o.begin.x)} ${py(o.begin.y)} ${px(o.mid.x)} ${py(o.mid.y)} ${px(o.end.x)} ${py(o.end.y)}`,
        )
        break
      default:
        throw new Error(`不認得的外框指令：${o.type}`)
    }
  }
  return `${parts.join(' ')} Z`
}

function convert(g0v) {
  return {
    strokes: g0v.map((s) => outlineToPath(s.outline)),
    medians: g0v.map((s) => s.track.map((t) => [px(t.x), py(t.y)])),
  }
}

/** 兩筆的距離：比起點和終點（兩套字型寫法略有差異，所以門檻放寬） */
function strokeDist(a, b) {
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
  return (d(a[0], b[0]) + d(a[a.length - 1], b[b.length - 1])) / 2
}

/**
 * 筆畫數一樣時，逐筆比對位置，找出順序不同的筆
 * 回傳第幾筆（從 1 起算）位置對不上
 */
function orderDiffs(tw, hw) {
  const out = []
  tw.forEach((m, i) => {
    if (strokeDist(m, hw[i]) > 160) out.push(i + 1)
  })
  return out
}

async function getJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.json()
}

const extra = [...(process.argv[2] ?? '')]
const chars = [...new Set([...lessonChars(), ...extra])]
mkdirSync(OUT_DIR, { recursive: true })

const done = []
const missing = []
const diffs = []
for (const ch of chars) {
  let g0v
  try {
    g0v = await getJson(`${G0V}/${hex(ch)}.json`)
  } catch {
    missing.push(ch)
    continue
  }
  const data = convert(g0v)

  // 和 hanzi-writer 預設資料比對，列出差異給人工檢查
  try {
    const hw = await getJson(`${HW_CDN}/${encodeURIComponent(ch)}.json`)
    const a = data.strokes.length
    const b = hw.strokes.length
    if (a !== b) {
      diffs.push(`${ch}　筆畫數不同：教育部 ${a} 畫｜原本 ${b} 畫`)
    } else {
      const order = orderDiffs(data.medians, hw.medians)
      if (order.length) {
        diffs.push(`${ch}　筆順可能不同：第 ${order.join('、')} 筆位置對不上`)
      } else if (hw.radStrokes) {
        // 每一筆都對得上，才沿用原本資料的部首筆畫（畫面上部首會變色）
        data.radStrokes = hw.radStrokes
      }
    }
  } catch {
    diffs.push(`${ch}　原本的資料裡沒有這個字`)
  }

  writeFileSync(join(OUT_DIR, `${hex(ch)}.json`), JSON.stringify(data))
  done.push(ch)
}

done.sort()
writeFileSync(
  MANIFEST,
  `// 由 scripts/build-strokes.mjs 產生，不要手動修改
/** 有台灣教育部標準筆順資料（public/strokes/）的字 */
export const TW_STROKE_CHARS = new Set(${JSON.stringify(done.join(''))})
`,
)

console.log(`轉好 ${done.length} 個字，輸出到 public/strokes/`)
if (missing.length) console.log(`g0v 沒有資料（會改用原本的資料）：${missing.join('')}`)
console.log(`\n和原本資料不同的字（${diffs.length} 個）：`)
for (const d of diffs) console.log(`  ${d}`)
