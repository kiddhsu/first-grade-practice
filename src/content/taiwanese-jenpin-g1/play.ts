/**
 * 閩南語新版玩法的題目資料（自編）
 * scenes：生活情境，選出該說的臺語；games：主題小遊戲（分類箱、照順序排）
 * 題目用國語問（一年級還不會讀臺語句子），答案是臺語語詞
 */

export type TwScene = { ask: string; answer: string; choices: string[] }

export type TwThemeGame =
  | { kind: 'sort'; prompt: string; bins: { label: string; words: string[] }[] }
  | { kind: 'order'; prompt: string; words: string[] }

export type TwLessonPlay = { scenes: TwScene[]; games: TwThemeGame[] }

export const twPlay: Record<number, TwLessonPlay> = {
  301: {
    scenes: [
      { ask: '爸爸的爸爸，臺語叫做什麼？', answer: '阿公', choices: ['阿公', '阿爸', '阿兄', '小弟'] },
      { ask: '爸爸的媽媽，臺語叫做什麼？', answer: '阿媽', choices: ['阿媽', '阿母', '阿姊', '小妹'] },
      { ask: '比你大的男生（哥哥），臺語叫做什麼？', answer: '阿兄', choices: ['阿兄', '小弟', '阿公', '阿爸'] },
      { ask: '比你小的女生（妹妹），臺語叫做什麼？', answer: '小妹', choices: ['小妹', '阿姊', '阿母', '阿媽'] },
      { ask: '放學回家看到媽媽，臺語要叫什麼？', answer: '阿母', choices: ['阿母', '阿爸', '阿姊', '阿媽'] },
    ],
    games: [
      { kind: 'order', prompt: '從年紀最大的排到最小的：', words: ['阿公', '阿爸', '阿兄', '小弟'] },
      { kind: 'order', prompt: '從年紀最大的排到最小的：', words: ['阿媽', '阿母', '阿姊', '小妹'] },
      {
        kind: 'sort',
        prompt: '是男生還是女生？放進對的箱子。',
        bins: [
          { label: '男生', words: ['阿爸', '阿公', '阿兄', '小弟'] },
          { label: '女生', words: ['阿母', '阿媽', '阿姊', '小妹'] },
        ],
      },
    ],
  },
  302: {
    scenes: [
      { ask: '早上到學校遇到老師，臺語要說什麼？', answer: '𠢕早', choices: ['𠢕早', '再會', '多謝', '失禮'] },
      { ask: '同學借你橡皮擦，臺語要說什麼？', answer: '多謝', choices: ['多謝', '𠢕早', '再會', '免客氣'] },
      { ask: '同學跟你說「多謝」，你要回答什麼？', answer: '免客氣', choices: ['免客氣', '多謝', '失禮', '𠢕早'] },
      { ask: '不小心撞到同學，臺語要說什麼？', answer: '失禮', choices: ['失禮', '多謝', '𠢕早', '再會'] },
      { ask: '放學了，跟老師說再見，臺語要說什麼？', answer: '再會', choices: ['再會', '𠢕早', '多謝', '免客氣'] },
    ],
    games: [
      {
        kind: 'sort',
        prompt: '這句話是打招呼、道謝，還是道歉？',
        bins: [
          { label: '打招呼', words: ['𠢕早', '再會'] },
          { label: '道謝', words: ['多謝'] },
          { label: '道歉', words: ['歹勢', '失禮'] },
        ],
      },
      {
        kind: 'sort',
        prompt: '是「人」還是「禮貌話」？',
        bins: [
          { label: '人', words: ['老師', '同學'] },
          { label: '禮貌話', words: ['多謝', '再會', '𠢕早', '失禮'] },
        ],
      },
    ],
  },
  303: {
    scenes: [
      { ask: '要把紙剪開，要用什麼？', answer: '鉸刀', choices: ['鉸刀', '尺', '鉛筆', '拊仔'] },
      { ask: '寫錯字了，要用什麼擦掉？', answer: '拊仔', choices: ['拊仔', '鉸刀', '尺', '書包'] },
      { ask: '要畫一條直直的線，要用什麼？', answer: '尺', choices: ['尺', '鉸刀', '拊仔', '簿仔'] },
      { ask: '上學時，課本要裝在哪裡？', answer: '書包', choices: ['書包', '簿仔', '尺', '鉛筆'] },
      { ask: '寫功課要寫在哪裡？', answer: '簿仔', choices: ['簿仔', '書包', '鉸刀', '尺'] },
    ],
    games: [
      {
        kind: 'sort',
        prompt: '是「寫字畫圖用的」，還是「其他文具」？',
        bins: [
          { label: '寫字畫圖用的', words: ['鉛筆', '蠟筆', '彩色筆'] },
          { label: '其他文具', words: ['鉸刀', '尺', '拊仔', '簿仔', '書包'] },
        ],
      },
    ],
  },
  304: {
    scenes: [
      { ask: '會「汪汪」叫的是什麼？', answer: '狗', choices: ['狗', '貓', '雞', '牛'] },
      { ask: '會「喵喵」叫的是什麼？', answer: '貓', choices: ['貓', '狗', '豬', '鴨'] },
      { ask: '早上「咕咕咕」叫大家起床的是什麼？', answer: '雞', choices: ['雞', '鴨', '狗', '魚'] },
      { ask: '住在水裡、會游泳、沒有腳的是什麼？', answer: '魚', choices: ['魚', '鴨', '鳥仔', '豬'] },
      { ask: '會幫忙耕田、會「哞哞」叫的是什麼？', answer: '牛', choices: ['牛', '豬', '狗', '貓'] },
    ],
    games: [
      {
        kind: 'sort',
        prompt: '這種動物是哪一類？放進對的箱子。',
        bins: [
          { label: '有翅膀', words: ['鳥仔', '雞', '鴨'] },
          { label: '四隻腳', words: ['狗', '貓', '牛', '豬'] },
          { label: '住在水裡', words: ['魚'] },
        ],
      },
    ],
  },
  305: {
    scenes: [
      { ask: '🍎🍎🍎 有幾個？用臺語選出來。', answer: '三', choices: ['三', '二', '四', '五'] },
      { ask: '一隻手有幾根手指頭？', answer: '五', choices: ['五', '四', '十', '六'] },
      { ask: '兩隻手合起來，有幾根手指頭？', answer: '十', choices: ['十', '八', '五', '九'] },
      { ask: '一個星期有幾天？', answer: '七', choices: ['七', '六', '八', '五'] },
      { ask: '八的下一個數是什麼？', answer: '九', choices: ['九', '七', '十', '六'] },
    ],
    games: [
      { kind: 'order', prompt: '用臺語數數：從小排到大。', words: ['一', '二', '三', '四'] },
      { kind: 'order', prompt: '用臺語數數：從小排到大。', words: ['五', '六', '七', '八'] },
      { kind: 'order', prompt: '用臺語數數：從小排到大。', words: ['三', '六', '九', '十'] },
    ],
  },
  401: {
    scenes: [
      { ask: '想要借書，要去哪裡？', answer: '圖書館', choices: ['圖書館', '操場', '教室', '學校'] },
      { ask: '下課要跑步、玩遊戲，要去哪裡？', answer: '操場', choices: ['操場', '圖書館', '教室', '冊'] },
      { ask: '上課的時候，大家坐在哪裡？', answer: '教室', choices: ['教室', '操場', '圖書館', '冊'] },
      { ask: '在學校教我們讀書的人是誰？', answer: '老師', choices: ['老師', '同學', '學校', '冊'] },
      { ask: '圖書館裡有好多什麼？', answer: '冊', choices: ['冊', '操場', '老師', '教室'] },
    ],
    games: [
      {
        kind: 'sort',
        prompt: '是「地方」還是「人」？',
        bins: [
          { label: '地方', words: ['學校', '圖書館', '教室', '操場'] },
          { label: '人', words: ['老師', '同學'] },
        ],
      },
    ],
  },
  402: {
    scenes: [
      { ask: '香蕉是什麼顏色？', answer: '黃', choices: ['黃', '紅', '青', '烏'] },
      { ask: '紅綠燈要停下來時，是什麼顏色？', answer: '紅', choices: ['紅', '青', '黃', '白'] },
      { ask: '草地是什麼顏色？', answer: '青', choices: ['青', '紅', '白', '烏'] },
      { ask: '天上的白雲是什麼顏色？', answer: '白', choices: ['白', '烏', '紅', '黃'] },
      { ask: '晚上關燈以後，房間暗暗的是什麼顏色？', answer: '烏', choices: ['烏', '白', '黃', '青'] },
    ],
    games: [
      {
        kind: 'sort',
        prompt: '是「顏色」，還是「別的語詞」？',
        bins: [
          { label: '顏色', words: ['紅', '黃', '青', '白', '烏'] },
          { label: '別的語詞', words: ['鳥鼠', '食', '菝仔'] },
        ],
      },
    ],
  },
  403: {
    scenes: [
      { ask: '白天在天上、亮亮又熱熱的是什麼？', answer: '日頭', choices: ['日頭', '風', '花', '草'] },
      { ask: '吹得樹葉搖來搖去、看不見的是什麼？', answer: '風', choices: ['風', '日頭', '天', '樹'] },
      { ask: '長得高高的，有樹枝和葉子的是什麼？', answer: '樹', choices: ['樹', '草', '花', '天'] },
      { ask: '香香的、有很多顏色，蜜蜂最喜歡的是什麼？', answer: '花', choices: ['花', '草', '風', '日頭'] },
      { ask: '抬頭看，藍藍的一大片是什麼？', answer: '天', choices: ['天', '草', '樹', '花'] },
    ],
    games: [
      {
        kind: 'sort',
        prompt: '是「在天上」，還是「長在地上」？',
        bins: [
          { label: '在天上', words: ['天', '日頭'] },
          { label: '長在地上', words: ['花', '樹', '草'] },
        ],
      },
    ],
  },
  404: {
    scenes: [
      { ask: '用來看東西的是什麼？', answer: '目睭', choices: ['目睭', '耳仔', '鼻仔', '喙'] },
      { ask: '用來聽聲音的是什麼？', answer: '耳仔', choices: ['耳仔', '目睭', '喙', '鼻仔'] },
      { ask: '聞到花香，是用什麼聞的？', answer: '鼻仔', choices: ['鼻仔', '耳仔', '目睭', '喙'] },
      { ask: '吃東西、說話要用什麼？', answer: '喙', choices: ['喙', '鼻仔', '目睭', '耳仔'] },
      { ask: '用目睭可以做什麼？', answer: '看', choices: ['看', '聽', '保護', '光'] },
    ],
    games: [
      {
        kind: 'sort',
        prompt: '是「五官」，還是「動作」？',
        bins: [
          { label: '五官', words: ['目睭', '耳仔', '鼻仔', '喙'] },
          { label: '動作', words: ['看', '聽'] },
        ],
      },
    ],
  },
  405: {
    scenes: [
      { ask: '走路、跑步要用什麼？', answer: '跤', choices: ['跤', '手', '頭', '肩胛'] },
      { ask: '寫字、拿東西要用什麼？', answer: '手', choices: ['手', '跤', '腹肚', '頭'] },
      { ask: '帽子要戴在哪裡？', answer: '頭', choices: ['頭', '跤', '手', '腹肚'] },
      { ask: '吃太飽了，哪裡會脹脹的？', answer: '腹肚', choices: ['腹肚', '頭', '肩胛', '跤'] },
      { ask: '每天運動、身體很好，叫做什麼？', answer: '勇健', choices: ['勇健', '骨力', '身軀', '手'] },
    ],
    games: [
      { kind: 'order', prompt: '從身體最上面排到最下面：', words: ['頭', '肩胛', '腹肚', '跤'] },
      {
        kind: 'sort',
        prompt: '是「身軀的部位」，還是「形容人的話」？',
        bins: [
          { label: '身軀的部位', words: ['頭', '手', '跤', '腹肚', '肩胛'] },
          { label: '形容人的話', words: ['骨力', '勇健'] },
        ],
      },
    ],
  },
}
