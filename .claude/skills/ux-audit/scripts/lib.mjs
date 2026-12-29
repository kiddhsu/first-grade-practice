// ux-audit 共用函式：開瀏覽器、登入、量版面、axe 無障礙檢查、自動作答
import { chromium } from 'playwright-core'
import { readFileSync, mkdirSync } from 'fs'
import { createRequire } from 'module'

export const BASE = process.env.BASE || 'http://localhost:5199/first-grade-practice'
export const OUT = (process.env.OUT || './ux-audit-out').replace(/\\/g, '/').replace(/\/?$/, '/')

/** 四種畫面：手機、平板，各有直放與橫放 */
export const VIEWPORTS = {
  手機直放: [390, 844],
  手機橫放: [844, 390],
  平板直放: [820, 1180],
  平板橫放: [1180, 820],
}

export const wait = (page, ms) => page.waitForTimeout(ms)
export const pathOf = (page) => new URL(page.url()).pathname.replace(/^\/first-grade-practice/, '') || '/'
export const ensureDir = (d) => mkdirSync(d, { recursive: true })

export async function launch() {
  return chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
}

/**
 * 開一個新分頁。opts.patch：
 *  - 'three'：星數一律 3 顆（看過關後的畫面）
 *  - 'badge0'：模擬考達標門檻改 0 分（看達標後的成績單、獎狀）
 */
export async function openPage(browser, [w, h], opts = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h } })
  if (opts.patch === 'three') {
    await context.route('**/src/lib/progress.ts*', async (route) => {
      const res = await route.fetch()
      const body = (await res.text()).replace('if (total <= 0 || correct <= 0) return 0', 'return 3')
      await route.fulfill({ response: res, body })
    })
  }
  if (opts.patch === 'badge0') {
    await context.route('**/src/lib/examProgress.ts*', async (route) => {
      const res = await route.fetch()
      const body = (await res.text()).replace('EXAM_BADGE_SCORE = 90', 'EXAM_BADGE_SCORE = 0')
      await route.fulfill({ response: res, body })
    })
  }
  const page = await context.newPage()
  page.errors = []
  page.on('pageerror', (e) => page.errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') page.errors.push(m.text())
  })
  return page
}

/** 選「練習生」：沒有使用者時會在 /profiles */
export async function login(page) {
  await page.goto(BASE + '/profiles')
  await wait(page, 1200)
  const who = page.getByText('練習生', { exact: true })
  if (await who.count()) {
    await who.first().click()
    await wait(page, 800)
  }
}

/** 量版面：橫向溢出、太小的按鈕、太小的字 */
export async function measure(page) {
  return page.evaluate(() => {
    const vw = window.innerWidth
    const visible = (el) => {
      const r = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05
    }
    const label = (el) => (el.innerText || el.getAttribute('aria-label') || el.className || el.tagName).toString().trim().replace(/\s+/g, ' ').slice(0, 16)
    const overflow = document.documentElement.scrollWidth - vw
    const offRight = [...document.querySelectorAll('body *')]
      .filter((el) => visible(el) && el.getBoundingClientRect().right > vw + 2 && !el.closest('[aria-hidden="true"]'))
      .slice(0, 5)
      .map(label)
    // 可按的東西小於 40px（標點小圓點等以 ::after 放大點擊範圍者會被誤判，回報時要看截圖確認）
    const smallTargets = [...document.querySelectorAll('button, a[href], [role="button"], input, select')]
      .filter(visible)
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width < 40 || r.height < 40
      })
      .map((el) => {
        const r = el.getBoundingClientRect()
        return `${label(el)}(${Math.round(r.width)}×${Math.round(r.height)})`
      })
    const smallText = new Set()
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const t = walker.currentNode.textContent.trim()
      const el = walker.currentNode.parentElement
      if (!t || !el || !visible(el)) continue
      const fs = parseFloat(getComputedStyle(el).fontSize)
      if (fs < 12) smallText.add(`${t.slice(0, 10)}(${fs}px)`)
    }
    return {
      overflow: overflow > 1 ? overflow : 0,
      offRight,
      smallTargets: smallTargets.slice(0, 12),
      smallTargetCount: smallTargets.length,
      smallText: [...smallText].slice(0, 8),
      rootFont: getComputedStyle(document.documentElement).fontSize,
      scrollHeight: document.documentElement.scrollHeight,
    }
  })
}

let AXE_SRC
/** axe-core 檢查 WCAG 2 A/AA；回傳每種違規與前幾個元素 */
export async function axe(page) {
  if (!AXE_SRC) {
    const req = createRequire(process.cwd() + '/')
    AXE_SRC = readFileSync(req.resolve('axe-core/axe.min.js'), 'utf8')
  }
  await page.addScriptTag({ content: AXE_SRC })
  return page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] })
    return r.violations.map((v) => ({
      id: v.id,
      help: v.help,
      nodes: v.nodes.slice(0, 4).map((x) => ({
        html: x.html.slice(0, 90),
        msg: (x.any[0]?.message || x.failureSummary || '').replace(/\s+/g, ' ').slice(0, 140),
      })),
      count: v.nodes.length,
    }))
  })
}

/** 結算頁（玩法、錯題本、期末考練習）或模擬考成績單上的按鈕與主次 */
export async function resultButtons(page) {
  return page.evaluate(() => {
    const root = document.querySelector('.result-panel') || document.querySelector('.exam-report__actions')
    if (!root) return null
    return [...root.querySelectorAll('.btn')]
      .filter((b) => b.offsetParent)
      .map((b) => `${b.innerText.trim()}(${b.classList.contains('btn-primary') ? '主要' : b.classList.contains('btn-sun') ? '黃' : '次要'})`)
  })
}

const text = async (page) => (await page.locator('#root').innerText().catch(() => '')).replace(/\s+/g, ' ')

/**
 * 自動作答一步：照畫面上的題型挑一個動作。回傳做了什麼；null 代表找不到能按的。
 * 不保證答對（多半是亂答），目的是把流程走完。筆順田字格的描寫不會畫，只會按「跳過」。
 */
async function act(P) {
  const vis = async (sel) => (await P.locator(sel).count()) > 0 && (await P.locator(sel).first().isVisible().catch(() => false))
  for (const name of ['看懂了，繼續', '下一題', '下一個', '看過了，下一個', '跳過，開始描寫', '看這一關成績']) {
    const b = P.getByRole('button', { name, exact: true })
    if ((await b.count()) && (await b.first().isEnabled().catch(() => false))) {
      await b.first().click()
      return `按「${name}」`
    }
  }
  const cant = P.getByRole('button', { name: /不會寫/ })
  if ((await cant.count()) && (await cant.first().isEnabled())) {
    await cant.first().click()
    return '不會寫'
  }
  if (await vis('.play-punct__mark:not([disabled])')) {
    await P.locator('.play-punct__mark').first().click()
    await P.locator('.play-punct__slot').last().click().catch(() => {})
    await P.locator('.exam-submit').click().catch(() => {})
    return '標點'
  }
  // 撥時鐘：有長短針可選時兩根都撥，再按「撥好了」；只有數字時點一個
  if (await vis('.exam-clock__num--tap')) {
    const nums = P.locator('.exam-clock__num--tap')
    const hands = P.locator('.play-hands__btn:not([disabled])')
    if (await hands.count()) {
      await hands.nth(0).click()
      await nums.nth(0).click({ timeout: 3000 }).catch(() => {})
      if ((await hands.count()) > 1) {
        await hands.nth(1).click()
        await nums.nth(11).click({ timeout: 3000 }).catch(() => {})
      }
    } else {
      await nums.first().click({ timeout: 3000 }).catch(() => {})
    }
    await P.locator('.exam-submit:not([disabled])').first().click({ timeout: 1000 }).catch(() => {})
    return '撥時鐘'
  }
  // 圈十個一排：每次圈一排還沒圈、滿 10 個的（再點同一排會取消）
  if (await vis('.exam-stars__row--tap')) {
    const rows = P.locator('.exam-stars__row--tap:not(.exam-stars__row--circled)')
    const n = await rows.count()
    for (let i = 0; i < n; i++) {
      if ((await rows.nth(i).locator('span').count()) === 10) {
        await rows.nth(i).click()
        return '圈一排'
      }
    }
  }
  // 付錢：盤子是空的才從錢包拿一枚，再按「付好了」（點盤子裡的錢會拿回去）
  if (await vis('.play-pay__purse')) {
    if (!(await P.locator('.play-pay__tray .coin').count())) {
      await P.locator('.play-pay__purse .coin:not([disabled])').first().click({ timeout: 3000 }).catch(() => {})
    }
    await P.locator('.exam-submit:not([disabled])').first().click({ timeout: 1000 }).catch(() => {})
    return '付錢'
  }
  // 劃掉／點數：還沒選任何一個時點第一個，再按「劃好了」（不要重複點同一個，會取消）
  if (await vis('.play-take__item:not([disabled])')) {
    if (!(await P.locator('.play-take__item[aria-pressed="true"]').count())) {
      await P.locator('.play-take__item:not([disabled])').first().click()
    }
    await P.locator('.exam-submit:not([disabled])').first().click({ timeout: 1000 }).catch(() => {})
    return '劃掉'
  }
  if (await vis('.play-hands__btn:not([disabled])')) {
    await P.locator('.play-hands__btn:not([disabled])').first().click()
    return '點第一個'
  }
  if (await vis('.play-bars__track--tap')) {
    const t = P.locator('.play-bars__track--tap')
    const n = await t.count()
    for (let i = 0; i < n; i++) await t.nth(i).click({ timeout: 3000 }).catch(() => {})
    return '推到起點'
  }
  if (await vis('.exam-draw')) {
    const rows = P.locator('.exam-draw__btns')
    const n = await rows.count()
    for (let i = 0; i < n; i++) await rows.nth(i).locator('.exam-key').first().click({ timeout: 3000 }).catch(() => {})
    await P.locator('.exam-submit:not([disabled])').first().click().catch(() => {})
    return '畫圈'
  }
  if (await vis('.play-match__card--hint')) {
    await P.locator('.play-match__card--hint').first().click()
    return '照提示連'
  }
  if (await vis('.exam-slot')) {
    const slots = P.locator('.exam-slot')
    const n = await slots.count()
    for (let s = 0; s < n; s++) {
      await slots.nth(s).click({ timeout: 1000 }).catch(() => {})
      const isOp = await slots.nth(s).evaluate((el) => el.className.includes('exam-slot--op')).catch(() => false)
      await P.locator('.exam-key', { hasText: isOp ? '＋' : String(1 + s) }).first().click({ timeout: 1000 }).catch(() => {})
    }
    await P.locator('.exam-key--ok:not([disabled])').first().click({ timeout: 1000 }).catch(() => {})
    return '算式'
  }
  if (await vis('.exam-keypad')) {
    await P.locator('.exam-key', { hasText: /^1$/ }).first().click({ timeout: 3000 }).catch(() => {})
    await P.locator('.exam-key', { hasText: '確定' }).first().click({ timeout: 3000 }).catch(() => {})
    return '鍵盤 1'
  }
  if (await vis('.play-sort__bin')) {
    const bins = P.locator('.play-sort__bin')
    P.binTry = (P.binTry ?? 0) + 1
    await bins.nth(P.binTry % (await bins.count())).click()
    return '分類箱'
  }
  if (await vis('.play-tap__item:not([disabled])')) {
    await P.locator('.play-tap__item:not([disabled])').first().click()
    return '點圖'
  }
  if (await vis('.exam-order__item')) {
    const items = P.locator('.exam-order__item')
    const n = await items.count()
    for (let i = 0; i < n; i++) {
      const it = items.nth(i)
      if (!(await it.getAttribute('class')).includes('--on') && (await it.isEnabled())) await it.click().catch(() => {})
    }
    const ok = P.getByRole('button', { name: '確定' })
    if ((await ok.count()) && (await ok.first().isEnabled())) await ok.first().click()
    return '排序'
  }
  if (await vis('.play-match__col')) {
    const cols = P.locator('.play-match__col')
    const l = cols.nth(0).locator('button:not([disabled])')
    const r = cols.nth(1).locator('button:not([disabled])')
    if ((await l.count()) && (await r.count())) {
      await l.first().click()
      await r.first().click()
      const ok = P.getByRole('button', { name: '確定' })
      if ((await ok.count()) && (await ok.first().isEnabled())) await ok.first().click().catch(() => {})
      return '連連看'
    }
  }
  const choice = P.locator('.choice:not([disabled]), .exam-choice:not([disabled]), .play-choice:not([disabled])')
  if (await choice.count()) {
    await choice.first().click()
    const ok = P.getByRole('button', { name: /^(確定|選好了|畫好了|點好了)$/ })
    if ((await ok.count()) && (await ok.first().isEnabled())) await ok.first().click().catch(() => {})
    return '選第一個'
  }
  const any = P.locator('.play-stage button:not([disabled]), .game-stage button:not([disabled]), .exam-stage button:not([disabled])')
  const n = await any.count()
  if (n) {
    const labels = await any.allInnerTexts()
    const idx = labels.findIndex((t) => !/再聽|聽讀音|再看筆順|重排|音效|聽選項/.test(t))
    if (idx >= 0) {
      await any.nth(idx).click()
      const ok = P.getByRole('button', { name: /^(確定|選好了|畫好了|點好了)$/ })
      if ((await ok.count()) && (await ok.first().isEnabled())) await ok.first().click().catch(() => {})
      return `按「${labels[idx].trim().slice(0, 8)}」`
    }
  }
  // 手寫格：隨便畫一筆
  const svg = P.locator('.writer-wrap svg').first()
  if (await svg.count()) {
    const b = await svg.boundingBox()
    if (b) {
      await P.mouse.move(b.x + b.width * 0.3, b.y + b.height * 0.3)
      await P.mouse.down()
      await P.mouse.move(b.x + b.width * 0.7, b.y + b.height * 0.7, { steps: 8 })
      await P.mouse.up()
      return '亂畫一筆'
    }
  }
  return null
}

/**
 * 一直作答到出現結算頁或成績單。回傳 { end: 'result'|'report'|'stuck'|'max', steps, actions }
 * 卡住（連續 4 次畫面沒變）時會截圖到 OUT/stuck-*.png。
 */
export async function autoPlay(page, { maxSteps = 260, stepMs = 700 } = {}) {
  let last = ''
  let stuck = 0
  const actions = []
  for (let i = 0; i < maxSteps; i++) {
    if (await page.locator('.result-panel').count()) return { end: 'result', steps: i, actions }
    if (await page.locator('.exam-report').count()) return { end: 'report', steps: i, actions }
    const a = await act(page).catch(() => null)
    await wait(page, a?.startsWith('按「跳過') ? 1500 : stepMs)
    const t = await text(page)
    if (!a || t === last) {
      if (++stuck >= 4) {
        ensureDir(OUT)
        await page.screenshot({ path: `${OUT}stuck-${Date.now()}.png`, fullPage: true }).catch(() => {})
        return { end: 'stuck', steps: i, actions, screen: t.slice(0, 200) }
      }
    } else stuck = 0
    last = t
    if (a) actions.push(a)
  }
  return { end: 'max', steps: maxSteps, actions }
}
