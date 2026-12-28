/**
 * 手寫寫錯時，判斷是不是「筆畫寫對了、只是位置偏掉」，給方向提示。
 * 座標是 hanzi-writer 內部的字座標（約 1024 格、y 往上）：
 *   onMistake 的 drawnPath.points 和筆順資料的 medians 用的是同一套。
 */

type Pt = { x: number; y: number }

/**
 * 提示那一筆畫的速度。hanzi-writer 預設 2：畫出來加淡掉不到半秒，孩子看不清楚；
 * 0.4 約畫 0.8 秒、再花一樣的時間淡掉，一次大約亮 1.5 秒
 */
export const STROKE_HIGHLIGHT_SPEED = 0.4
/** 同一筆錯這麼多次就亮出那一筆（和 hanzi-writer 的 showHintAfterMisses 一致） */
export const HINT_AFTER_MISSES = 3
/** 亮出提示後，每隔這麼久再亮一次，直到這一筆寫對 */
export const HINT_REPLAY_MS = 2500

/** 偏移超過這麼多（約 1/11 格）才算「位置偏了」 */
const OFFSET_MIN = 90

const center = (ps: Pt[]) => ({
  x: ps.reduce((s, p) => s + p.x, 0) / ps.length,
  y: ps.reduce((s, p) => s + p.y, 0) / ps.length,
})

const span = (ps: Pt[]) => ({ x: ps[ps.length - 1].x - ps[0].x, y: ps[ps.length - 1].y - ps[0].y })

/**
 * 形狀與方向和標準筆畫一致、但位置偏掉時，回傳「往哪邊」；否則回傳 null。
 * 例：寫得太高 → '下面'；太偏左上 → '右下'
 */
export function strokeOffsetDirection(drawn: Pt[], median: number[][]): string | null {
  if (drawn.length < 2 || median.length < 2) return null
  const expected = median.map(([x, y]) => ({ x, y }))

  // 形狀：起點到終點的方向要接近、長度不能差太多
  const vd = span(drawn)
  const ve = span(expected)
  const ld = Math.hypot(vd.x, vd.y)
  const le = Math.hypot(ve.x, ve.y)
  if (ld < 1 || le < 1) return null
  const cos = (vd.x * ve.x + vd.y * ve.y) / (ld * le)
  const ratio = ld / le
  if (cos < 0.8 || ratio < 0.5 || ratio > 2) return null

  // 位置：整筆的中心點差多少（y 往上，寫太高 dy > 0 → 要往下）
  const cd = center(drawn)
  const ce = center(expected)
  const dx = cd.x - ce.x
  const dy = cd.y - ce.y
  const h = dx > OFFSET_MIN ? '左' : dx < -OFFSET_MIN ? '右' : ''
  const v = dy > OFFSET_MIN ? '下' : dy < -OFFSET_MIN ? '上' : ''
  if (h && v) return `${h}${v}`
  if (v) return `${v}面`
  if (h) return `${h}邊`
  return null
}

export type MistakeReason = { kind: 'backwards' } | { kind: 'offset'; dir: string } | { kind: 'other' }

/** 一筆寫錯的原因：寫反方向／形狀對但位置偏（附方向）／其他 */
export function mistakeReason(
  d: { isBackwards: boolean; drawnPath: { points: Pt[] } },
  median: number[][] | undefined,
): MistakeReason {
  if (d.isBackwards) return { kind: 'backwards' }
  const dir = strokeOffsetDirection(d.drawnPath.points, median ?? [])
  return dir ? { kind: 'offset', dir } : { kind: 'other' }
}

/** 寫字格下面要一起露出來的高度：寫錯原因、按鈕 */
const BELOW_WRITER = 110

/**
 * 把寫字格和下面的提示一起捲進畫面（橫放時格子可能在畫面下方，而格子上拖曳是寫字、不能捲動）。
 * 已經看得到就不動；往下捲也不會把格子頂端捲出畫面。
 */
export function revealWriter(el: HTMLElement | null) {
  if (!el) return
  requestAnimationFrame(() => {
    const r = el.getBoundingClientRect()
    let dy = 0
    if (r.top < 0) dy = r.top - 8
    else {
      const need = r.bottom + BELOW_WRITER - window.innerHeight
      if (need > 0) dy = Math.min(need, r.top - 8)
    }
    if (dy === 0) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollBy({ top: dy, behavior: reduce ? 'auto' : 'smooth' })
  })
}
