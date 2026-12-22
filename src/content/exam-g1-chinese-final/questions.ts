/**
 * 期間限定：國語一上期末考祕密特訓（21 題）
 * 範圍：康軒一上第 1 課〈拍拍手〉～第 6 課〈小路〉、閱讀階梯，加上注音輔助題
 *
 * 題目全部自編。題型與考點參考 114 學年度 6 所學校公開的一上國語期末考卷
 * （最常考：寫國字、形近字、照樣寫、「也」字句、量詞、「長」的讀音）。
 * 字音、注音取自課程資料（grade1-vol1）；筆畫數、第一筆依教育部標準筆順（public/strokes）。
 *
 * 寫國字（write）在田字格手寫，依台灣標準筆順判斷；用到的字都要在 public/strokes 裡
 * （新增字：node scripts/build-strokes.mjs <字>）。
 */
import type { ExamQuestion, ExamStage } from '../exam/types'

export const EXAM_STAGES: ExamStage[] = [
  { level: 1, name: '第一關', title: '初級：基礎必拿分', focus: '看注音寫國字・字音與注音・筆畫和第一筆' },
  { level: 2, name: '第二關', title: '中級：段考決勝題', focus: '形近字・看句意選詞・量詞・標點・課文回想' },
  { level: 3, name: '第三關', title: '困難：素養閱讀題', focus: '照樣寫・「也」字句・排句子・短文閱讀' },
]

const ALL = '綜合｜第 1～6 課'
const ZY = '注音｜字音'
const L6 = '第 6 課｜小路'
const READ = '閱讀｜短文'

const FIRST_STROKE = ['橫', '豎', '撇', '點']

export const examQuestions: ExamQuestion[] = [
  // ───────── 第一關｜初級 ─────────
  {
    no: 1,
    level: 1,
    unit: ALL,
    title: '看注音寫國字：星期天去公園',
    intro: '星期天，爸爸（ㄆㄟˊ）我去公園盪（ㄑㄧㄡ）千。我盪得好（ㄍㄠ），好像飛到（ㄕㄢ）上，看見了大（ㄏㄞˇ）。',
    steps: [
      { kind: 'write', prompt: '看注音寫國字：爸爸（ㄆㄟˊ）我去公園', char: '陪' },
      { kind: 'write', prompt: '看注音寫國字：盪（ㄑㄧㄡ）千', char: '秋' },
      { kind: 'write', prompt: '看注音寫國字：我盪得好（ㄍㄠ）', char: '高' },
      { kind: 'write', prompt: '看注音寫國字：好像飛到（ㄕㄢ）上', char: '山' },
      { kind: 'write', prompt: '看注音寫國字：看見了大（ㄏㄞˇ）', char: '海' },
    ],
    tip: {
      learn: ['看到注音，我會寫出是哪一個生字', '「陪」「秋」「高」「山」「海」我都會寫'],
      trap: '「秋」的左邊是「禾」，不是「木」；「陪」的左邊是「阝」，不要和「部」搞混。',
    },
  },
  {
    no: 2,
    level: 1,
    unit: ZY,
    title: '輕聲字怎麼讀',
    steps: [
      { kind: 'choice', prompt: '「什麼」的「麼」怎麼讀？', choices: ['ㄇㄜˊ', '˙ㄇㄜ', 'ㄇㄛˊ'], answer: '˙ㄇㄜ' },
      { kind: 'choice', prompt: '「大個子」的「子」怎麼讀？', choices: ['˙ㄗ', 'ㄗˇ', 'ㄗˋ'], answer: '˙ㄗ' },
      { kind: 'choice', prompt: '「好啊」的「啊」怎麼讀？', choices: ['ㄚ', 'ㄚˊ', '˙ㄚ'], answer: '˙ㄚ' },
      { kind: 'choice', prompt: '「這是我的」的「的」怎麼讀？', choices: ['ㄉㄧˊ', '˙ㄉㄜ', 'ㄉㄜˊ'], answer: '˙ㄉㄜ' },
      { kind: 'choice', prompt: '「好了」這兩個字，哪一個要讀輕聲？', choices: ['好', '了'], answer: '了' },
    ],
    tip: {
      learn: ['輕聲要讀得又短又輕', '麼、子、啊、的、了常常讀輕聲'],
      trap: '輕聲的「˙」要點在注音的最前面（直著寫時在最上面），不要點在最後面。',
    },
  },
  {
    no: 3,
    level: 1,
    unit: L6,
    title: '多音字「長」',
    steps: [
      { kind: 'choice', prompt: '「長頸鹿」的「長」怎麼讀？', choices: ['ㄔㄤˊ', 'ㄓㄤˇ'], answer: 'ㄔㄤˊ' },
      { kind: 'choice', prompt: '「長大」的「長」怎麼讀？', choices: ['ㄔㄤˊ', 'ㄓㄤˇ'], answer: 'ㄓㄤˇ' },
      { kind: 'choice', prompt: '「小路好長」的「長」怎麼讀？', choices: ['ㄓㄤˇ', 'ㄔㄤˊ'], answer: 'ㄔㄤˊ' },
      { kind: 'choice', prompt: '「班長」的「長」怎麼讀？', choices: ['ㄓㄤˇ', 'ㄔㄤˊ'], answer: 'ㄓㄤˇ' },
      {
        kind: 'choice',
        prompt: '哪一個詞的「長」，讀音和另外兩個不一樣？',
        choices: ['長短', '班長', '很長'],
        answer: '班長',
      },
    ],
    tip: {
      learn: ['說東西長不長，讀ㄔㄤˊ（長短、很長）', '說變大、帶頭的人，讀ㄓㄤˇ（長大、班長）'],
      trap: '「長大」「班長」要讀ㄓㄤˇ，不是ㄔㄤˊ。',
    },
  },
  {
    no: 4,
    keepChoiceOrder: true,
    level: 1,
    unit: ZY,
    title: '「一」的讀音會變',
    steps: [
      { kind: 'choice', prompt: '「一個」的「一」怎麼讀？', choices: ['ㄧ', 'ㄧˊ', 'ㄧˋ'], answer: 'ㄧˊ' },
      { kind: 'choice', prompt: '「一朵」的「一」怎麼讀？', choices: ['ㄧ', 'ㄧˊ', 'ㄧˋ'], answer: 'ㄧˋ' },
      { kind: 'choice', prompt: '「第一」的「一」怎麼讀？', choices: ['ㄧ', 'ㄧˊ', 'ㄧˋ'], answer: 'ㄧ' },
      { kind: 'choice', prompt: '「一起」的「一」怎麼讀？', choices: ['ㄧ', 'ㄧˊ', 'ㄧˋ'], answer: 'ㄧˋ' },
      { kind: 'choice', prompt: '「一隻」的「一」怎麼讀？', choices: ['ㄧ', 'ㄧˊ', 'ㄧˋ'], answer: 'ㄧˋ' },
    ],
    tip: {
      learn: [
        '「一」自己念或在最後面：讀ㄧ（第一）',
        '後面的字是第四聲：讀ㄧˊ（一個）',
        '後面的字是一、二、三聲：讀ㄧˋ（一朵、一起、一隻）',
      ],
      trap: '「一個」的一讀ㄧˊ，「一朵」的一讀ㄧˋ，兩個不一樣。',
    },
  },
  {
    no: 5,
    level: 1,
    unit: ALL,
    title: '部件組字',
    steps: [
      { kind: 'choice', prompt: '糹 ＋ 工 ＝ ？', choices: ['江', '紅', '功'], answer: '紅' },
      { kind: 'choice', prompt: '言 ＋ 兌 ＝ ？', choices: ['說', '話', '誰'], answer: '說' },
      { kind: 'choice', prompt: '扌 ＋ 白 ＝ ？', choices: ['伯', '泊', '拍'], answer: '拍' },
      { kind: 'choice', prompt: '豆 ＋ 頁 ＝ ？', choices: ['頂', '頭', '短'], answer: '頭' },
      { kind: 'choice', prompt: '「問」是哪兩個部件合起來的？', choices: ['門 ＋ 开', '門 ＋ 日', '門 ＋ 口'], answer: '門 ＋ 口' },
    ],
    tip: {
      learn: ['一個字可以拆成兩個部件', '扌是手的動作，所以「拍」有扌'],
      trap: '「問」是門加口（用嘴巴問），「開」的門裡面才是开。',
    },
  },
  {
    no: 6,
    level: 1,
    unit: ALL,
    title: '數一數筆畫',
    steps: [
      { kind: 'number', prompt: '「頭」一共有幾畫？', answer: 16, unit: '畫', visual: { type: 'bigChar', char: '頭' } },
      { kind: 'number', prompt: '「拍」一共有幾畫？', answer: 8, unit: '畫', visual: { type: 'bigChar', char: '拍' } },
      { kind: 'number', prompt: '「秋」一共有幾畫？', answer: 9, unit: '畫', visual: { type: 'bigChar', char: '秋' } },
      { kind: 'number', prompt: '「花」一共有幾畫？', answer: 8, unit: '畫', visual: { type: 'bigChar', char: '花' } },
      { kind: 'number', prompt: '「海」一共有幾畫？', answer: 10, unit: '畫', visual: { type: 'bigChar', char: '海' } },
    ],
    tip: {
      learn: ['照筆順一筆一筆數，就不會漏掉', '小點和勾也都算一畫'],
      trap: '草字頭「艹」寫 4 畫，所以「花」是 8 畫；「頭」有 16 畫，最容易少算。',
    },
  },
  {
    no: 7,
    keepChoiceOrder: true,
    level: 1,
    unit: ALL,
    title: '第一筆寫什麼',
    steps: [
      { kind: 'choice', prompt: '「左」的第一筆是什麼？', choices: FIRST_STROKE, answer: '橫', visual: { type: 'bigChar', char: '左' } },
      { kind: 'choice', prompt: '「上」的第一筆是什麼？', choices: FIRST_STROKE, answer: '豎', visual: { type: 'bigChar', char: '上' } },
      { kind: 'choice', prompt: '「白」的第一筆是什麼？', choices: FIRST_STROKE, answer: '撇', visual: { type: 'bigChar', char: '白' } },
      { kind: 'choice', prompt: '「心」的第一筆是什麼？', choices: FIRST_STROKE, answer: '點', visual: { type: 'bigChar', char: '心' } },
      { kind: 'choice', prompt: '「右」的第一筆是什麼？', choices: FIRST_STROKE, answer: '橫', visual: { type: 'bigChar', char: '右' } },
    ],
    tip: {
      learn: ['寫字前先想第一筆，字會寫得又對又好看', '「上」先寫中間的豎'],
      trap: '「左」和「右」的第一筆都是橫；「白」「手」的第一筆才是撇。',
    },
  },

  // ───────── 第二關｜中級 ─────────
  {
    no: 8,
    level: 2,
    unit: ALL,
    title: '形近字（一）：王／主、們／門、兩／雨',
    steps: [
      { kind: 'choice', prompt: '國（　）住在城堡裡。', choices: ['王', '主'], answer: '王' },
      { kind: 'choice', prompt: '小狗的（　）人是我。', choices: ['王', '主'], answer: '主' },
      { kind: 'choice', prompt: '他（　）都喜歡玩秋千。', choices: ['們', '門'], answer: '們' },
      { kind: 'choice', prompt: '請你打開大（　）。', choices: ['們', '門'], answer: '門' },
      { kind: 'choice', prompt: '下（　）天要記得帶傘。', choices: ['雨', '兩'], answer: '雨' },
    ],
    tip: {
      learn: ['長得像的字，要看小地方哪裡不一樣', '「們」有人字旁，說的是人'],
      trap: '「主」比「王」多一點；「兩」是數量（兩個），「雨」是下雨。',
    },
  },
  {
    no: 9,
    level: 2,
    unit: ALL,
    title: '形近字（二）：也／他、朵／呆、比／北、拍／怕',
    steps: [
      { kind: 'choice', prompt: '我喜歡畫畫，他（　）喜歡畫畫。', choices: ['他', '也'], answer: '也' },
      { kind: 'choice', prompt: '天上有一（　）白雲。', choices: ['朵', '呆'], answer: '朵' },
      { kind: 'choice', prompt: '我們來（　）一比，誰跳得高。', choices: ['北', '比'], answer: '比' },
      { kind: 'choice', prompt: '小朋友一起（　）拍手。', choices: ['拍', '怕'], answer: '拍' },
      { kind: 'choice', prompt: '池塘邊有一（　）青蛙。', choices: ['隻', '售'], answer: '隻' },
    ],
    tip: {
      learn: ['看偏旁猜意思：扌是手的動作，忄和心情有關', '「朵」下面是木，花朵長在樹上'],
      trap: '「拍」是用手拍，「怕」是心裡害怕；「他」是人，「也」是「也一樣」。',
    },
  },
  {
    no: 10,
    level: 2,
    unit: '第 5 課｜比一比',
    title: '看句子的意思選詞',
    steps: [
      { kind: 'choice', prompt: '下雨了，我們在屋（　）看書。', choices: ['外', '裡'], answer: '裡' },
      { kind: 'choice', prompt: '天亮了，我們（　）上起床。', choices: ['早', '晚'], answer: '早' },
      { kind: 'choice', prompt: '小貓爬到樹（　），下不來了。', choices: ['上', '下'], answer: '上' },
      { kind: 'choice', prompt: '我們爬了好久，終於站在（　）看風景。', choices: ['上山', '山上'], answer: '山上' },
      { kind: 'choice', prompt: '「上山」和「山上」的意思一樣嗎？', choices: ['不一樣', '一樣'], answer: '不一樣' },
    ],
    tip: {
      learn: ['先讀懂整句話，再選答案', '字一樣，順序換了，意思就可能不一樣'],
      trap: '「上山」是往山上走，「山上」是在山的上面。',
    },
  },
  {
    no: 11,
    level: 2,
    unit: ALL,
    title: '量詞配一配',
    steps: [
      {
        kind: 'match',
        prompt: '把量詞連到對的東西。',
        left: ['一（　）蝴蝶 🦋', '一（　）白雲 ☁️', '一（　）果汁 🧃', '一（　）積木 🧱'],
        right: ['杯', '隻', '塊', '朵'],
        pairs: [1, 3, 0, 2],
      },
      { kind: 'choice', prompt: '一（　）小路', choices: ['隻', '條', '朵'], answer: '條' },
      { kind: 'choice', prompt: '兩（　）青蛙', choices: ['個', '杯', '隻'], answer: '隻' },
      { kind: 'choice', prompt: '三（　）小朋友', choices: ['個', '朵', '塊'], answer: '個' },
    ],
    tip: {
      learn: ['動物用「隻」，花和雲用「朵」', '喝的東西用「杯」，長長的路用「條」'],
      trap: '「一朵白雲」不是「一個白雲」；青蛙是動物，要用「隻」。',
    },
  },
  {
    no: 12,
    level: 2,
    unit: ALL,
    title: '標點放對地方',
    steps: [
      { kind: 'punctPlace', prompt: '先選標點，再點它要放的地方。', text: '你拍拍他也拍', at: 3, mark: '，', marks: ['，', '。', '？'] },
      { kind: 'punctPlace', prompt: '先選標點，再點它要放的地方。', text: '這是誰的', at: 4, mark: '？', marks: ['，', '。', '？'] },
      { kind: 'punctPlace', prompt: '先選標點，再點它要放的地方。', text: '星期六中午我們去公園', at: 5, mark: '，', marks: ['，', '。', '？'] },
      { kind: 'punctPlace', prompt: '先選標點，再點它要放的地方。', text: '我們找到青蛙了', at: 7, mark: '。', marks: ['，', '。', '？'] },
      { kind: 'punctPlace', prompt: '先選標點，再點它要放的地方。', text: '啊我的球不見了', at: 1, mark: '！', marks: ['，', '。', '？', '！'] },
    ],
    tip: {
      learn: ['話還沒說完用「，」，說完了用「。」', '問問題用「？」，驚訝、著急用「！」'],
      trap: '「星期六中午」後面話還沒說完，要用逗號，不是句號。',
    },
  },
  {
    no: 13,
    level: 2,
    unit: ALL,
    title: '相反詞與「啊！」',
    steps: [
      { kind: 'choice', prompt: '「上」的相反是什麼？', choices: ['左', '下', '山'], answer: '下' },
      { kind: 'choice', prompt: '「早」的相反是什麼？', choices: ['晚', '好', '天'], answer: '晚' },
      { kind: 'choice', prompt: '「長」的相反是什麼？', choices: ['高', '大', '短'], answer: '短' },
      { kind: 'choice', prompt: '「大」的相反是什麼？', choices: ['多', '小', '天'], answer: '小' },
      { kind: 'choice', prompt: '（　）！原來你躲在這裡。', choices: ['嗎', '的', '啊'], answer: '啊' },
    ],
    tip: {
      learn: ['相反詞要一對一對記：上下、早晚、長短、大小', '驚訝的時候說「啊！」'],
      trap: '「長」的相反是「短」，不是「高」；「高」的相反是「低」。',
    },
  },
  {
    no: 14,
    level: 2,
    unit: '課文回想｜第 1～6 課',
    title: '課文裡發生了什麼',
    steps: [
      { kind: 'choice', prompt: '〈這是誰的？〉裡，有幾個小朋友一起分積木？', choices: ['四個', '兩個', '三個'], answer: '三個' },
      { kind: 'choice', prompt: '〈大個子，小個子〉裡，他們一起找到了什麼？', choices: ['小鳥', '小花', '青蛙'], answer: '青蛙' },
      { kind: 'choice', prompt: '〈小路〉裡，路旁開著什麼花？', choices: ['紅花和白花', '黃花和藍花', '只有白花'], answer: '紅花和白花' },
      { kind: 'choice', prompt: '〈秋千〉裡，盪秋千好像飛到了哪裡？', choices: ['月亮上', '高山和大海', '學校'], answer: '高山和大海' },
      { kind: 'choice', prompt: '〈比一比〉裡，哪兩個字長得很像？', choices: ['山和海', '手和口', '王和主'], answer: '王和主' },
    ],
    tip: {
      learn: ['每一課在說什麼，我都記得', '課文裡的句子，考試常常會出現'],
      trap: '〈小路〉旁邊是紅花和白花，兩種顏色都要記得。',
    },
  },

  // ───────── 第三關｜困難 ─────────
  {
    no: 15,
    level: 3,
    unit: ALL,
    title: '照樣寫：比一比、長長的',
    steps: [
      { kind: 'choice', prompt: '照「比一比」的樣子，哪一個寫對了？', choices: ['找找一', '找一找', '一找找'], answer: '找一找' },
      { kind: 'choice', prompt: '照「紅紅的小花」的樣子，哪一個寫對了？', choices: ['長長的小路', '長的長小路', '小路長長的的'], answer: '長長的小路' },
      {
        kind: 'order',
        prompt: '照「長長的小路」的樣子，排出句子。',
        items: ['雲朵', '天上有', '。', '白白的'],
        answerOrder: ['天上有', '白白的', '雲朵', '。'],
        preview: true,
      },
      { kind: 'choice', prompt: '「高高的」後面接哪一個最通順？', choices: ['高高的山', '高高的水', '高高的花香'], answer: '高高的山' },
    ],
    tip: {
      learn: ['「比一比」是「Ａ一Ａ」：比一比、找一找、想一想', '「長長的」是「ＡＡ的」，後面要接東西'],
      trap: '「ＡＡ的」後面要接名詞（小路、雲朵），不能接「香」這種感覺。',
    },
  },
  {
    no: 16,
    level: 3,
    unit: ALL,
    title: '照樣寫：一隻又一隻的',
    steps: [
      { kind: 'choice', prompt: '照「一個又一個的小朋友」，填填看：一隻又（　）的蝴蝶', choices: ['一朵', '一隻', '一個'], answer: '一隻' },
      { kind: 'choice', prompt: '一朵又一（　）的白雲', choices: ['隻', '個', '朵'], answer: '朵' },
      {
        kind: 'order',
        prompt: '排出「一條又一條的小路」。',
        items: ['的', '小路', '又一條', '一條'],
        answerOrder: ['一條', '又一條', '的', '小路'],
        preview: true,
      },
      { kind: 'choice', prompt: '哪一句寫對了？', choices: ['一朵又一朵的花', '一隻又一朵的花', '一個又一朵的花'], answer: '一朵又一朵的花' },
    ],
    tip: {
      learn: ['「一Ｘ又一Ｘ的」表示很多很多', '前後兩個量詞要一樣'],
      trap: '「一隻又一朵」前後量詞不一樣，是錯的；花要用「朵」。',
    },
  },
  {
    no: 17,
    level: 3,
    unit: ALL,
    title: '用「也」把兩句話合起來',
    intro: '「我喜歡畫畫。」「我喜歡唱歌。」可以合成一句話。',
    steps: [
      {
        kind: 'order',
        prompt: '把兩句話合成一句（標點也要排）。',
        items: ['也喜歡唱歌', '。', '我喜歡畫畫', '，'],
        answerOrder: ['我喜歡畫畫', '，', '也喜歡唱歌', '。'],
        preview: true,
      },
      { kind: 'choice', prompt: '你在看書，他（　）在看書。', choices: ['和', '也', '的'], answer: '也' },
      {
        kind: 'choice',
        prompt: '「也」放對地方的是哪一句？',
        choices: ['妹妹會唱歌，也弟弟會唱歌。', '妹妹會唱歌，弟弟會也唱歌。', '妹妹會唱歌，弟弟也會唱歌。'],
        answer: '妹妹會唱歌，弟弟也會唱歌。',
      },
      {
        kind: 'order',
        prompt: '「白花香。」「紅花香。」合成一句。',
        items: ['紅花', '也香', '。', '白花', '，'],
        answerOrder: ['白花', '，', '紅花', '也香', '。'],
        preview: true,
      },
    ],
    tip: {
      learn: ['兩件事一樣，可以用「也」合成一句', '前半句後面放「，」，整句最後放「。」'],
      trap: '「也」要放在人的後面：「弟弟也會」，不能說「也弟弟會」。',
    },
  },
  {
    no: 18,
    level: 3,
    unit: ALL,
    title: '排句子：誰和誰一起做什麼',
    steps: [
      {
        kind: 'order',
        prompt: '看圖排句子：👦👧📖',
        items: ['一起', '看書', '。', '哥哥和姐姐'],
        answerOrder: ['哥哥和姐姐', '一起', '看書', '。'],
        preview: true,
      },
      {
        kind: 'order',
        prompt: '看圖排句子：👨👧🎠',
        items: ['盪秋千', '爸爸', '。', '陪我'],
        answerOrder: ['爸爸', '陪我', '盪秋千', '。'],
        preview: true,
      },
      {
        kind: 'choice',
        prompt: '哪一句是在說「誰在做什麼事」？',
        choices: ['好高的溜滑梯！', '弟弟在溜滑梯。', '溜滑梯在哪裡？'],
        answer: '弟弟在溜滑梯。',
      },
      {
        kind: 'order',
        prompt: '排出完整的句子。',
        items: ['玩秋千', '。', '朋友們', '一起'],
        answerOrder: ['朋友們', '一起', '玩秋千', '。'],
        preview: true,
      },
    ],
    tip: {
      learn: ['完整的句子要有「誰」和「做什麼」', '「一起」放在要做的事情前面'],
      trap: '「一起」要放在動作前面：「一起看書」，不是「看書一起」。',
    },
  },
  {
    no: 19,
    level: 3,
    unit: ALL,
    title: '問句與「是」字句',
    steps: [
      {
        kind: 'order',
        prompt: '排出問句。',
        items: ['鉛筆', '這是', '？', '誰的'],
        answerOrder: ['這是', '誰的', '鉛筆', '？'],
        preview: true,
      },
      {
        kind: 'choice',
        prompt: '哪一句是問句？',
        choices: ['這是我的帽子。', '這是誰的帽子？', '帽子好多啊！'],
        answer: '這是誰的帽子？',
      },
      { kind: 'punctPlace', prompt: '先選標點，再點它要放的地方。', text: '你從哪裡來', at: 5, mark: '？', marks: ['，', '。', '？'] },
      {
        kind: 'order',
        prompt: '排出「是」字句。',
        items: ['好朋友', '是', '。', '他', '我的'],
        answerOrder: ['他', '是', '我的', '好朋友', '。'],
        preview: true,
      },
      { kind: 'choice', prompt: '「裡面和外面有什麼不同」，最後要放什麼標點？', choices: ['。', '，', '？'], answer: '？' },
    ],
    tip: {
      learn: ['有「誰、什麼、哪裡」的問句，最後放「？」', '「Ａ是Ｂ」可以介紹一個人或東西'],
      trap: '問句的最後要用「？」，不要習慣性地寫「。」。',
    },
  },
  {
    no: 20,
    level: 3,
    unit: READ,
    title: '短文閱讀：小路上',
    passage: {
      title: '小路上',
      text: '早上，我和小狗走在小路上。小路兩旁開著紅花和白花，好香啊！小狗跑到前面，又跑回來，好像在說：「快來陪我玩！」我們一起向前走，走到大門口，媽媽說：「你們回來了！」',
    },
    steps: [
      { kind: 'choice', prompt: '我和誰一起走在小路上？', choices: ['小貓', '小狗', '小鳥'], answer: '小狗' },
      { kind: 'choice', prompt: '小路兩旁開著什麼花？', choices: ['紅花和白花', '紅花和黃花', '只有白花'], answer: '紅花和白花' },
      { kind: 'choice', prompt: '小狗跑到前面又跑回來，好像在說什麼？', choices: ['我好累。', '快來陪我玩！', '我要回家。'], answer: '快來陪我玩！' },
      { kind: 'choice', prompt: '最後，我們走到了哪裡？', choices: ['公園', '大門口', '山上'], answer: '大門口' },
      {
        kind: 'multi',
        prompt: '哪些是短文裡寫到的？（可以選很多個）',
        choices: ['花很香', '小狗真的會說話', '我們一起向前走', '天上下雨了'],
        answers: ['花很香', '我們一起向前走'],
      },
    ],
    tip: {
      learn: ['答案要回到文章裡找，不能用猜的', '「好像在說」不是真的會說話'],
      trap: '小狗是「好像在說」，所以「小狗真的會說話」不對。',
    },
  },
  {
    no: 21,
    level: 3,
    unit: READ,
    title: '【壓軸】短文閱讀：新朋友',
    passage: {
      title: '新朋友',
      text: '小熊第一天來上學，一個人坐在門（ㄨㄞˋ）。小兔看見了，走過去說：「你好！我是小兔，我們一起玩好嗎？」小熊好（ㄎㄞ）心，拉著小兔的手說：「好啊！」從那天起，他們天天一起玩。',
    },
    steps: [
      { kind: 'write', prompt: '看注音寫國字：一個人坐在門（ㄨㄞˋ）', char: '外', highlight: '門（ㄨㄞˋ）' },
      { kind: 'write', prompt: '看注音寫國字：小熊好（ㄎㄞ）心', char: '開', highlight: '好（ㄎㄞ）心' },
      { kind: 'choice', prompt: '小兔看見小熊，第一句話說了什麼？', choices: ['你好！', '再見！', '走開！'], answer: '你好！' },
      {
        kind: 'choice',
        prompt: '哪一句是有禮貌又完整的自我介紹？',
        choices: ['你好！我是小兔。', '喂！你是誰？', '我要玩。'],
        answer: '你好！我是小兔。',
      },
      { kind: 'choice', prompt: '從那天起，小熊和小兔怎麼了？', choices: ['不說話了', '天天一起玩', '都回家了'], answer: '天天一起玩' },
    ],
    tip: {
      learn: ['讀文章時，也要會寫裡面的生字', '交朋友先打招呼，再介紹自己'],
      trap: '自我介紹要先說「你好」，再說「我是……」，句子才完整又有禮貌。',
    },
  },
]
