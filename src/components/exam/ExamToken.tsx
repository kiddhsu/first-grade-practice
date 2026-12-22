/**
 * 題目裡的一個「東西」：一般文字／emoji，或 shape:種類:顏色 的形狀
 * 形狀種類：circle 圓形、triangle 三角形、square 正方形、rect 長方形
 */
export function ExamToken({ token, size = 44 }: { token: string; size?: number }) {
  if (!token.startsWith('shape:')) return <span className="exam-token">{token}</span>
  const [, kind, color] = token.split(':')
  return (
    <svg className="exam-token exam-token--shape" viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      {kind === 'circle' && <circle cx="20" cy="20" r="16" fill={color} />}
      {kind === 'triangle' && <polygon points="20,4 37,35 3,35" fill={color} />}
      {kind === 'square' && <rect x="6" y="6" width="28" height="28" rx="2" fill={color} />}
      {kind === 'rect' && <rect x="1" y="11" width="38" height="18" rx="2" fill={color} />}
    </svg>
  )
}
