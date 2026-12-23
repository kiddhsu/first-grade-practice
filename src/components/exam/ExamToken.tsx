import { useContext } from 'react'
import { TokenIconsContext } from './tokenIcons'

/**
 * 題目裡的一個「東西」：一般文字／emoji，或 shape:種類:顏色 的形狀
 * 形狀種類：circle 圓形、triangle 三角形、square 正方形、rect 長方形
 */
export function ExamToken({ token, size = 44 }: { token: string; size?: number }) {
  const icons = useContext(TokenIconsContext)
  const icon = icons?.[token]
  if (icon) {
    return <img className="exam-token exam-token--img" src={`${import.meta.env.BASE_URL}${icon}`} alt="" draggable={false} />
  }
  if (!token.startsWith('shape:')) return <span className="exam-token">{token}</span>
  const [, kind, color] = token.split(':')
  return (
    <svg className="exam-token exam-token--shape" viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      {kind === 'circle' && <circle cx="20" cy="20" r="16" fill={color} />}
      {kind === 'triangle' && <polygon points="20,4 37,35 3,35" fill={color} />}
      {kind === 'square' && <rect x="4" y="4" width="32" height="32" rx="2" fill={color} />}
      {kind === 'rect' && <rect x="1" y="11" width="38" height="18" rx="2" fill={color} />}
    </svg>
  )
}

/** 一段文字裡有對應圖檔的 emoji 換成圖（例如答錯時的「正確答案：👩媽媽」） */
export function IconText({ text }: { text: string }) {
  const icons = useContext(TokenIconsContext)
  if (!icons) return <>{text}</>
  // 長的先比，避免 👩‍🦰 被拆成 👩
  const keys = Object.keys(icons).sort((a, b) => b.length - a.length)
  const re = new RegExp(`(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'u')
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 ? <ExamToken key={i} token={part} /> : part,
      )}
    </>
  )
}
