/**
 * 產生遊戲音效（public/sounds/*.wav）：用程式合成，沒有授權問題
 * 用法：node scripts/make-sounds.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'

const RATE = 22050

/** notes：[頻率, 開始秒數, 長度秒數, 音量]；wave：sine 或 triangle */
function render(notes, wave = 'sine') {
  const end = Math.max(...notes.map(([, t, d]) => t + d)) + 0.05
  const buf = new Float32Array(Math.ceil(end * RATE))
  for (const [f, t0, dur, vol] of notes) {
    const s0 = Math.floor(t0 * RATE)
    const n = Math.floor(dur * RATE)
    for (let i = 0; i < n; i++) {
      const t = i / RATE
      const ph = 2 * Math.PI * f * t
      const v = wave === 'triangle' ? (2 / Math.PI) * Math.asin(Math.sin(ph)) : Math.sin(ph) + 0.25 * Math.sin(2 * ph)
      // 很快起音、指數衰減，聽起來像敲鐵琴
      const env = Math.min(1, i / (0.004 * RATE)) * Math.exp((-5 * t) / dur)
      buf[s0 + i] += v * env * vol
    }
  }
  return buf
}

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2)
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2))
  const h = Buffer.alloc(44)
  h.write('RIFF', 0)
  h.writeUInt32LE(36 + data.length, 4)
  h.write('WAVE', 8)
  h.write('fmt ', 12)
  h.writeUInt32LE(16, 16)
  h.writeUInt16LE(1, 20)
  h.writeUInt16LE(1, 22)
  h.writeUInt32LE(RATE, 24)
  h.writeUInt32LE(RATE * 2, 28)
  h.writeUInt16LE(2, 32)
  h.writeUInt16LE(16, 34)
  h.write('data', 36)
  h.writeUInt32LE(data.length, 40)
  return Buffer.concat([h, data])
}

const C6 = 1046.5, E6 = 1318.5, G6 = 1568, C7 = 2093, E5 = 659.3, C5 = 523.3, A4 = 440
const SOUNDS = {
  // 點一下
  tap: render([[1760, 0, 0.06, 0.25]]),
  // 答對：叮咚往上
  ok: render([[C6, 0, 0.18, 0.35], [G6, 0.1, 0.32, 0.35]]),
  // 答錯：輕輕往下，不刺耳
  wrong: render([[E5, 0, 0.16, 0.35], [C5, 0.12, 0.3, 0.35]], 'triangle'),
  // 拿到星星／結算：上行琶音
  star: render([[C6, 0, 0.2, 0.3], [E6, 0.1, 0.2, 0.3], [G6, 0.2, 0.2, 0.3], [C7, 0.3, 0.5, 0.3]]),
  // 放好一個（分類、配對成功）
  drop: render([[A4 * 2, 0, 0.1, 0.3], [A4 * 3, 0.05, 0.14, 0.2]]),
}

mkdirSync('public/sounds', { recursive: true })
for (const [name, s] of Object.entries(SOUNDS)) {
  writeFileSync(`public/sounds/${name}.wav`, wav(s))
  console.log(name, `${(s.length / RATE).toFixed(2)} 秒`)
}
