// 畫面巡檢：四種畫面 × 主要頁面，截圖＋量版面＋axe（axe 只在手機直放跑，對比度與畫面大小無關）
// 用法：OUT=<截圖資料夾> node screens.mjs [只跑的畫面，例如 手機直放,平板橫放]
import { writeFileSync } from 'fs'
import { BASE, OUT, VIEWPORTS, launch, openPage, login, measure, axe, wait, pathOf, ensureDir } from './lib.mjs'

const PAGES = [
  ['首頁-國語', '/', '國語'],
  ['首頁-數學', '/', '數學'],
  ['首頁-閩南語', '/', '閩南語'],
  ['國語選單', '/lesson/1'],
  ['國語-筆順田字格', '/lesson/1/stroke'],
  ['國語-字詞小偵探', '/lesson/1/recognize'],
  ['國語-部首分類箱', '/lesson/1/radical'],
  ['國語-標點偵探', '/lesson/1/punct'],
  ['國語-句型拼拼', '/lesson/1/sentence'],
  ['數學選單', '/math/101'],
  ['數學-點一個數一個', '/math/101/visual'],
  ['數學-數一數寫數字', '/math/101/number'],
  ['數學-生活中的數', '/math/101/challenge'],
  ['閩南語選單', '/tw/301'],
  ['閩南語-看圖找一找', '/tw/301/meaning'],
  ['閩南語-生活怎麼說', '/tw/301/speak'],
  ['閩南語-主題小遊戲', '/tw/301/challenge'],
  ['期末考專區-國語', '/exam/chinese'],
  ['期末考專區-數學', '/exam/math'],
  ['期末考練習-國語第一關', '/exam/chinese/stage/1'],
  ['期末考單題-數學第1題', '/exam/math/q/1'],
  ['錯題本-國語', '/review'],
  ['錯題本-數學', '/math-review'],
  ['錯題本-閩南語', '/tw-review'],
]

const only = process.argv[2]?.split(',')
const vps = Object.entries(VIEWPORTS).filter(([n]) => !only || only.includes(n))
const browser = await launch()
const rows = []
const axeHits = []
for (const [vp, size] of vps) {
  ensureDir(`${OUT}${vp}`)
  const page = await openPage(browser, size)
  await login(page)
  for (const [name, url, tab] of PAGES) {
    page.errors.length = 0
    await page.goto(BASE + url)
    await wait(page, 1500)
    if (tab) {
      await page.getByRole('tab', { name: tab }).first().click().catch(() => {})
      await wait(page, 600)
    }
    const landed = pathOf(page)
    const m = await measure(page)
    await page.screenshot({ path: `${OUT}${vp}/${name}.png`, fullPage: true })
    let ax = []
    if (vp === '手機直放') {
      ax = await axe(page).catch((e) => [{ id: 'axe-error', help: e.message.slice(0, 80), nodes: [], count: 1 }])
      for (const v of ax) axeHits.push({ page: name, ...v })
    }
    rows.push({ vp, name, url, landed, ...m, axe: ax.map((v) => `${v.id}×${v.count}`), errors: [...page.errors] })
    const flags = [
      landed !== url ? `→導到 ${landed}` : '',
      m.overflow ? `橫向溢出 ${m.overflow}px` : '',
      m.smallText.length ? `小字 ${m.smallText.length}` : '',
      ax.length ? `axe ${ax.map((v) => v.id).join(',')}` : '',
      page.errors.length ? `程式錯誤 ${page.errors.length}` : '',
    ].filter(Boolean)
    console.log(`${vp}｜${name}：${flags.join('；') || 'OK'}`)
  }
  await page.context().close()
}
await browser.close()

// 報告
const lines = ['# UX 巡檢：畫面', '', `網址：${BASE}`, '']
lines.push('| 畫面 | 頁面 | 溢出 | 小按鈕 | 小字 | axe | 錯誤 |', '|---|---|---|---|---|---|---|')
for (const r of rows) {
  lines.push(`| ${r.vp} | ${r.name}${r.landed !== r.url ? `（導到 ${r.landed}）` : ''} | ${r.overflow || ''} | ${r.smallTargetCount || ''} | ${r.smallText.length || ''} | ${r.axe.join(' ')} | ${r.errors.length || ''} |`)
}
lines.push('', '## 細節', '')
for (const r of rows) {
  const d = []
  if (r.overflow) d.push(`- 橫向溢出 ${r.overflow}px，超出的元素：${r.offRight.join('、')}`)
  if (r.smallTargets.length) d.push(`- 小於 40px 的按鈕：${r.smallTargets.join('、')}`)
  if (r.smallText.length) d.push(`- 小於 12px 的字：${r.smallText.join('、')}`)
  if (r.errors.length) d.push(`- 程式錯誤：${r.errors.slice(0, 3).join(' ／ ')}`)
  if (d.length) lines.push(`### ${r.vp}｜${r.name}`, ...d, '')
}
if (axeHits.length) {
  lines.push('## axe 違規（手機直放）', '')
  for (const h of axeHits) {
    lines.push(`- **${h.page}**：${h.id}（${h.count}）${h.help}`)
    for (const n of h.nodes) lines.push(`  - \`${n.html}\`｜${n.msg}`)
  }
}
writeFileSync(`${OUT}screens-report.md`, lines.join('\n'), 'utf8')
console.log(`\n報告：${OUT}screens-report.md`)
