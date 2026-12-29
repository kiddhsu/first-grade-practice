/**
 * 逐題掃描：開放所有單元，把每個玩法從第一題作答到結算頁，
 * 每換一個畫面就量版面（橫向溢出、超出右邊）並跑 axe。
 * 題目是隨機抽的，畫面巡檢只看得到第一題，這支補上後面的題目。
 *
 * 用法（一次只跑一科：同時開好幾個瀏覽器會把頁面撐到當掉）：
 *   OUT=<截圖資料夾>/ node sweep.mjs chinese|math|tw|exam
 *   OUT=... node sweep.mjs math /math/102/visual /math/206/visual   # 只掃指定的玩法（修改後重測用）
 * 數學大約 15 分鐘，超過前景指令上限時改在背景執行。
 */
import { BASE, OUT, launch, openPage, login, wait, autoPlay, axe, measure, ensureDir } from './lib.mjs'

const group = process.argv[2]
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const LISTS = {
  chinese: range(1, 6).flatMap((n) => ['recognize', 'radical', 'punct', 'sentence'].map((m) => `/lesson/${n}/${m}`)),
  math: [...range(101, 109), ...range(201, 209)].flatMap((n) => ['visual', 'number', 'challenge'].map((m) => `/math/${n}/${m}`)),
  tw: [...range(301, 305), ...range(401, 405)].flatMap((n) => ['meaning', 'speak', 'challenge'].map((m) => `/tw/${n}/${m}`)),
  exam: [1, 2, 3].flatMap((l) => [`/exam/chinese/stage/${l}`, `/exam/math/stage/${l}`]),
}
const only = process.argv.slice(3)
const list = only.length ? LISTS[group]?.filter((p) => only.includes(p)) : LISTS[group]
if (!list?.length) {
  console.log('用法：node sweep.mjs chinese|math|tw|exam [玩法路徑…]')
  process.exit(1)
}
const out = `${OUT}逐題掃描/`
ensureDir(out)

const b = await launch()
let page
/** 開新分頁：每課都解鎖、星星算滿；當掉時也用這個重開 */
async function fresh() {
  page = await openPage(b, [390, 844], { patch: 'three' })
  await page.context().route('**/src/lib/unlock.ts*', async (route) => {
    const res = await route.fetch()
    const body = (await res.text()).replaceAll('return Boolean(get', 'return true || Boolean(get')
    await route.fulfill({ response: res, body })
  })
  await login(page)
}
await fresh()

const seen = new Map()
const ends = {}
const errors = new Set()
let screens = 0
for (const p of list) {
  try {
    await page.goto(BASE + p)
    await wait(page, 1200)
    let last = ''
    for (let i = 0; i < 150; i++) {
      const t = (await page.locator('main, #root').first().innerText().catch(() => '')).slice(0, 300)
      if (t !== last) {
        last = t
        screens++
        const m = await measure(page)
        const issues = []
        if (m.overflow) issues.push(`橫向溢出 ${m.overflow}px`)
        if (m.offRight?.length) issues.push(`超出右邊：${m.offRight.slice(0, 3).join('、')}`)
        for (const v of await axe(page)) {
          for (const n of v.nodes || [{ html: '' }]) issues.push(`axe ${v.id}：${(n.html || n.target || '').toString().slice(0, 110)}`)
        }
        for (const s of issues) {
          if (seen.has(s)) continue
          seen.set(s, p)
          const f = `${group}-${seen.size}.png`
          await page.screenshot({ path: out + f })
          console.log(`${p}｜${s}｜${f}`)
        }
      }
      const r = await autoPlay(page, { maxSteps: 1 })
      if (r.end === 'result' || r.end === 'report') {
        ends[p] = 'ok'
        break
      }
      if (r.end === 'stuck') {
        ends[p] = '卡住'
        await page.screenshot({ path: `${out}${group}-卡住-${p.replace(/\//g, '_')}.png` })
        break
      }
    }
    ends[p] ??= '沒走完'
    for (const e of page.errors) errors.add(e)
    page.errors.length = 0
    const mem = await page.evaluate(() => Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6))
    console.log(`  ${p}：${ends[p]}，記憶體 ${mem} MB`)
  } catch (e) {
    ends[p] = '當掉'
    console.log(`  ${p}：當掉｜${e.message.split('\n')[0]}`)
    await page.context().close().catch(() => {})
    await fresh()
  }
}
await b.close()

const bad = Object.entries(ends).filter(([, v]) => v !== 'ok')
console.log(
  `${group}：${list.length} 個玩法、${screens} 個畫面、問題 ${seen.size} 種；` +
    `沒走完：${bad.length ? bad.map((x) => x.join('=')).join('，') : '無'}`,
)
console.log('程式錯誤：', errors.size ? [...errors].slice(0, 5) : '無')
