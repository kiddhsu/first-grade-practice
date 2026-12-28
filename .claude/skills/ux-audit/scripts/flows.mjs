// 流程巡檢：照孩子會走的順序跑一遍，檢查每一步的主要按鈕方向與導向
// 用法：OUT=<截圖資料夾> node flows.mjs [只跑的流程編號，例如 1,3]
import { writeFileSync } from 'fs'
import { BASE, OUT, launch, openPage, login, autoPlay, resultButtons, wait, pathOf, ensureDir } from './lib.mjs'

const only = process.argv[2]?.split(',')
const run = (n) => !only || only.includes(String(n))
const log = []
const out = (s) => {
  console.log(s)
  log.push(s)
}
const check = (ok, what, detail = '') => out(`${ok ? '  ✓' : '  ✗'} ${what}${detail ? `｜${detail}` : ''}`)
const primary = (btns) => (btns || []).find((b) => b.endsWith('(主要)'))?.replace('(主要)', '') ?? '（沒有主要按鈕）'
const starsOf = async (page) => (await page.locator('.result-panel .result-stars, .result-panel').first().innerText().catch(() => '')).split('★').length - 1

ensureDir(OUT)
const browser = await launch()
const PHONE = [390, 844]

// 1 玩法結算頁：沒過關時「再玩一輪」是主要按鈕；過關時往下一個玩法或下一關
if (run(1)) {
  out('\n## 1 玩法結算頁（沒過關）')
  const page = await openPage(browser, PHONE)
  await login(page)
  for (const p of ['/lesson/1/recognize', '/math/101/number', '/tw/301/meaning']) {
    await page.goto(BASE + p)
    await wait(page, 1200)
    const r = await autoPlay(page)
    const btns = await resultButtons(page)
    const stars = await starsOf(page)
    out(`- ${p}：${r.end}（${r.steps} 步），★${stars}，按鈕：${(btns || []).join('、')}`)
    if (r.end !== 'result') check(false, '走到結算頁', r.screen)
    else if (stars < 2) check(primary(btns) === '再玩一輪', '沒過關時主要按鈕是「再玩一輪」', primary(btns))
    else check(/^前往/.test(primary(btns)), '過關時主要按鈕是「前往…」', primary(btns))
    await page.screenshot({ path: `${OUT}flow1${p.replace(/\//g, '_')}.png`, fullPage: true })
  }
  out(`  程式錯誤：${page.errors.length ? page.errors.slice(0, 3).join(' ／ ') : '無'}`)
  await page.context().close()
}

// 2 玩法結算頁（過關，星數固定 3 顆）
if (run(2)) {
  out('\n## 2 玩法結算頁（過關，星數固定 3 顆）')
  const page = await openPage(browser, PHONE, { patch: 'three' })
  await login(page)
  await page.goto(BASE + '/lesson/1/recognize')
  await wait(page, 1200)
  const r = await autoPlay(page)
  const btns = await resultButtons(page)
  out(`- /lesson/1/recognize：${r.end}，按鈕：${(btns || []).join('、')}`)
  check(/^前往「/.test(primary(btns)), '主要按鈕是「前往『下一個沒過關的玩法』」', primary(btns))
  await page.screenshot({ path: `${OUT}flow2-過關結算頁.png`, fullPage: true })
  await page.goto(BASE + '/lesson/1')
  await wait(page, 1000)
  const best = await page.locator('text=最好成績').first().innerText().catch(() => '')
  check(/最好成績 3 星/.test(best), '選單顯示「最好成績 3 星」', best)
  await page.context().close()
}

// 3 期末考完整流程：專區 → 練習 → 結算 → 專區 → 模擬考 → 成績單 → 練習這一關
if (run(3)) {
  out('\n## 3 期末考完整流程（國語第一關）')
  const page = await openPage(browser, PHONE)
  await login(page)
  const hub = async (tag) => {
    await page.goto(BASE + '/exam/chinese')
    await wait(page, 1200)
    const r = await page.evaluate(() =>
      [...document.querySelectorAll('.exam-stage-card')].map((c) => {
        const [a, m] = c.querySelectorAll('.exam-stage-card__btns .btn')
        return { done: c.querySelector('.muted')?.innerText, practice: a.classList.contains('btn-primary'), mock: m.classList.contains('btn-primary') }
      }),
    )
    await page.screenshot({ path: `${OUT}flow3-${tag}.png`, fullPage: true })
    return r
  }
  let h = await hub('1-專區全新')
  check(h.every((s) => s.practice && !s.mock), '全新時每一關都是「練習」為主要按鈕', h.map((s) => `${s.done} 練習${s.practice ? '主' : '次'}`).join('、'))
  await page.locator('.exam-stage-card').first().getByRole('link', { name: /練習（/ }).click()
  await wait(page, 1200)
  let r = await autoPlay(page, { maxSteps: 400, stepMs: 450 })
  let btns = await resultButtons(page)
  const stars = await starsOf(page)
  out(`- 練習結算：${r.end}（${r.steps} 步），★${stars}，按鈕：${(btns || []).join('、')}`)
  if (stars < 2) check(primary(btns) === '再練一次', '沒拿到 2 顆星時主要按鈕是「再練一次」', primary(btns))
  else check(/^前往/.test(primary(btns)), '2 顆星以上主要按鈕是「前往下一關」', primary(btns))
  await page.screenshot({ path: `${OUT}flow3-2-練習結算頁.png`, fullPage: true })
  h = await hub('3-專區練完第一關')
  check(h[0].mock && !h[0].practice, '第一關練完後「模擬考」是主要按鈕', h[0].done)
  check(h[1].practice, '第二關還是「練習」為主要按鈕', h[1].done)
  await page.locator('.exam-stage-card').first().getByRole('link', { name: /模擬考/ }).click()
  await wait(page, 1200)
  r = await autoPlay(page, { maxSteps: 400, stepMs: 300 })
  await wait(page, 4000)
  btns = await resultButtons(page)
  const score = Number((await page.locator('.exam-report').innerText().catch(() => '')).match(/(\d+)\s*分/)?.[1] ?? -1)
  out(`- 模擬考成績單：${r.end}，${score} 分，按鈕：${(btns || []).join('、')}`)
  if (score < 90) check(primary(btns) === '練習這一關', '沒達標時主要按鈕是「練習這一關」', primary(btns))
  else check(primary(btns) === '再考一次', '達標時主要按鈕是「再考一次」', primary(btns))
  await page.screenshot({ path: `${OUT}flow3-4-模擬考成績單.png`, fullPage: true })
  const prac = page.getByRole('link', { name: '練習這一關' })
  if (await prac.count()) {
    await prac.click()
    await wait(page, 1200)
    check(pathOf(page) === '/exam/chinese/stage/1', '「練習這一關」進到第一關練習', pathOf(page))
  }
  out(`  程式錯誤：${page.errors.length ? page.errors.slice(0, 3).join(' ／ ') : '無'}`)
  await page.context().close()
}

// 4 模擬考中途離開：回專區與上一頁都要先確認
if (run(4)) {
  out('\n## 4 模擬考中途離開')
  const page = await openPage(browser, PHONE)
  await login(page)
  await page.goto(BASE + '/exam/chinese')
  await wait(page, 1000)
  await page.locator('.exam-stage-card').first().getByRole('link', { name: /模擬考/ }).click()
  await wait(page, 1200)
  await autoPlay(page, { maxSteps: 3, stepMs: 400 })
  const dlg = () => page.locator('[aria-labelledby="leave-title"]').count()
  await page.getByText('回專區').first().click()
  await wait(page, 500)
  check((await dlg()) > 0, '按「← 回專區」跳出確認')
  await page.getByRole('button', { name: '繼續考' }).click().catch(() => {})
  await wait(page, 400)
  check(pathOf(page).includes('/mock/') && !(await dlg()), '按「繼續考」留在模擬考', pathOf(page))
  await page.goBack()
  await wait(page, 600)
  check((await dlg()) > 0, '按上一頁也跳出確認', pathOf(page))
  await page.screenshot({ path: `${OUT}flow4-離開確認.png` })
  await page.getByRole('button', { name: '離開' }).click().catch(() => {})
  await wait(page, 800)
  check(pathOf(page) === '/exam/chinese', '按「離開」回專區', pathOf(page))
  await page.context().close()
}

// 5 錯題本：有錯題時首頁是大按鈕，練完結算頁返回寫「回首頁」
if (run(5)) {
  out('\n## 5 錯題本')
  const page = await openPage(browser, PHONE)
  await login(page)
  await page.goto(BASE + '/')
  await wait(page, 1000)
  const cta0 = await page.locator('.review-cta').innerText()
  const empty0 = await page.locator('.review-cta--empty').count()
  out(`- 一開始：${cta0}`)
  check(/沒有錯題/.test(cta0) ? empty0 > 0 : empty0 === 0, '沒有錯題時是淡色小字、有錯題時是大按鈕')
  await page.goto(BASE + '/lesson/1/recognize')
  await wait(page, 1200)
  await autoPlay(page)
  await page.goto(BASE + '/')
  await wait(page, 1000)
  const cta1 = await page.locator('.review-cta').innerText()
  out(`- 玩過字詞小偵探後：${cta1}`)
  if (/還有/.test(cta1)) {
    check((await page.locator('.review-cta--empty').count()) === 0, '有錯題時是金黃色大按鈕')
    await page.locator('.review-cta').click()
    await wait(page, 1200)
    const r = await autoPlay(page)
    const btns = await resultButtons(page)
    out(`- 錯題本結算：${r.end}，按鈕：${(btns || []).join('、')}`)
    check((btns || []).some((b) => b.startsWith('回首頁')), '錯題本結算頁的返回按鈕寫「回首頁」')
    const left = /還有 \d+ 題/.test(await page.locator('.result-panel').innerText())
    if (left) check(primary(btns) === '再玩一輪', '錯題本還有題目時主要按鈕是「再玩一輪」', primary(btns))
    else check(primary(btns) === '回首頁', '錯題清光時主要按鈕是「回首頁」', primary(btns))
    await page.screenshot({ path: `${OUT}flow5-錯題本結算.png`, fullPage: true })
  } else out('  （這輪全答對，沒有錯題可練）')
  await page.context().close()
}

await browser.close()
writeFileSync(`${OUT}flows-report.md`, ['# UX 巡檢：流程', '', ...log].join('\n'), 'utf8')
const bad = log.filter((l) => l.includes('✗')).length
console.log(`\n報告：${OUT}flows-report.md（✗ ${bad} 項）`)
