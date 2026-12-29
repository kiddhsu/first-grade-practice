import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { shuffle } from '../../lib/speech'
import { useFx } from '../../lib/soundContext'
import { useWordVoice } from '../../lib/wordVoice'
import { ChoiceGrid } from '../ChoiceGrid'
import type { ExamBar, ExamStep, ExamVisual } from '../../content/exam/types'
import { DragArea, DragButton, DropZone } from './Dnd'
import { ExamClock } from './ExamClock'
import { ExamToken } from './ExamToken'
import { BigChar, WriteStep } from './ExamWriting'

type StepProps<K extends ExamStep['kind']> = {
  step: Extract<ExamStep, { kind: K }>
  /** 已作答（鎖住輸入） */
  done: boolean
  /** 作答結果，用來揭曉正解（模擬考一律 null） */
  result: 'ok' | 'wrong' | null
  /** false：模擬考，不揭曉對錯 */
  reveal: boolean
  /** ok：是否答對；given：孩子的作答內容（檢討用） */
  onAnswer: (ok: boolean, given: string) => void
}

const OP_LABEL = { '+': '＋', '-': '－' } as const

/** 答錯時顯示的正解文字 */
export function examAnswerText(step: ExamStep): string {
  switch (step.kind) {
    case 'write':
      return `寫出「${step.char}」`
    case 'choice':
      return step.answer
    case 'number':
      return `${step.answer}${step.unit ? ` ${step.unit}` : ''}`
    case 'equation':
      return [{ a: step.a, b: step.b, c: step.c }, ...(step.alts ?? [])]
        .map((e) => `${e.a} ${OP_LABEL[step.op]} ${e.b} ＝ ${e.c}`)
        .join('　或　') + (step.notSameAs != null ? '（要和買法一不一樣）' : '')
    case 'multi':
      return step.answers.join('、')
    case 'order':
      return step.answerOrder.map((s, i) => `${i + 1}. ${s}`).join('\n')
    case 'draw':
      return step.groups.map((g) => `${g.label}畫 ${g.count} 個 ○`).join('，')
    case 'groupTen':
      return `圈出 ${Math.floor(step.count / 10)} 排（每排 10 個）`
    case 'clockTap':
      return `長針指著 ${step.answer}`
    case 'takeAway':
      return step.mark === 'count'
        ? `點 ${step.take} 個`
        : `劃掉 ${step.take} 個，剩下 ${step.total - step.take} 個`
    case 'tapOne':
      return step.labels?.[step.answer] ?? step.items[step.answer]
    case 'punctPlace':
      return `${step.text.slice(0, step.at)}${step.mark}${step.text.slice(step.at)}`
    case 'match':
      return step.left
        .map((l, i) => `${l} → ${step.rightLabels?.[step.pairs[i]] ?? step.right[step.pairs[i]]}`)
        .join('\n')
    case 'align':
      return pickBar(step.bars, step.ask).label
    case 'sortBins':
      return step.bins
        .map((b, i) => `${b}：${step.items.filter((it) => it.bin === i).map((it) => it.name).join('、') || '沒有'}`)
        .join('\n')
    case 'payCoins': {
      // 從錢包裡由大到小拿，寫出具體要拿哪些錢
      let left = step.amount
      const used: Record<number, number> = {}
      for (const c of [...step.coins].sort((x, y) => y - x)) {
        if (c <= left) {
          left -= c
          used[c] = (used[c] ?? 0) + 1
        }
      }
      const parts = [10, 5, 1].filter((c) => used[c]).map((c) => `${used[c]} 個 ${c} 元`)
      return left === 0 ? `${parts.join('、')}，剛好 ${step.amount} 元` : `拿出剛好 ${step.amount} 元`
    }
    case 'setClock':
      return `短針指著 ${step.hour}${step.minute === 30 ? `（會走到 ${step.hour} 和 ${(step.hour % 12) + 1} 中間）` : ''}，長針指著 ${step.minute === 30 ? 6 : 12}`
  }
}

/** 最長／最短的那一條 */
function pickBar(bars: ExamBar[], ask: 'long' | 'short') {
  return [...bars].sort((x, y) => (ask === 'long' ? y.length - x.length : x.length - y.length))[0]
}

/** 格子上的長條：每格一樣寬，offset 是起點往右空幾格 */
function BarRows({
  bars,
  grid,
  ruler,
  offsets,
  onTap,
}: {
  bars: ExamBar[]
  grid?: boolean
  ruler?: boolean
  offsets?: number[]
  onTap?: (i: number) => void
}) {
  const cells = Math.max(...bars.map((b, i) => (offsets?.[i] ?? b.offset ?? 0) + b.length))
  return (
    <div className={`play-bars${grid ? ' play-bars--grid' : ''}`} style={{ ['--cells' as string]: cells }}>
      {bars.map((b, i) => {
        const off = offsets?.[i] ?? b.offset ?? 0
        const bar = (
          <span
            className="play-bars__bar"
            style={{ background: b.color, marginLeft: `calc(var(--cell) * ${off})`, width: `calc(var(--cell) * ${b.length})` }}
          />
        )
        return (
          <div key={b.label} className="play-bars__row">
            <span className="play-bars__label">{b.label}</span>
            {onTap ? (
              <button
                type="button"
                className="play-bars__track play-bars__track--tap"
                onClick={() => onTap(i)}
                aria-label={off ? `把${b.label}推到起點` : `${b.label}，已經在起點`}
              >
                {bar}
              </button>
            ) : (
              <div className="play-bars__track">{bar}</div>
            )}
          </div>
        )
      })}
      {ruler && (
        <div className="play-bars__row" aria-hidden>
          <span className="play-bars__label">尺</span>
          <div className="play-ruler" style={{ width: `calc(var(--cell) * ${cells})` }}>
            {Array.from({ length: cells + 1 }, (_, k) => (
              <span key={k} className="play-ruler__tick" style={{ left: `calc(var(--cell) * ${k})` }}>
                {k}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/** 十格板：一板 10 格（兩排各 5 格），a 個紅點、再 b 個藍點，最後 crossed 個打 ✕ */
function TenFrames({ a, b, crossed }: { a: number; b: number; crossed: number }) {
  const filled = a + b
  const boards = Math.max(1, Math.ceil(filled / 10))
  return (
    <div className="play-frames" role="img" aria-label={`十格板：${a}${b ? ` 和 ${b}` : ''}`}>
      {Array.from({ length: boards }, (_, f) => (
        <div key={f} className="play-frame">
          {Array.from({ length: 10 }, (_, c) => {
            const i = f * 10 + c
            const kind = i < a ? 'a' : i < filled ? 'b' : ''
            const x = kind && i >= filled - crossed
            return (
              <span key={c} className="play-frame__cell">
                {kind && <span className={`play-frame__dot play-frame__dot--${kind}${x ? ' play-crossed' : ''}`} />}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}

const WEEK = ['日', '一', '二', '三', '四', '五', '六']

/** 月曆：一個月的日期格子，marks 圈起來 */
function MonthCalendar({
  month,
  startDay,
  days,
  marks = [],
}: {
  month: number
  startDay: number
  days: number
  marks?: number[]
}) {
  return (
    <div className="play-cal">
      <div className="play-cal__title">{month} 月</div>
      <div className="play-cal__grid">
        {WEEK.map((w) => (
          <span key={w} className="play-cal__head">
            {w}
          </span>
        ))}
        {Array.from({ length: startDay }, (_, i) => (
          <span key={`e${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => (
          <span key={i} className={`play-cal__day${marks.includes(i + 1) ? ' play-cal__day--mark' : ''}`}>
            {i + 1}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ───────────── 圖示 ───────────── */

/** revealed：已作答而且要揭曉答案（練習模式），大字卡會播筆順 */
export function ExamVisualView({ visual, revealed = false }: { visual: ExamVisual; revealed?: boolean }) {
  if (visual.type === 'bigChar') {
    return <BigChar char={visual.char} revealed={revealed} />
  }
  if (visual.type === 'clock') {
    return (
      <ExamClock
        hour={visual.hour}
        minute={visual.minute}
        noMinute={visual.noMinute}
        missing={visual.missing}
        highlight={visual.highlight}
        caption={visual.caption}
      />
    )
  }
  if (visual.type === 'clocks') {
    return (
      <div className="exam-clocks">
        {visual.items.map((c) => (
          <ExamClock key={c.caption} hour={c.hour} minute={c.minute} caption={c.caption} size={120} />
        ))}
      </div>
    )
  }
  if (visual.type === 'stars') {
    return <StarRows count={visual.count} />
  }
  if (visual.type === 'bars') {
    return <BarRows bars={visual.bars} grid={visual.grid} ruler={visual.ruler} />
  }
  if (visual.type === 'tenFrame') {
    return <TenFrames a={visual.a} b={visual.b ?? 0} crossed={visual.crossed ?? 0} />
  }
  if (visual.type === 'coins') {
    return (
      <div className="math-coins" role="img" aria-label={`硬幣：${visual.coins.map((c) => `${c} 元`).join('、')}`}>
        {visual.coins.map((c, i) => (
          <span key={i} className={`coin coin--${c}`}>
            {c}
          </span>
        ))}
      </div>
    )
  }
  if (visual.type === 'calendar') {
    return <MonthCalendar {...visual} />
  }
  if (visual.type === 'row') {
    return (
      <div className="play-row">
        <span className="play-row__end">前面</span>
        <div className="play-row__items">
          {visual.items.map((t, i) => (
            <ExamToken key={i} token={t} size={36} />
          ))}
        </div>
        <span className="play-row__end">後面</span>
      </div>
    )
  }
  if (visual.type === 'shapeSet') {
    return (
      <div className="play-shapes" aria-hidden>
        {visual.items.map((t, i) => (
          <ExamToken key={i} token={t} size={40} />
        ))}
      </div>
    )
  }
  if (visual.type === 'shapes') {
    return (
      <div className="exam-shapes" aria-hidden>
        <div className="exam-shapes__row">
          {Array.from({ length: visual.circles }, (_, i) => (
            <span key={i} className="exam-shape exam-shape--circle" />
          ))}
        </div>
        <hr />
        <div className="exam-shapes__row">
          {Array.from({ length: visual.squares }, (_, i) => (
            <span key={i} className="exam-shape exam-shape--square" />
          ))}
        </div>
      </div>
    )
  }
  if (visual.type === 'table') {
    return (
      <div className="exam-table-wrap">
        <table className="exam-table">
          <thead>
            <tr>
              {visual.head.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visual.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  if (visual.type === 'groups') {
    return (
      <div className="play-groups">
        {visual.groups.map((g, i) => (
          <div key={i} className="play-groups__pile">
            <div className="play-groups__items" role="img" aria-label={`${g.count} 個`}>
              {g.count === 0 ? (
                <span className="play-groups__empty">空空的</span>
              ) : (
                Array.from({ length: g.count }, (_, k) => (
                  <span
                    key={k}
                    className={k >= g.count - (g.crossed ?? 0) ? 'play-crossed' : undefined}
                  >
                    <ExamToken token={g.emoji} />
                  </span>
                ))
              )}
            </div>
            {g.label && <span className="play-groups__label">{g.label}</span>}
          </div>
        ))}
      </div>
    )
  }
  if (visual.type === 'cards') {
    return (
      <div className="exam-cards">
        {visual.values.map((v) => (
          <span
            key={v}
            className={`exam-card${visual.crossed.includes(v) ? ' exam-card--crossed' : ''}`}
          >
            {v}
          </span>
        ))}
      </div>
    )
  }
  return null
}

function StarRows({
  count,
  circled = [],
  onTapRow,
  shakeRow = null,
}: {
  count: number
  circled?: number[]
  onTapRow?: (row: number) => void
  shakeRow?: number | null
}) {
  const rows: number[] = []
  for (let left = count; left > 0; left -= 10) rows.push(Math.min(10, left))
  return (
    <div className="exam-stars">
      {rows.map((n, r) => {
        const cls = [
          'exam-stars__row',
          circled.includes(r) ? 'exam-stars__row--circled' : '',
          shakeRow === r ? 'exam-stars__row--shake' : '',
          onTapRow ? 'exam-stars__row--tap' : '',
        ]
          .filter(Boolean)
          .join(' ')
        const content = Array.from({ length: n }, (_, i) => <span key={i}>☆</span>)
        return onTapRow ? (
          <button
            key={r}
            type="button"
            className={cls}
            onClick={() => onTapRow(r)}
            aria-label={`第 ${r + 1} 排，${n} 個`}
            aria-pressed={circled.includes(r)}
          >
            {content}
          </button>
        ) : (
          <div key={r} className={cls}>
            {content}
          </div>
        )
      })}
    </div>
  )
}

/* ───────────── 鍵盤 ───────────── */

function Keypad({
  keys,
  onKey,
  disabled,
}: {
  keys: string[]
  onKey: (k: string) => void
  disabled: boolean
}) {
  return (
    <div className="exam-keypad">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          className={`exam-key${k === '確定' ? ' exam-key--ok' : ''}${'＋－＝'.includes(k) ? ' exam-key--op' : ''}`}
          disabled={disabled}
          onClick={() => onKey(k)}
        >
          {k}
        </button>
      ))}
    </div>
  )
}

/* ───────────── 各題型 ───────────── */

function ChoiceStep({ step, done, reveal, onAnswer }: StepProps<'choice'>) {
  const long = step.choices.some((c) => [...c].length > 4)
  return (
    <div className={`exam-choices${long ? ' exam-choices--long' : ''}`}>
      <ChoiceGrid
        choices={step.choices}
        roundKey={step.prompt}
        locked={done}
        reveal={reveal}
        onPick={(c, ok) => onAnswer(ok, c)}
        isCorrect={(c) => c === step.answer}
      />
    </div>
  )
}

function NumberStep({ step, done, result, onAnswer }: StepProps<'number'>) {
  const [value, setValue] = useState('')
  const onKey = (k: string) => {
    if (k === '⌫') return setValue((v) => v.slice(0, -1))
    if (k === '確定') {
      if (!value) return
      onAnswer(Number(value) === step.answer, `${Number(value)}${step.unit ? ` ${step.unit}` : ''}`)
      return
    }
    setValue((v) => (v.length >= 2 ? v : v === '0' ? k : v + k))
  }
  return (
    <div className="exam-input">
      <div className="exam-answer-line">
        <span className="muted">答：</span>
        <span
          className={`exam-slot exam-slot--focus${result ? ` exam-slot--${result}` : ''}`}
        >
          {value || '\u00a0'}
        </span>
        {step.unit && <span className="exam-unit">{step.unit}</span>}
      </div>
      <Keypad
        keys={['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '確定']}
        onKey={onKey}
        disabled={done}
      />
    </div>
  )
}

type Slots = [string, string, string, string]

/** 列算式四個空格給螢幕閱讀器的名稱 */
const SLOT_NAMES = ['第一個數', '加號或減號', '第二個數', '答案']

function EquationStep({ step, done, result, onAnswer }: StepProps<'equation'>) {
  const [slots, setSlots] = useState<Slots>(['', '', '', ''])
  const [focus, setFocus] = useState(0)
  const [hint, setHint] = useState('')

  const put = (i: number, v: string) => {
    const next = [...slots] as Slots
    next[i] = v
    setSlots(next)
    return next
  }

  const onKey = (k: string) => {
    if (k !== '確定') setHint('')
    if (k === '確定') {
      const empty = slots.findIndex((s) => !s)
      if (empty >= 0) {
        // 還有空格：把游標移過去，並告訴孩子
        setFocus(empty)
        setHint(empty === 1 ? '還沒選＋或－喔' : '還有空格沒填，先點那一格再按數字')
        return
      }
      setHint('')
      const [a, op, b, c] = slots
      const na = Number(a)
      const nb = Number(b)
      const nc = Number(c)
      const sym = OP_LABEL[step.op]
      const targets = [{ a: step.a, b: step.b, c: step.c }, ...(step.alts ?? [])]
      const ok =
        op === sym &&
        targets.some(
          (t) =>
            nc === t.c &&
            ((na === t.a && nb === t.b) ||
              (Boolean(step.commutative) && step.op === '+' && na === t.b && nb === t.a)),
        )
      onAnswer(ok, `${a} ${op} ${b} ＝ ${c}`)
      return
    }
    if (k === '⌫') {
      if (slots[focus]) {
        put(focus, focus === 1 ? '' : slots[focus].slice(0, -1))
      } else if (focus > 0) {
        const prev = focus - 1
        setFocus(prev)
        put(prev, prev === 1 ? '' : slots[prev].slice(0, -1))
      }
      return
    }
    if (k === '＋' || k === '－') {
      put(1, k)
      setFocus(2)
      return
    }
    if (k === '＝') {
      setFocus(3)
      return
    }
    // 數字
    const target = focus === 1 ? 2 : focus
    if (focus === 1) setFocus(2)
    const cur = slots[target]
    const nextVal = cur.length >= 2 ? cur : cur === '0' ? k : cur + k
    put(target, nextVal)
  }

  const slotCls = (i: number) =>
    [
      'exam-slot',
      i === 1 ? 'exam-slot--op' : '',
      !done && focus === i ? 'exam-slot--focus' : '',
      result ? `exam-slot--${result}` : '',
    ]
      .filter(Boolean)
      .join(' ')

  const slotLabel = (i: number) =>
    `${SLOT_NAMES[i]}${slots[i] ? `：${slots[i]}` : '，還沒填'}`

  return (
    <div className="exam-input">
      <div className="exam-answer-line exam-equation">
        <span className="muted">算式：</span>
        {[0, 1, 2].map((i) => (
          <button
            key={i}
            type="button"
            className={slotCls(i)}
            disabled={done}
            onClick={() => setFocus(i)}
            aria-label={slotLabel(i)}
          >
            {slots[i] || '\u00a0'}
          </button>
        ))}
        <span className="exam-eq">＝</span>
        <button
          type="button"
          className={slotCls(3)}
          disabled={done}
          onClick={() => setFocus(3)}
          aria-label={slotLabel(3)}
        >
          {slots[3] || '\u00a0'}
        </button>
      </div>
      <Keypad
        keys={['1', '2', '3', '＋', '4', '5', '6', '－', '7', '8', '9', '＝', '⌫', '0', '確定']}
        onKey={onKey}
        disabled={done}
      />
      {hint && !done && <p className="exam-mini-msg" role="status">{hint}</p>}
    </div>
  )
}

function MultiStep({ step, done, result, onAnswer }: StepProps<'multi'>) {
  const [picked, setPicked] = useState<string[]>([])
  const toggle = (c: string) =>
    setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))
  const submit = () => {
    if (!picked.length) return
    const ok =
      picked.length === step.answers.length && step.answers.every((a) => picked.includes(a))
    onAnswer(ok, picked.join('、'))
  }
  return (
    <div className="exam-input">
      <div className="exam-multi">
        {step.choices.map((c) => {
          const on = picked.includes(c)
          const isAns = step.answers.includes(c) && result !== null
          const cls = [
            'exam-pick',
            on ? 'exam-pick--on' : '',
            result && isAns ? 'exam-pick--correct' : '',
            result && on && !isAns ? 'exam-pick--wrong' : '',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <button key={c} type="button" className={cls} disabled={done} onClick={() => toggle(c)}>
              <span className="exam-pick__box" aria-hidden>
                {on ? '✓' : ''}
              </span>
              {c}
            </button>
          )
        })}
      </div>
      <button type="button" className="btn btn-primary exam-submit" disabled={done || !picked.length} onClick={submit}>
        確定
      </button>
    </div>
  )
}

/** 一出現就已經是正確順序：換一個順序顯示，免得照著點一遍就答對 */
function scrambledItems(items: string[], answerOrder: string[]) {
  const same = (a: string[]) => a.length === answerOrder.length && a.every((x, i) => x === answerOrder[i])
  if (items.length < 2 || !same(items)) return items
  for (let n = 0; n < 10; n++) {
    const next = shuffle(items)
    if (!same(next)) return next
  }
  return [...items.slice(1), items[0]]
}

function OrderStep({ step, done, result, onAnswer }: StepProps<'order'>) {
  const [seq, setSeq] = useState<string[]>([])
  const items = useMemo(() => scrambledItems(step.items, step.answerOrder), [step.items, step.answerOrder])
  const say = useWordVoice()
  const tap = (item: string) => {
    if (!seq.includes(item)) say?.(item)
    setSeq((s) => (s.includes(item) ? s.filter((x) => x !== item) : [...s, item]))
  }
  const submit = () => {
    if (seq.length !== step.items.length) return
    onAnswer(
      seq.every((s, i) => s === step.answerOrder[i]),
      seq.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    )
  }
  return (
    <div className="exam-input">
      {step.preview && (
        <p className="play-preview" aria-live="polite">
          {seq.join('') || '點下面的語詞，排出句子'}
        </p>
      )}
      <div className="exam-order">
        {items.map((item) => {
          const n = seq.indexOf(item)
          const right = step.answerOrder.indexOf(item) + 1
          const wrongHere = result === 'wrong' && n >= 0 && n + 1 !== right
          return (
            <button
              key={item}
              type="button"
              className={`exam-order__item${n >= 0 ? ' exam-order__item--on' : ''}${wrongHere ? ' exam-order__item--wrong' : ''}${result === 'ok' ? ' exam-order__item--ok' : ''}`}
              disabled={done}
              onClick={() => tap(item)}
            >
              <span className="exam-order__badge">{n >= 0 ? n + 1 : ''}</span>
              <span className="exam-order__text">{item}</span>
              {result === 'wrong' && <span className="exam-order__right">正解 {right}</span>}
            </button>
          )
        })}
      </div>
      <div className="exam-row-actions">
        <button type="button" className="btn btn-ghost" disabled={done || !seq.length} onClick={() => setSeq([])}>
          重排
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={done || seq.length !== step.items.length}
          onClick={submit}
        >
          確定
        </button>
      </div>
    </div>
  )
}

function DrawStep({ step, done, result, onAnswer }: StepProps<'draw'>) {
  const [counts, setCounts] = useState(() => step.groups.map(() => 0))
  const change = (i: number, d: number) =>
    setCounts((cs) => cs.map((c, j) => (j === i ? Math.max(0, Math.min(10, c + d)) : c)))
  return (
    <div className="exam-input">
      {step.groups.map((g, i) => (
        <div key={g.label} className="exam-draw">
          <span className="exam-draw__label">{g.label}</span>
          <div className="exam-draw__canvas" role="img" aria-label={`${counts[i]} 個圈`}>
            {Array.from({ length: counts[i] }, (_, k) => (
              <span key={k} className="exam-draw__circle">
                ○
              </span>
            ))}
            {result === 'wrong' && counts[i] !== g.count && (
              <span className="exam-draw__hint">要 {g.count} 個</span>
            )}
          </div>
          <div className="exam-draw__btns">
            <button type="button" className="exam-key" disabled={done} onClick={() => change(i, 1)}>
              ＋○
            </button>
            <button type="button" className="exam-key" disabled={done || !counts[i]} onClick={() => change(i, -1)}>
              擦掉
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="btn btn-primary exam-submit"
        disabled={done || counts.every((c) => c === 0)}
        onClick={() =>
          onAnswer(
            step.groups.every((g, i) => g.count === counts[i]),
            step.groups.map((g, i) => `${g.label}畫 ${counts[i]} 個 ○`).join('，'),
          )
        }
      >
        畫好了
      </button>
    </div>
  )
}

function GroupTenStep({ step, done, reveal, onAnswer }: StepProps<'groupTen'>) {
  const full = Math.floor(step.count / 10)
  const [circled, setCircled] = useState<number[]>([])
  const [slip, setSlip] = useState(false)
  const [shakeRow, setShakeRow] = useState<number | null>(null)
  const [msg, setMsg] = useState('')

  const tapRow = (r: number) => {
    if (done) return
    const rowSize = Math.min(10, step.count - r * 10)
    if (rowSize < 10) {
      setSlip(true)
      if (reveal) {
        setShakeRow(r)
        setMsg(`這一排只有 ${rowSize} 個，不到 10 個不能圈喔！`)
        window.setTimeout(() => setShakeRow(null), 500)
      }
      return
    }
    setMsg('')
    const next = circled.includes(r) ? circled.filter((x) => x !== r) : [...circled, r]
    setCircled(next)
    if (next.length === full) {
      onAnswer(!slip, slip ? '圈到不滿 10 個的那一排' : `圈出 ${full} 排`)
    }
  }

  return (
    <div className="exam-input">
      <StarRows count={step.count} circled={circled} onTapRow={tapRow} shakeRow={shakeRow} />
      <p className="exam-mini-msg" aria-live="polite">
        {msg || `已經圈了 ${circled.length} 排`}
      </p>
    </div>
  )
}

function ClockTapStep({ step, done, result, onAnswer }: StepProps<'clockTap'>) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <div className="exam-input">
      <ExamClock
        hour={step.hour}
        minute={step.minute}
        noMinute
        size={220}
        picked={picked}
        pickedState={result}
        revealNumber={result === 'wrong' ? step.answer : null}
        disabled={done}
        onTapNumber={(n) => {
          setPicked(n)
          onAnswer(n === step.answer, `長針指著 ${n}`)
        }}
      />
      <p className="exam-mini-msg">{picked == null ? '點一下數字，長針就會指過去' : `長針指著 ${picked}`}</p>
    </div>
  )
}

function TakeAwayStep({ step, done, result, onAnswer }: StepProps<'takeAway'>) {
  const [crossed, setCrossed] = useState<number[]>([])
  const count = step.mark === 'count'
  const verb = count ? '點了' : '劃掉'
  const toggle = (i: number) =>
    setCrossed((cs) => (cs.includes(i) ? cs.filter((x) => x !== i) : [...cs, i]))
  return (
    <div className="exam-input">
      <div className="play-take" role="group" aria-label={`一共 ${step.total} 個，${verb} ${crossed.length} 個`}>
        {Array.from({ length: step.total }, (_, i) => {
          const on = crossed.includes(i)
          return (
            <button
              key={i}
              type="button"
              className={`play-take__item${on ? (count ? ' play-take__item--counted' : ' play-take__item--crossed') : ''}`}
              disabled={done}
              aria-pressed={on}
              onClick={() => toggle(i)}
            >
              {step.emoji}
              {count && on && <span className="play-take__no">{crossed.indexOf(i) + 1}</span>}
            </button>
          )
        })}
      </div>
      <p className="exam-mini-msg" aria-live="polite">
        {result === 'wrong'
          ? `要${count ? '點' : '劃掉'} ${step.take} 個，你${verb} ${crossed.length} 個`
          : `已經${verb} ${crossed.length} 個（再點一次可以取消）`}
      </p>
      <button
        type="button"
        className="btn btn-primary exam-submit"
        disabled={done || crossed.length === 0}
        onClick={() => onAnswer(crossed.length === step.take, `${verb} ${crossed.length} 個`)}
      >
        {count ? '點好了' : '劃好了'}
      </button>
    </div>
  )
}

function TapOneStep({ step, done, result, onAnswer }: StepProps<'tapOne'>) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <div className="exam-input">
      <div className="play-tap">
        {step.items.map((t, i) => {
          const cls = [
            'play-tap__item',
            picked === i && result ? `play-tap__item--${result}` : picked === i ? 'play-tap__item--picked' : '',
            result === 'wrong' && i === step.answer ? 'play-tap__item--answer' : '',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <button
              key={i}
              type="button"
              className={cls}
              disabled={done}
              aria-label={step.labels?.[i] ?? t}
              onClick={() => {
                setPicked(i)
                onAnswer(i === step.answer, step.labels?.[i] ?? t)
              }}
            >
              <ExamToken token={t} size={40} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

function AlignStep({ step, done, result, onAnswer }: StepProps<'align'>) {
  const [offsets, setOffsets] = useState(() => step.bars.map((b) => b.offset ?? 0))
  const [picked, setPicked] = useState<string | null>(null)
  const aligned = offsets.every((o) => o === 0)
  const answer = pickBar(step.bars, step.ask).label
  return (
    <div className="exam-input">
      <BarRows
        bars={step.bars}
        grid
        offsets={offsets}
        onTap={done ? undefined : (i) => setOffsets((os) => os.map((o, j) => (j === i ? 0 : o)))}
      />
      <p className="exam-mini-msg" aria-live="polite">
        {aligned ? `都對齊起點了！哪一條最${step.ask === 'long' ? '長' : '短'}？` : '先點每一條，把它推到最左邊的起點'}
      </p>
      {aligned && (
        <div className="play-tap">
          {step.bars.map((b) => (
            <button
              key={b.label}
              type="button"
              className={[
                'play-hands__btn',
                picked === b.label && result ? `play-tap__item--${result}` : '',
                result === 'wrong' && b.label === answer ? 'play-tap__item--answer' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={done}
              onClick={() => {
                setPicked(b.label)
                onAnswer(b.label === answer, b.label)
              }}
            >
              {b.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function SortBinsStep({ step, done, onAnswer }: StepProps<'sortBins'>) {
  const fx = useFx()
  const [index, setIndex] = useState(0)
  const [slips, setSlips] = useState(0)
  /** 這一個放錯幾次：錯 2 次就亮出正確的箱子 */
  const [itemSlips, setItemSlips] = useState(0)
  const [shake, setShake] = useState<number | null>(null)
  const current = step.items[index]
  const say = useWordVoice()
  const currentName = current?.name
  useEffect(() => {
    if (!say || !currentName || done) return
    // 等畫面換好再念
    const t = window.setTimeout(() => say(currentName), 500)
    return () => window.clearTimeout(t)
  }, [say, currentName, done])
  const put = (bin: number) => {
    if (done || !current) return
    if (bin !== current.bin) {
      fx.play('wrong')
      setSlips((s) => s + 1)
      setItemSlips((s) => s + 1)
      setShake(bin)
      window.setTimeout(() => setShake(null), 450)
      return
    }
    const next = index + 1
    setIndex(next)
    setItemSlips(0)
    if (next < step.items.length) fx.play('drop')
    if (next >= step.items.length) {
      onAnswer(slips === 0, slips === 0 ? '全部一次放對' : `放錯 ${slips} 次`)
    }
  }
  return (
    <DragArea onDrop={(_d, over) => put(Number(over.replace('bin-', '')))}>
      <div className="exam-input">
      <div className="play-sort__now" aria-live="polite">
        {current ? (
          <>
            <span onPointerDown={() => say?.(current.name)}>
              <DragButton key={index} id="sort-now" className="play-sort__token" disabled={done} label={current.name}>
                <ExamToken token={current.token} size={64} />
              </DragButton>
            </span>
            <span className="muted">
              第 {index + 1} / {step.items.length} 個
            </span>
          </>
        ) : (
          <span className="muted">全部放好了</span>
        )}
      </div>
      <div className="play-sort__bins">
        {step.bins.map((b, i) => (
          <DropZone
            key={b}
            id={`bin-${i}`}
            className={`play-sort__bin${shake === i ? ' play-sort__bin--shake' : ''}${itemSlips >= 2 && current?.bin === i ? ' play-sort__bin--hint' : ''}`}
            disabled={done || !current}
            onClick={() => put(i)}
          >
            <strong>{b}</strong>
            <span className="play-sort__in">
              {step.items.slice(0, index).map((it, k) =>
                it.bin === i ? <ExamToken key={k} token={it.token} size={22} /> : null,
              )}
            </span>
          </DropZone>
        ))}
      </div>
      <p className="exam-mini-msg">
        {itemSlips >= 2
          ? '看亮起來的箱子，放進去'
          : itemSlips
            ? '不是這個箱子，再想想看'
            : '把它拖進箱子，或點一下要放的箱子'}
      </p>
      </div>
    </DragArea>
  )
}

type MatchLine = { key: number; x1: number; y1: number; x2: number; y2: number }

/** 連連看：從左邊拖一條線到右邊（也可以先點左邊、再點右邊）；配好的留下一條線 */
function MatchStep({ step, done, reveal, onAnswer }: StepProps<'match'>) {
  const fx = useFx()
  const say = useWordVoice()
  const [sel, setSel] = useState<number | null>(null)
  /** 左邊第幾個連到右邊第幾個。練習只收連對的；模擬考怎麼連都收，按「確定」才算對錯 */
  const [links, setLinks] = useState<Record<number, number>>({})
  const matched = Object.keys(links).map(Number)
  const [slips, setSlips] = useState(0)
  /** 左邊第幾個連錯幾次：錯 2 次就亮出正確的圖 */
  const [leftSlips, setLeftSlips] = useState<Record<number, number>>({})
  /** 剛剛那一次是不是連錯：連對或改選別張左邊卡片就清掉，提示才不會一直說「連錯了」 */
  const [lastWrong, setLastWrong] = useState(false)
  const [shake, setShake] = useState<number | null>(null)
  const [lines, setLines] = useState<MatchLine[]>([])
  /** 拖曳中的線：從第幾個左邊拉到 (x, y) */
  const [drag, setDrag] = useState<{ from: number; x: number; y: number } | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const leftRefs = useRef<(HTMLButtonElement | null)[]>([])
  const rightRefs = useRef<(HTMLButtonElement | null)[]>([])
  const press = useRef<{ i: number; x: number; y: number; moved: boolean } | null>(null)
  /** 剛拖完線的時間：滑鼠拖完會多一下點擊要忽略；手指拖完不會有，所以只忽略 0.3 秒內的點擊 */
  const draggedAt = useRef(0)

  /** 卡片邊緣的中點（相對於連連看區塊） */
  const edge = (el: HTMLElement, side: 'left' | 'right') => {
    const box = boxRef.current!.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return { x: (side === 'right' ? r.right : r.left) - box.left, y: r.top + r.height / 2 - box.top }
  }

  // 配好的每一對畫一條線；視窗大小改變時重算位置
  useLayoutEffect(() => {
    const calc = () => {
      if (!boxRef.current) return
      const next: MatchLine[] = []
      for (const l of Object.keys(links).map(Number)) {
        const a = leftRefs.current[l]
        const b = rightRefs.current[links[l]]
        if (!a || !b) continue
        const p = edge(a, 'right')
        const q = edge(b, 'left')
        next.push({ key: l, x1: p.x, y1: p.y, x2: q.x, y2: q.y })
      }
      setLines(next)
    }
    calc()
    window.addEventListener('resize', calc)
    return () => window.removeEventListener('resize', calc)
  }, [links])

  const pickRight = (r: number, from: number | null = sel) => {
    if (done || from === null) return
    if (!reveal) {
      // 模擬考：不告訴對錯，連上就好
      setLinks((m) => ({ ...m, [from]: r }))
      setSel(null)
      fx.play('drop')
      return
    }
    if (step.pairs[from] !== r) {
      fx.play('wrong')
      setSlips((s) => s + 1)
      setLeftSlips((m) => ({ ...m, [from]: (m[from] ?? 0) + 1 }))
      setLastWrong(true)
      setShake(r)
      window.setTimeout(() => setShake(null), 450)
      return
    }
    const next = [...matched, from]
    setLinks((m) => ({ ...m, [from]: r }))
    setSel(null)
    setLastWrong(false)
    if (next.length < step.left.length) fx.play('drop')
    if (next.length === step.left.length) {
      onAnswer(slips === 0, slips === 0 ? '全部一次連對' : `連錯 ${slips} 次`)
    }
  }
  const rightDone = (r: number) => matched.some((l) => links[l] === r)
  const allLinked = matched.length === step.left.length
  const submitMock = () => {
    const ok = step.left.every((_, l) => links[l] === step.pairs[l])
    const given = step.left
      .map((t, l) => `${t}→${step.rightLabels?.[links[l]] ?? step.right[links[l]]}`)
      .join('、')
    onAnswer(ok, given)
  }
  const dragStart = drag && leftRefs.current[drag.from] ? edge(leftRefs.current[drag.from]!, 'right') : null

  return (
    <div className="exam-input">
      <div className={`play-match${reveal ? '' : ' play-match--quiet'}`} ref={boxRef}>
        <svg className="play-match__lines" aria-hidden>
          {lines.map((l) => (
            <line key={l.key} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} className="play-match__line" />
          ))}
          {drag && dragStart && (
            <line x1={dragStart.x} y1={dragStart.y} x2={drag.x} y2={drag.y} className="play-match__line play-match__line--drag" />
          )}
        </svg>
        <div className="play-match__col">
          {step.left.map((t, i) => (
            <button
              key={t}
              ref={(el) => {
                leftRefs.current[i] = el
              }}
              type="button"
              className={`play-match__card play-match__card--left${sel === i ? ' play-match__card--sel' : ''}${matched.includes(i) ? ' play-match__card--done' : ''}`}
              disabled={done || (reveal && matched.includes(i))}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                press.current = { i, x: e.clientX, y: e.clientY, moved: false }
                say?.(t)
              }}
              onPointerMove={(e) => {
                const p = press.current
                if (!p || !boxRef.current) return
                if (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 6) return
                p.moved = true
                const box = boxRef.current.getBoundingClientRect()
                setSel(p.i)
                setDrag({ from: p.i, x: e.clientX - box.left, y: e.clientY - box.top })
              }}
              onPointerUp={(e) => {
                const p = press.current
                press.current = null
                setDrag(null)
                if (!p?.moved) return
                draggedAt.current = performance.now()
                // 放開的位置在哪一張右邊的卡片上
                const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-right]')
                if (hit) pickRight(Number(hit.getAttribute('data-right')), p.i)
              }}
              onPointerCancel={() => {
                press.current = null
                setDrag(null)
              }}
              onClick={() => {
                if (performance.now() - draggedAt.current < 300) return
                // 模擬考：點已經連好的左邊，就把線拿掉重連
                if (!reveal && links[i] !== undefined) {
                  setLinks((m) => {
                    const n = { ...m }
                    delete n[i]
                    return n
                  })
                }
                if (sel !== i) setLastWrong(false)
                setSel(i)
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="play-match__col">
          {step.right.map((t, r) => (
            <button
              key={t}
              ref={(el) => {
                rightRefs.current[r] = el
              }}
              data-right={r}
              type="button"
              className={`play-match__card play-match__card--pic${rightDone(r) ? ' play-match__card--done' : ''}${shake === r ? ' play-sort__bin--shake' : ''}${sel !== null && (leftSlips[sel] ?? 0) >= 2 && step.pairs[sel] === r ? ' play-match__card--hint' : ''}`}
              disabled={done || rightDone(r)}
              aria-label={step.rightLabels?.[r] ?? t}
              onClick={() => pickRight(r)}
            >
              <ExamToken token={t} size={40} />
            </button>
          ))}
        </div>
      </div>
      {!done && !reveal && (
        <>
          <p className="exam-mini-msg">
            {allLinked
              ? '都連好了，檢查一下再按確定（點左邊可以重連）'
              : sel === null
                ? '從左邊拉一條線到右邊（也可以先點左邊，再點右邊）'
                : '再點右邊配對的那一個'}
          </p>
          <button type="button" className="btn btn-primary exam-submit" disabled={!allLinked} onClick={submitMock}>
            確定
          </button>
        </>
      )}
      {!done && reveal && (
      <p className="exam-mini-msg">
        {sel !== null && (leftSlips[sel] ?? 0) >= 2
          ? '看亮起來的那一個，連過去'
          : lastWrong
            ? '連錯了，再想想看'
            : sel === null
            ? '從左邊拉一條線到右邊（也可以先點左邊，再點右邊）'
            : '再點右邊配對的那一個'}
      </p>
      )}
    </div>
  )
}

function PunctPlaceStep({ step, done, result, onAnswer }: StepProps<'punctPlace'>) {
  const [mark, setMark] = useState<string | null>(null)
  /** 先放上去（還沒交卷），可以再移動，按「確定」才算 */
  const [at, setAt] = useState<number | null>(null)
  const chars = [...step.text]
  const placing = !done && mark != null
  const isMark = (c?: string) => c != null && '，。？！、'.includes(c)
  const slot = (i: number) => {
    // 已經有標點的地方旁邊，不會再放標點
    if (isMark(chars[i - 1]) || isMark(chars[i])) return null
    const showAnswer = result === 'wrong' && i === step.at
    // 答錯時正解優先顯示（放對位置但選錯標點，也要看得到正確的標點）
    const placed = at === i && mark && !showAnswer ? mark : null
    const cls = [
      'play-punct__slot',
      placing ? 'play-punct__slot--open' : '',
      placed ? 'play-punct__slot--on' : '',
      placed && result ? `play-punct__slot--${result}` : '',
      showAnswer ? 'play-punct__slot--answer' : '',
    ]
      .filter(Boolean)
      .join(' ')
    return (
      <button
        key={`g${i}`}
        type="button"
        className={cls}
        disabled={!placing}
        aria-label={i === chars.length ? '放在句子最後' : `放在「${chars[i - 1]}」和「${chars[i]}」中間`}
        aria-pressed={at === i && mark != null}
        onClick={() => setAt(at === i ? null : i)}
      >
        {placed ?? (showAnswer ? step.mark : '')}
      </button>
    )
  }
  const submit = () => {
    if (at == null || !mark) return
    onAnswer(at === step.at && mark === step.mark, `${chars.slice(0, at).join('')}${mark}${chars.slice(at).join('')}`)
  }
  const msg = !mark
    ? '先選一個標點'
    : at == null
      ? `點字和字中間的小圓點，把「${mark}」放進去`
      : '念念看通不通順，可以再換位置，好了就按「確定」'
  return (
    <div className="exam-input play-punct">
      <div className="play-punct__marks" role="group" aria-label="先選一個標點">
        {step.marks.map((m) => (
          <button
            key={m}
            type="button"
            className={`play-punct__mark${mark === m ? ' play-punct__mark--on' : ''}`}
            aria-pressed={mark === m}
            disabled={done}
            onClick={() => setMark(m)}
          >
            {m}
          </button>
        ))}
      </div>
      <div className="play-punct__line" style={{ '--n': chars.length } as CSSProperties}>
        {chars.map((c, i) => (
          <span key={i} className="play-punct__unit">
            <span className="play-punct__char">{c}</span>
            {slot(i + 1)}
          </span>
        ))}
      </div>
      {!done && <p className="exam-mini-msg">{msg}</p>}
      <button type="button" className="btn btn-primary exam-submit" disabled={done || at == null || !mark} onClick={submit}>
        確定
      </button>
    </div>
  )
}

function SetClockStep({ step, done, result, onAnswer }: StepProps<'setClock'>) {
  const [hand, setHand] = useState<'short' | 'long'>('short')
  const [hour, setHour] = useState(12)
  const [minute, setMinute] = useState(0)
  const longAt = minute === 0 ? 12 : minute / 5
  return (
    <div className="exam-input">
      <div className="play-hands" role="group" aria-label="選要撥哪一根針">
        <button
          type="button"
          className={`play-hands__btn${hand === 'short' ? ' play-hands__btn--on' : ''}`}
          disabled={done}
          onClick={() => setHand('short')}
        >
          撥短針（粗短）
        </button>
        <button
          type="button"
          className={`play-hands__btn${hand === 'long' ? ' play-hands__btn--on' : ''}`}
          disabled={done}
          onClick={() => setHand('long')}
        >
          撥長針（細長）
        </button>
      </div>
      <ExamClock
        hour={hour}
        minute={minute}
        size={220}
        disabled={done}
        onTapNumber={(n) => {
          if (hand === 'short') setHour(n)
          else setMinute(n === 12 ? 0 : n * 5)
        }}
      />
      <p className="exam-mini-msg" aria-live="polite">
        {result === 'wrong'
          ? `你撥的是：短針指著 ${hour}，長針指著 ${longAt}`
          : `點數字，${hand === 'short' ? '短針' : '長針'}就會指過去`}
      </p>
      <button
        type="button"
        className="btn btn-primary exam-submit"
        disabled={done}
        onClick={() =>
          onAnswer(
            hour === step.hour && minute === step.minute,
            `短針指著 ${hour}，長針指著 ${longAt}`,
          )
        }
      >
        撥好了
      </button>
    </div>
  )
}

export function ExamStepView(props: {
  step: ExamStep
  done: boolean
  result: 'ok' | 'wrong' | null
  reveal?: boolean
  onAnswer: (ok: boolean, given: string) => void
}) {
  const p = { ...props, reveal: props.reveal ?? true }
  const { step } = props
  switch (step.kind) {
    case 'write':
      return <WriteStep char={step.char} done={p.done} result={p.result} reveal={p.reveal} onAnswer={p.onAnswer} />
    case 'choice':
      return <ChoiceStep {...p} step={step} />
    case 'number':
      return <NumberStep {...p} step={step} />
    case 'equation':
      return <EquationStep {...p} step={step} />
    case 'multi':
      return <MultiStep {...p} step={step} />
    case 'order':
      return <OrderStep {...p} step={step} />
    case 'draw':
      return <DrawStep {...p} step={step} />
    case 'groupTen':
      return <GroupTenStep {...p} step={step} />
    case 'clockTap':
      return <ClockTapStep {...p} step={step} />
    case 'takeAway':
      return <TakeAwayStep {...p} step={step} />
    case 'setClock':
      return <SetClockStep {...p} step={step} />
    case 'tapOne':
      return <TapOneStep {...p} step={step} />
    case 'punctPlace':
      return <PunctPlaceStep {...p} step={step} />
    case 'match':
      return <MatchStep {...p} step={step} />
    case 'align':
      return <AlignStep {...p} step={step} />
    case 'sortBins':
      return <SortBinsStep {...p} step={step} />
    case 'payCoins':
      return <PayCoinsStep {...p} step={step} />
  }
}

/** 兩條算式是否相同（加法前後對調視為相同），given 格式如「2 ＋ 8 ＝ 10」 */
export function sameEquation(x: string, y: string) {
  const norm = (g: string) => {
    const [a, op, b, , c] = g.split(' ')
    const pair = op === '＋' ? [a, b].sort() : [a, b]
    return `${pair[0]}${op}${pair[1]}=${c}`
  }
  return norm(x) === norm(y)
}

/** 拿錢：點錢包裡的硬幣放進盤子，湊出剛好的錢；點盤子裡的可以拿回來 */
function PayCoinsStep({ step, done, result, onAnswer }: StepProps<'payCoins'>) {
  const [tray, setTray] = useState<number[]>([])
  const sum = tray.reduce((n, i) => n + step.coins[i], 0)
  const add = (i: number) => setTray((t) => (t.includes(i) ? t : [...t, i]))
  const remove = (i: number) => setTray((t) => t.filter((x) => x !== i))
  const coin = (i: number, onClick: () => void) => (
    <DragButton
      key={i}
      id={`coin-${i}`}
      className={`coin coin--${step.coins[i]}`}
      disabled={done}
      label={`${step.coins[i]} 元`}
      onClick={onClick}
    >
      {step.coins[i]}
    </DragButton>
  )
  // 拖進盤子＝付這個錢；拖回錢包＝拿回來
  const onDrop = (drag: string, over: string) => {
    const i = Number(drag.replace('coin-', ''))
    if (over === 'tray') add(i)
    if (over === 'purse') remove(i)
  }
  return (
    <DragArea onDrop={onDrop}>
      <div className="exam-input">
      <p className="play-pay__label">錢包</p>
      <DropZone id="purse" className="math-coins play-pay__purse">
        {step.coins.map((_, i) => (tray.includes(i) ? null : coin(i, () => add(i))))}
      </DropZone>
      <p className="play-pay__label">付錢的盤子</p>
      <DropZone id="tray" className={`math-coins play-pay__tray${result ? ` play-pay__tray--${result}` : ''}`}>
        {tray.length === 0 ? (
          <span className="muted">把錢拖進來，或點一下錢</span>
        ) : (
          tray.map((i) => coin(i, () => remove(i)))
        )}
      </DropZone>
      {result === 'wrong' && (
        <p className="exam-mini-msg" aria-live="polite">
          你拿了 {sum} 元，要剛好 {step.amount} 元
        </p>
      )}
      <button
        type="button"
        className="btn btn-primary exam-submit"
        disabled={done || tray.length === 0}
        onClick={() => onAnswer(sum === step.amount, `拿了 ${sum} 元`)}
      >
        付好了
      </button>
      </div>
    </DragArea>
  )
}
