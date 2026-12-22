import type { GameMode } from '../types'

export const MODE_META: Record<
  GameMode,
  { title: string; subtitle: string; tag: string; path: string }
> = {
  stroke: {
    title: '筆順田字格',
    subtitle: '看筆順描寫生字，寫完再組詞',
    tag: '寫一寫',
    path: 'stroke',
  },
  recognize: {
    title: '字詞小偵探',
    subtitle: '聽音選字、詞語填空、組詞語',
    tag: '認一認',
    path: 'recognize',
  },
  radical: {
    title: '部首分類箱',
    subtitle: '把字放進部首箱、找同部首的朋友',
    tag: '部首',
    path: 'radical',
  },
  punct: {
    title: '標點偵探',
    subtitle: '選標點，放到句子裡對的位置',
    tag: '標點',
    path: 'punct',
  },
  sentence: {
    title: '句型拼拼',
    subtitle: '排出課文句子，再照樣造句',
    tag: '重組句子',
    path: 'sentence',
  },
}

export const MODE_ORDER: GameMode[] = [
  'stroke',
  'recognize',
  'radical',
  'punct',
  'sentence',
]
