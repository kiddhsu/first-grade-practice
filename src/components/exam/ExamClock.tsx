import type { CSSProperties } from 'react'

type Props = {
  hour: number
  minute: number
  /** 不畫長針 */
  noMinute?: boolean
  /** 脫落的數字（顯示成空格） */
  missing?: number[]
  /** 目前要填的空格 */
  highlight?: number
  caption?: string
  /** 可點數字（畫長針用） */
  onTapNumber?: (n: number) => void
  /** 孩子點選的數字：長針指過去 */
  picked?: number | null
  pickedState?: 'ok' | 'wrong' | null
  /** 揭曉正解時額外畫出的長針位置（數字） */
  revealNumber?: number | null
  disabled?: boolean
  size?: number
}

const NUMS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

function polar(deg: number, r: number) {
  const rad = (deg * Math.PI) / 180
  return { x: Math.sin(rad) * r, y: -Math.cos(rad) * r }
}

function Hand({
  deg,
  length,
  width,
  color,
  arrow,
  dashed,
}: {
  deg: number
  length: number
  width: number
  color: string
  arrow?: boolean
  dashed?: boolean
}) {
  const tip = polar(deg, length)
  const tail = polar(deg + 180, 10)
  const head = arrow
    ? [polar(deg, length + 8), polar(deg - 7, length - 6), polar(deg + 7, length - 6)]
    : null
  return (
    <g>
      <line
        x1={tail.x}
        y1={tail.y}
        x2={tip.x}
        y2={tip.y}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dashed ? '6 6' : undefined}
      />
      {head && (
        <polygon
          points={head.map((p) => `${p.x},${p.y}`).join(' ')}
          fill={color}
        />
      )}
    </g>
  )
}

/** 一年級鐘面：粗短的短針、細長帶箭頭的長針（對齊考卷提示） */
export function ExamClock({
  hour,
  minute,
  noMinute = false,
  missing = [],
  highlight,
  caption,
  onTapNumber,
  picked = null,
  pickedState = null,
  revealNumber = null,
  disabled = false,
  size = 180,
}: Props) {
  const hourDeg = (hour % 12) * 30 + minute * 0.5
  const minuteDeg = minute * 6
  const tappable = Boolean(onTapNumber) && !disabled

  return (
    <figure className="exam-clock">
      <svg
        viewBox="-100 -100 200 200"
        width={size}
        height={size}
        // 平板上用這個大小乘上倍數放大（見 index.css）
        style={{ '--clock-size': `${size}px` } as CSSProperties}
        role="img"
        aria-label={caption ?? '時鐘'}
      >
        <circle r="94" className="exam-clock__rim" />
        <circle r="86" className="exam-clock__face" />
        {Array.from({ length: 60 }, (_, i) => {
          const big = i % 5 === 0
          const a = polar(i * 6, 86)
          const b = polar(i * 6, big ? 77 : 81)
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              className={big ? 'exam-clock__tick exam-clock__tick--big' : 'exam-clock__tick'}
            />
          )
        })}
        {NUMS.map((n) => {
          const p = polar(n * 30, 64)
          const isMissing = missing.includes(n)
          const isHi = highlight === n
          const isPicked = picked === n
          return (
            <g
              key={n}
              className={[
                'exam-clock__num',
                tappable ? 'exam-clock__num--tap' : '',
                isPicked && pickedState ? `exam-clock__num--${pickedState}` : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={tappable ? () => onTapNumber?.(n) : undefined}
              role={tappable ? 'button' : undefined}
              aria-label={tappable ? `指向 ${n}` : undefined}
            >
              {tappable && <circle cx={p.x} cy={p.y} r="15" className="exam-clock__hit" />}
              {isMissing ? (
                <rect
                  x={p.x - 12}
                  y={p.y - 12}
                  width="24"
                  height="24"
                  rx="5"
                  className={isHi ? 'exam-clock__box exam-clock__box--hi' : 'exam-clock__box'}
                />
              ) : (
                <text x={p.x} y={p.y} dy="0.36em" textAnchor="middle">
                  {n}
                </text>
              )}
              {isHi && (
                <text x={p.x} y={p.y} dy="0.36em" textAnchor="middle" className="exam-clock__q">
                  ?
                </text>
              )}
            </g>
          )
        })}
        <Hand deg={hourDeg} length={42} width={9} color="var(--label)" />
        {!noMinute && <Hand deg={minuteDeg} length={66} width={3.5} color="var(--candy)" arrow />}
        {picked != null && (
          <Hand
            deg={picked * 30}
            length={66}
            width={3.5}
            color={pickedState === 'wrong' ? 'var(--danger)' : 'var(--candy)'}
            arrow
          />
        )}
        {revealNumber != null && revealNumber !== picked && (
          <Hand deg={revealNumber * 30} length={66} width={3.5} color="var(--ok)" arrow dashed />
        )}
        <circle r="6" className="exam-clock__pin" />
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
