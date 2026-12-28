/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

/** 建置時間，例如 12.28 21:05（vite.config.ts 的 define） */
declare const __BUILD_DATE__: string

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY?: string
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string
  readonly VITE_FIREBASE_PROJECT_ID?: string
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string
  readonly VITE_FIREBASE_APP_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module 'hanzi-writer' {
  export type HanziWriterOptions = {
    width?: number
    height?: number
    padding?: number
    strokeColor?: string
    radicalColor?: string
    outlineColor?: string
    drawingColor?: string
    drawingWidth?: number
    highlightColor?: string
    showOutline?: boolean
    showCharacter?: boolean
    strokeAnimationSpeed?: number
    delayBetweenStrokes?: number
    /** 提示發亮那一筆的速度，預設 2；越小畫得越慢 */
    strokeHighlightSpeed?: number
    charDataLoader?: (
      char: string,
      onComplete: (data: unknown) => void,
      onError?: (err?: unknown) => void,
    ) => void
    onLoadCharDataError?: (reason?: unknown) => void
  }

  export default class HanziWriter {
    static create(
      element: string | HTMLElement,
      character: string,
      options?: HanziWriterOptions,
    ): HanziWriter
    quiz(options?: {
      onComplete?: (result: { totalMistakes: number }) => void
      onCorrectStroke?: () => void
      onMistake?: (data: {
        strokeNum: number
        mistakesOnStroke: number
        totalMistakes: number
        /** 這一筆是不是寫反方向 */
        isBackwards: boolean
        /** 孩子畫的這一筆；points 是字座標（約 1024 格、y 往上） */
        drawnPath: { pathString: string; points: { x: number; y: number }[] }
      }) => void
      /** 同一筆錯幾次後提示下一筆（false：不提示） */
      showHintAfterMisses?: number | false
      /** 比對寬鬆度，預設 1；越大越寬鬆（位置、形狀、長度一起放寬） */
      leniency?: number
    }): void
    animateCharacter(options?: { onComplete?: () => void }): void
    hideCharacter(): void
    showCharacter(): void
    showOutline(): void
    cancelQuiz(): void
    /** 讓某一筆亮一次（和測驗提示同一個動畫） */
    highlightStroke(strokeNum: number, options?: { onComplete?: () => void }): void
    setCharacter(char: string): Promise<void>
  }
}
