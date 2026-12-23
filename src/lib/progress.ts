import type { GameMode, ProgressState, WrongEntry } from '../types'

/** 錯題本最多記幾題（太舊的自動丟掉） */
export const WRONG_BOOK_MAX = 90
/** 「練掉的錯題」紀錄最多留幾筆（只需要蓋過還沒同步的裝置） */
export const WRONG_CLEARED_MAX = 300

/** 只留最近的 max 筆「練掉」紀錄 */
export function trimCleared(cleared: Record<string, number>, max = WRONG_CLEARED_MAX) {
  const entries = Object.entries(cleared)
  if (entries.length <= max) return cleared
  return Object.fromEntries(entries.sort((x, y) => y[1] - x[1]).slice(0, max))
}
import { getActiveProfile, progressKeyForProfile } from './profiles'

const LEGACY_KEY = 'fgc-progress-v1'

export const defaultProgressState = (): ProgressState => ({
  stars: {},
  wrongBook: [],
  wrongCleared: {},
  wrongChars: [],
  wrongMath: [],
  wrongTw: [],
  sessionStartedAt: null,
  restPromptDismissedUntil: null,
})

function activeProgressKey() {
  const profile = getActiveProfile()
  if (!profile) return LEGACY_KEY
  return progressKeyForProfile(profile.id)
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(activeProgressKey())
    if (!raw) return defaultProgressState()
    return { ...defaultProgressState(), ...JSON.parse(raw) }
  } catch {
    return defaultProgressState()
  }
}

export function loadProgressForProfile(profileId: string): ProgressState {
  try {
    const raw = localStorage.getItem(progressKeyForProfile(profileId))
    if (!raw) return defaultProgressState()
    return { ...defaultProgressState(), ...JSON.parse(raw) }
  } catch {
    return defaultProgressState()
  }
}

type SaveOptions = {
  /** 略過雲端同步（由 sync 層寫入本機時使用） */
  skipCloud?: boolean
}

let cloudSaveHandler: ((profileId: string, state: ProgressState) => void) | null =
  null

/** 由 AuthProfileProvider 註冊：本機存檔後排程上傳 */
export function registerCloudProgressSaver(
  handler: ((profileId: string, state: ProgressState) => void) | null,
) {
  cloudSaveHandler = handler
}

export function saveProgress(state: ProgressState, options: SaveOptions = {}) {
  const key = activeProgressKey()
  localStorage.setItem(key, JSON.stringify(state))
  if (options.skipCloud) return
  const profile = getActiveProfile()
  if (profile && cloudSaveHandler) {
    cloudSaveHandler(profile.id, state)
  }
}

export function saveProgressForProfile(
  profileId: string,
  state: ProgressState,
  options: SaveOptions = {},
) {
  localStorage.setItem(progressKeyForProfile(profileId), JSON.stringify(state))
  if (options.skipCloud) return
  if (cloudSaveHandler) cloudSaveHandler(profileId, state)
}

export function starKey(lessonId: number, mode: GameMode) {
  return `${lessonId}:${mode}`
}

/** 以這次成績直接覆蓋（可升可降），上限 3 星 */
export function addStars(lessonId: number, mode: GameMode, earned: number) {
  const state = loadProgress()
  const key = starKey(lessonId, mode)
  // 保留最好的成績：回去複習考得比較差，也不會掉回沒過關（雲端合併也是取最高）
  state.stars[key] = Math.max(state.stars[key] ?? 0, Math.min(3, Math.round(earned)))
  saveProgress(state)
  return state.stars[key]
}

/** 依「一次答對」題數換算星等；全錯可為 0 星 */
export function starsFromCorrect(correct: number, total: number) {
  if (total <= 0 || correct <= 0) return 0
  return Math.min(3, Math.max(1, Math.round((correct / total) * 3)))
}

/** 一種玩法拿到幾顆星才算過關（每種玩法都過關，才解鎖下一課） */
export const PASS_STARS = 2

export const LESSON_MODES: GameMode[] = [
  'stroke',
  'recognize',
  'radical',
  'punct',
  'sentence',
]

/** 每個玩法最多 3 星，一課最多 15 星 */
export const STARS_PER_MODE = 3
export const MAX_LESSON_STARS = LESSON_MODES.length * STARS_PER_MODE

/** 這個玩法最好拿過幾顆星 */
export function getModeBest(lessonId: number, mode: GameMode) {
  return loadProgress().stars[starKey(lessonId, mode)] ?? 0
}

export function getLessonStars(lessonId: number) {
  const state = loadProgress()
  return LESSON_MODES.reduce(
    (sum, m) => sum + (state.stars[starKey(lessonId, m)] ?? 0),
    0,
  )
}

/** 首頁／選單進度：圓點看有沒有玩過（含 0 星），星數另計成績 */
export function getLessonProgress(lessonId: number) {
  const state = loadProgress()
  const perMode = LESSON_MODES.map((m) => {
    const key = starKey(lessonId, m)
    return {
      played: Object.prototype.hasOwnProperty.call(state.stars, key),
      stars: state.stars[key] ?? 0,
    }
  })
  const earned = perMode.reduce((sum, n) => sum + n.stars, 0)
  const modesDone = perMode.filter((n) => n.played).length
  const modesPassed = perMode.filter((n) => n.stars >= PASS_STARS).length
  const filled = Math.round((earned / MAX_LESSON_STARS) * LESSON_MODES.length)
  return {
    earned,
    max: MAX_LESSON_STARS,
    modesDone,
    modesPassed,
    modeTotal: LESSON_MODES.length,
    filled: Math.min(LESSON_MODES.length, filled),
    slots: LESSON_MODES.length,
  }
}

/** 超過這麼久沒有作答，就算下一次練習（休息提示從頭計時） */
const SESSION_IDLE_MS = 10 * 60 * 1000

/**
 * 這一次練習的時間只存在這台裝置，不同步到雲端：
 * startedAt 這次開始練的時間、lastActiveAt 最後一次作答的時間
 */
type RestSession = { startedAt: number; lastActiveAt: number }

function restSessionKey() {
  return `${activeProgressKey()}:rest`
}

function loadRestSession(): RestSession | null {
  try {
    const raw = localStorage.getItem(restSessionKey())
    return raw ? (JSON.parse(raw) as RestSession) : null
  } catch {
    return null
  }
}

function saveRestSession(s: RestSession) {
  try {
    localStorage.setItem(restSessionKey(), JSON.stringify(s))
  } catch {
    /* ignore */
  }
}

/** 有在練習（作答、寫字）時呼叫：隔太久沒練就重新計時 */
export function touchSession() {
  const now = Date.now()
  const s = loadRestSession()
  if (!s || now - s.lastActiveAt > SESSION_IDLE_MS) {
    saveRestSession({ startedAt: now, lastActiveAt: now })
  } else {
    saveRestSession({ ...s, lastActiveAt: now })
  }
}

export function shouldShowRestPrompt(limitMinutes = 30) {
  const s = loadRestSession()
  const now = Date.now()
  if (!s) return false
  // 已經一陣子沒作答（放著沒玩或剛打開）：不算連續練習
  if (now - s.lastActiveAt > SESSION_IDLE_MS) return false
  return now - s.startedAt >= limitMinutes * 60 * 1000
}

/** 按「再玩一會兒」：從現在重新計時 */
export function dismissRestPrompt() {
  const now = Date.now()
  saveRestSession({ startedAt: now, lastActiveAt: now })
}

/** 合併兩份進度：星星取較高；錯題合併去重，但在別台練掉之後就不再加回來 */
export function mergeProgress(
  a: ProgressState,
  b: ProgressState,
): ProgressState {
  const stars: Record<string, number> = { ...a.stars }
  for (const [k, v] of Object.entries(b.stars)) {
    stars[k] = Math.max(stars[k] ?? 0, v)
  }
  const wrongChars = [...new Set([...a.wrongChars, ...b.wrongChars])].slice(-40)
  const wrongCleared: Record<string, number> = { ...(a.wrongCleared ?? {}) }
  for (const [k, v] of Object.entries(b.wrongCleared ?? {})) {
    wrongCleared[k] = Math.max(wrongCleared[k] ?? 0, v)
  }
  const wrongBookMap = new Map<string, WrongEntry>()
  for (const e of [...(a.wrongBook ?? []), ...(b.wrongBook ?? [])]) {
    // 練掉的時間比答錯的時間晚：這題已經在某台裝置練會了
    if ((wrongCleared[e.id] ?? 0) >= e.at) continue
    const prev = wrongBookMap.get(e.id)
    if (!prev || e.at > prev.at) wrongBookMap.set(e.id, e)
  }
  const wrongMathMap = new Map(
    [...a.wrongMath, ...b.wrongMath].map((item) => [item.id, item]),
  )
  const wrongTwMap = new Map(
    [...a.wrongTw, ...b.wrongTw].map((item) => [item.id, item]),
  )
  return {
    stars,
    wrongBook: [...wrongBookMap.values()].sort((x, y) => y.at - x.at).slice(0, WRONG_BOOK_MAX),
    wrongCleared: trimCleared(wrongCleared),
    wrongChars,
    wrongMath: [...wrongMathMap.values()].slice(0, 40),
    wrongTw: [...wrongTwMap.values()].slice(0, 40),
    sessionStartedAt: a.sessionStartedAt ?? b.sessionStartedAt,
    restPromptDismissedUntil:
      a.restPromptDismissedUntil ?? b.restPromptDismissedUntil,
  }
}
