/* ==========================================================================
   拼音探险岛 - 核心拼音启蒙数据库 (面向 3-5 岁宝宝)
   包含：6 个单韵母 + 23 个声母 + 四声调家庭 + 87 个标准两拼魔法组合
   ========================================================================== */

window.PINYIN_DATA = (function () {
  // 声调工具：给单韵母加标调（i 上标调点去掉）
  const TONE_MAP = {
    a: ['ā', 'á', 'ǎ', 'à'],
    o: ['ō', 'ó', 'ǒ', 'ò'],
    e: ['ē', 'é', 'ě', 'è'],
    i: ['ī', 'í', 'ǐ', 'ì'],
    u: ['ū', 'ú', 'ǔ', 'ù'],
    'ü': ['ǖ', 'ǘ', 'ǚ', 'ǜ']
  };

  function applyTone(vowel, tone) {
    const arr = TONE_MAP[vowel];
    if (!arr) return vowel;
    return arr[(tone || 1) - 1] || vowel;
  }

  // 1. 6 个单韵母（单韵母彩虹岛）
  const YUNMU = [
    {
      id: 'a',
      text: 'a',
      type: 'yunmu',
      color: '#FF6B6B',
      bg: '#FFE5E5',
      ttsChar: '啊',
      rhyme: '张大嘴巴 a a a，小女孩唱歌真好听',
      tip: '嘴巴张得大大的',
      emoji: '👧',
      word: '阿姨',
      wordPinyin: 'ā yí',
      wordTts: '阿姨的阿',
      actionText: '张大嘴巴唱起歌！',
      tones: [
        { tone: 1, mark: 'ā', tts: '啊', word: '阿姨', emoji: '👩' },
        { tone: 2, mark: 'á', tts: '啊？', word: '啊？什么呀', emoji: '🤔' },
        { tone: 3, mark: 'ǎ', tts: '阿', word: '阿嚏打喷嚏', emoji: '🤧' },
        { tone: 4, mark: 'à', tts: '啊！', word: '啊！好漂亮', emoji: '🤩' }
      ]
    },
    {
      id: 'o',
      text: 'o',
      type: 'yunmu',
      color: '#FF9F43',
      bg: '#FFF0DC',
      ttsChar: '喔',
      rhyme: '圆圆嘴巴 o o o，大公鸡喔喔叫起床',
      tip: '嘴巴圆圆像小泡泡',
      emoji: '🐓',
      word: '公鸡喔喔',
      wordPinyin: 'ō ō',
      wordTts: '大公鸡喔喔叫',
      actionText: '公鸡早起喔喔叫！',
      tones: [
        { tone: 1, mark: 'ō', tts: '喔', word: '喔喔叫', emoji: '🐓' },
        { tone: 2, mark: 'ó', tts: '哦？', word: '哦？真的吗', emoji: '😮' },
        { tone: 3, mark: 'ǒ', tts: '哦', word: '哦原来如此', emoji: '💡' },
        { tone: 4, mark: 'ò', tts: '哦！', word: '哦！我知道啦', emoji: '😊' }
      ]
    },
    {
      id: 'e',
      text: 'e',
      type: 'yunmu',
      color: '#F5B700',
      bg: '#FFF8D6',
      ttsChar: '鹅',
      rhyme: '扁扁嘴巴 e e e，一只大白鹅水中游',
      tip: '嘴角向两边轻轻微笑',
      emoji: '🦢',
      word: '大白鹅',
      wordPinyin: 'bái é',
      wordTts: '大白鹅的鹅',
      actionText: '白鹅浮在水面上！',
      tones: [
        { tone: 1, mark: 'ē', tts: '婀', word: '婀娜跳舞', emoji: '💃' },
        { tone: 2, mark: 'é', tts: '鹅', word: '大白鹅', emoji: '🦢' },
        { tone: 3, mark: 'ě', tts: '恶心', word: '小鹅点点头', emoji: '🐥' },
        { tone: 4, mark: 'è', tts: '鳄', word: '大鳄鱼', emoji: '🐊' }
      ]
    },
    {
      id: 'i',
      text: 'i',
      type: 'yunmu',
      color: '#4ECDC4',
      bg: '#E0FAF7',
      ttsChar: '衣',
      rhyme: '牙齿对齐 i i i，宝宝穿上漂亮新衣',
      tip: '牙齿对齐笑嘻嘻',
      emoji: '👕',
      word: '新衣服',
      wordPinyin: 'yī fu',
      wordTts: '新衣服的衣',
      actionText: '穿上新衣真神气！',
      tones: [
        { tone: 1, mark: 'ī', tts: '衣', word: '新衣服', emoji: '👕' },
        { tone: 2, mark: 'í', tts: '姨', word: '好阿姨', emoji: '👩' },
        { tone: 3, mark: 'ǐ', tts: '椅', word: '小椅子', emoji: '🪑' },
        { tone: 4, mark: 'ì', tts: '艺', word: '小画家', emoji: '🎨' }
      ]
    },
    {
      id: 'u',
      text: 'u',
      type: 'yunmu',
      color: '#4D96FF',
      bg: '#E4F0FF',
      ttsChar: '乌',
      rhyme: '嘴巴突出 u u u，一只小乌龟慢慢爬',
      tip: '小嘴噘起像吹小哨',
      emoji: '🐢',
      word: '小乌龟',
      wordPinyin: 'wū guī',
      wordTts: '小乌龟的乌',
      actionText: '乌龟慢慢爬呀爬！',
      tones: [
        { tone: 1, mark: 'ū', tts: '屋', word: '小木屋', emoji: '🏠' },
        { tone: 2, mark: 'ú', tts: '蜈', word: '小蜈蚣', emoji: '🐛' },
        { tone: 3, mark: 'ǔ', tts: '五', word: '数字五', emoji: '🖐️' },
        { tone: 4, mark: 'ù', tts: '雾', word: '白雾蒙蒙', emoji: '☁️' }
      ]
    },
    {
      id: 'ü',
      text: 'ü',
      type: 'yunmu',
      color: '#9B72FF',
      bg: '#EFE7FF',
      ttsChar: '鱼',
      rhyme: '小鱼吐泡 ü ü ü，头上戴着两颗小水珠',
      tip: '小嘴撮成小圆圈',
      emoji: '🐟',
      word: '小金鱼',
      wordPinyin: 'xiǎo yú',
      wordTts: '小金鱼的鱼',
      actionText: '小鱼吐出两个泡泡！',
      tones: [
        { tone: 1, mark: 'ǖ', tts: '淤', word: '小鱼游啊游', emoji: '🐠' },
        { tone: 2, mark: 'ǘ', tts: '鱼', word: '小金鱼', emoji: '🐟' },
        { tone: 3, mark: 'ǚ', tts: '雨', word: '下小雨', emoji: '🌧️' },
        { tone: 4, mark: 'ǜ', tts: '玉', word: '甜玉米', emoji: '🌽' }
      ]
    }
  ];

  // 2. 23 个声母，分成 6 节小火车编组（声母森林车站）
  const SHENGMU_GROUPS = [
    { id: 'g1', name: '第一车厢', sub: 'b p m f', emoji: '🚂', color: '#FF6B6B', letters: ['b', 'p', 'm', 'f'] },
    { id: 'g2', name: '第二车厢', sub: 'd t n l', emoji: '🍏', color: '#FF9F43', letters: ['d', 't', 'n', 'l'] },
    { id: 'g3', name: '第三车厢', sub: 'g k h', emoji: '🕊️', color: '#45B764', letters: ['g', 'k', 'h'] },
    { id: 'g4', name: '第四车厢', sub: 'j q x', emoji: '🎈', color: '#38B6FF', letters: ['j', 'q', 'x'] },
    { id: 'g5', name: '翘舌车厢', sub: 'zh ch sh r', emoji: '🦁', color: '#9B72FF', letters: ['zh', 'ch', 'sh', 'r'] },
    { id: 'g6', name: '星空车厢', sub: 'z c s y w', emoji: '⭐', color: '#FF6FB5', letters: ['z', 'c', 's', 'y', 'w'] }
  ];

  const SHENGMU = [
    { id: 'b', text: 'b', type: 'shengmu', group: 'g1', color: '#FF6B6B', bg: '#FFE8E8', ttsChar: '波', rhyme: '右下半圆 b b b，大菠萝真香甜', tip: '双唇闭紧轻轻爆开', emoji: '🍍', word: '大菠萝', wordPinyin: 'bō luó', wordTts: '大菠萝的波' },
    { id: 'p', text: 'p', type: 'shengmu', group: 'g1', color: '#FF7B54', bg: '#FFEBE3', ttsChar: '坡', rhyme: '右上半圆 p p p，宝宝开心爬山坡', tip: '双唇闭紧吹出一口气', emoji: '⛰️', word: '爬山坡', wordPinyin: 'shān pō', wordTts: '爬山坡的坡' },
    { id: 'm', text: 'm', type: 'shengmu', group: 'g1', color: '#FF5E8A', bg: '#FFE6EF', ttsChar: '摸', rhyme: '两个门洞 m m m，蒙上眼睛摸一摸', tip: '双唇轻闭鼻子嗡嗡响', emoji: '🐱', word: '小猫咪', wordPinyin: 'xiǎo māo', wordTts: '小猫咪的猫' },
    { id: 'f', text: 'f', type: 'shengmu', group: 'g1', color: '#F06595', bg: '#FFE7F1', ttsChar: '佛', rhyme: '一根拐杖 f f f，呼呼吹动大风车', tip: '上门牙轻咬下嘴唇吹气', emoji: '🪁', word: '大风车', wordPinyin: 'fēng chē', wordTts: '大风车的风' },

    { id: 'd', text: 'd', type: 'shengmu', group: 'g2', color: '#FF9F43', bg: '#FFF1DE', ttsChar: '德', rhyme: '左下半圆 d d d，小马跑步得得得', tip: '舌尖轻顶上牙龈弹开', emoji: '🥁', word: '敲大鼓', wordPinyin: 'dà gǔ', wordTts: '大鼓的大' },
    { id: 't', text: 't', type: 'shengmu', group: 'g2', color: '#F79F1F', bg: '#FFF3D9', ttsChar: '特', rhyme: '一把伞柄 t t t，小白兔蹦蹦跳', tip: '舌尖弹开吹出一口气', emoji: '🐰', word: '小白兔', wordPinyin: 'bái tù', wordTts: '小白兔的兔' },
    { id: 'n', text: 'n', type: 'shengmu', group: 'g2', color: '#E69F00', bg: '#FFF5D6', ttsChar: '呢', rhyme: '一个门洞 n n n，小牛哞哞喝牛奶', tip: '舌尖顶住鼻子出气', emoji: '🐮', word: '小奶牛', wordPinyin: 'nǎi niú', wordTts: '小奶牛的牛' },
    { id: 'l', text: 'l', type: 'shengmu', group: 'g2', color: '#D99B00', bg: '#FFF6D1', ttsChar: '乐', rhyme: '一根小棍 l l l，快乐敲起小铃铛', tip: '舌尖轻点两边透气', emoji: '🔔', word: '小铃铛', wordPinyin: 'líng dang', wordTts: '快乐的乐' },

    { id: 'g', text: 'g', type: 'shengmu', group: 'g3', color: '#45B764', bg: '#E3F8E8', ttsChar: '哥', rhyme: '九字加钩 g g g，小白鸽飞上天', tip: '舌根轻轻抬起发声', emoji: '🕊️', word: '小白鸽', wordPinyin: 'bái gē', wordTts: '小白鸽的鸽' },
    { id: 'k', text: 'k', type: 'shengmu', group: 'g3', color: '#2ECC71', bg: '#E0F9EA', ttsChar: '科', rhyme: '水草蝌蚪 k k k，小蝌蚪找妈妈', tip: '舌根抬起用力送气', emoji: '🐸', word: '小蝌蚪', wordPinyin: 'kē dǒu', wordTts: '小蝌蚪的蝌' },
    { id: 'h', text: 'h', type: 'shengmu', group: 'g3', color: '#20BF6B', bg: '#DFF7EC', ttsChar: '喝', rhyme: '一把小椅 h h h，宝宝咕咚喝口水', tip: '张开小嘴轻轻哈气', emoji: '🥤', word: '喝开水', wordPinyin: 'hē shuǐ', wordTts: '喝水的喝' },

    { id: 'j', text: 'j', type: 'shengmu', group: 'g4', color: '#38B6FF', bg: '#E1F4FF', ttsChar: '鸡', rhyme: '竖弯加点 j j j，小小母鸡捉虫吃', tip: '舌面抬高轻轻发音', emoji: '🐥', word: '小黄鸡', wordPinyin: 'xiǎo jī', wordTts: '小黄鸡的鸡' },
    { id: 'q', text: 'q', type: 'shengmu', group: 'g4', color: '#2E86DE', bg: '#E1EEFF', ttsChar: '七', rhyme: '左上半圆 q q q，彩色气球飞上天', tip: '舌面抬高送出一口气', emoji: '🎈', word: '大气球', wordPinyin: 'qì qiú', wordTts: '气球的气' },
    { id: 'x', text: 'x', type: 'shengmu', group: 'g4', color: '#0ABDE3', bg: '#DEF8FF', ttsChar: '西', rhyme: '一个大叉 x x x，切开西瓜甜又甜', tip: '嘴角微笑轻轻吹气', emoji: '🍉', word: '大西瓜', wordPinyin: 'xī guā', wordTts: '大西瓜的西' },

    { id: 'zh', text: 'zh', type: 'shengmu', group: 'g5', color: '#9B72FF', bg: '#EFE8FF', ttsChar: '知', rhyme: '翘起舌头 zh zh zh，小蜘蛛织大网', tip: '小舌头轻轻往上翘', emoji: '🕷️', word: '小蜘蛛', wordPinyin: 'zhī zhū', wordTts: '小蜘蛛的蜘' },
    { id: 'ch', text: 'ch', type: 'shengmu', group: 'g5', color: '#8854D0', bg: '#EDE5FA', ttsChar: '吃', rhyme: '翘起舌头 ch ch ch，大口吃饭长得高', tip: '舌头翘起吹出一口气', emoji: '🍎', word: '吃苹果', wordPinyin: 'chī guǒ', wordTts: '吃苹果的吃' },
    { id: 'sh', text: 'sh', type: 'shengmu', group: 'g5', color: '#A55EEA', bg: '#F2E6FF', ttsChar: '狮', rhyme: '翘起舌头 sh sh sh，大狮子威风凛凛', tip: '舌头翘起轻轻吹风', emoji: '🦁', word: '大狮子', wordPinyin: 'shī zi', wordTts: '大狮子的狮' },
    { id: 'r', text: 'r', type: 'shengmu', group: 'g5', color: '#7B61FF', bg: '#EBE7FF', ttsChar: '日', rhyme: '一棵小苗 r r r，红红太阳晒暖暖', tip: '舌尖翘起声音颤颤的', emoji: '☀️', word: '红日出', wordPinyin: 'rì chū', wordTts: '红日的日' },

    { id: 'z', text: 'z', type: 'shengmu', group: 'g6', color: '#FF6FB5', bg: '#FFE6F3', ttsChar: '资', rhyme: '像个二字 z z z，小宝宝爱写字', tip: '舌尖平平顶住牙齿', emoji: '✏️', word: '写大字', wordPinyin: 'xiě zì', wordTts: '写字的字' },
    { id: 'c', text: 'c', type: 'shengmu', group: 'g6', color: '#F368E0', bg: '#FEE6FA', ttsChar: '雌', rhyme: '半个圆圈 c c c，小小刺猬背果子', tip: '舌尖平平用力吹气', emoji: '🦔', word: '小刺猬', wordPinyin: 'cì wei', wordTts: '小刺猬的刺' },
    { id: 's', text: 's', type: 'shengmu', group: 'g6', color: '#EE5253', bg: '#FFE7E7', ttsChar: '思', rhyme: '半个八字 s s s，春蚕吐丝亮晶晶', tip: '牙齿轻合嘶嘶吹气', emoji: '🐛', word: '蚕吐丝', wordPinyin: 'tǔ sī', wordTts: '吐丝的丝' },
    { id: 'y', text: 'y', type: 'shengmu', group: 'g6', color: '#54A0FF', bg: '#E5F1FF', ttsChar: '衣', rhyme: '树杈衣架 y y y，小鸭嘎嘎水中游', tip: '像 i 一样牙齿笑嘻嘻', emoji: '🦆', word: '小黄鸭', wordPinyin: 'xiǎo yā', wordTts: '小黄鸭的鸭' },
    { id: 'w', text: 'w', type: 'shengmu', group: 'g6', color: '#5F27CD', bg: '#EAE3FA', ttsChar: '乌', rhyme: '屋顶波浪 w w w，青蛙呱呱叫不停', tip: '像 u 一样小嘴往前噘', emoji: '🐸', word: '小青蛙', wordPinyin: 'qīng wā', wordTts: '青蛙的蛙' }
  ];

  const ALL_LETTERS = YUNMU.concat(SHENGMU);
  const LETTER_MAP = {};
  ALL_LETTERS.forEach((item) => { LETTER_MAP[item.id] = item; });

  // 3. 声调过山车山谷：精选 8 组发声 100% 精准的四声宝宝词家族
  const TONE_FAMILIES = [
    {
      id: 'ma',
      base: 'm',
      vowel: 'a',
      displayBase: 'ma',
      label: 'ma 家族',
      icon: '🐴',
      tones: [
        { tone: 1, pinyin: 'mā', char: '妈', word: '好妈妈', emoji: '👩', tts: '妈，好妈妈' },
        { tone: 2, pinyin: 'má', char: '麻', word: '小麻雀', emoji: '🐦', tts: '麻，小麻雀' },
        { tone: 3, pinyin: 'mǎ', char: '马', word: '小白马', emoji: '🐴', tts: '马，小白马' },
        { tone: 4, pinyin: 'mà', char: '骂', word: '不吵架', emoji: '😤', tts: '骂，四声骂' }
      ]
    },
    {
      id: 'ba',
      base: 'b',
      vowel: 'a',
      displayBase: 'ba',
      label: 'ba 家族',
      icon: '👨',
      tones: [
        { tone: 1, pinyin: 'bā', char: '八', word: '数字八', emoji: '8️⃣', tts: '八，数字八' },
        { tone: 2, pinyin: 'bá', char: '拔', word: '拔萝卜', emoji: '🥕', tts: '拔，拔萝卜' },
        { tone: 3, pinyin: 'bǎ', char: '把', word: '一把伞', emoji: '☂️', tts: '把，一把伞' },
        { tone: 4, pinyin: 'bà', char: '爸', word: '好爸爸', emoji: '👨', tts: '爸，好爸爸' }
      ]
    },
    {
      id: 'yi',
      base: 'y',
      vowel: 'i',
      displayBase: 'yi',
      label: 'i / yi 家族',
      icon: '👕',
      tones: [
        { tone: 1, pinyin: 'yī', char: '衣', word: '新衣服', emoji: '👕', tts: '衣，新衣服' },
        { tone: 2, pinyin: 'yí', char: '姨', word: '好阿姨', emoji: '👩', tts: '姨，好阿姨' },
        { tone: 3, pinyin: 'yǐ', char: '椅', word: '小椅子', emoji: '🪑', tts: '椅，小椅子' },
        { tone: 4, pinyin: 'yì', char: '亿', word: '一亿颗星', emoji: '✨', tts: '亿，一亿颗星' }
      ]
    },
    {
      id: 'wu',
      base: 'w',
      vowel: 'u',
      displayBase: 'wu',
      label: 'u / wu 家族',
      icon: '🏠',
      tones: [
        { tone: 1, pinyin: 'wū', char: '屋', word: '小木屋', emoji: '🏠', tts: '屋，小木屋' },
        { tone: 2, pinyin: 'wú', char: '蜈', word: '小蜈蚣', emoji: '🐛', tts: '蜈，小蜈蚣' },
        { tone: 3, pinyin: 'wǔ', char: '五', word: '数字五', emoji: '🖐️', tts: '五，数字五' },
        { tone: 4, pinyin: 'wù', char: '雾', word: '大白雾', emoji: '🌫️', tts: '雾，大白雾' }
      ]
    },
    {
      id: 'yu',
      base: 'y',
      vowel: 'u',
      displayBase: 'yu',
      label: 'ü / yu 家族',
      icon: '🐟',
      tones: [
        { tone: 1, pinyin: 'yū', char: '淤', word: '小池塘', emoji: '🪷', tts: '淤，一声淤' },
        { tone: 2, pinyin: 'yú', char: '鱼', word: '小金鱼', emoji: '🐟', tts: '鱼，小金鱼' },
        { tone: 3, pinyin: 'yǔ', char: '雨', word: '下小雨', emoji: '🌧️', tts: '雨，下小雨' },
        { tone: 4, pinyin: 'yù', char: '玉', word: '甜玉米', emoji: '🌽', tts: '玉，甜玉米' }
      ]
    },
    {
      id: 'da',
      base: 'd',
      vowel: 'a',
      displayBase: 'da',
      label: 'da 家族',
      icon: '🐘',
      tones: [
        { tone: 1, pinyin: 'dā', char: '搭', word: '搭积木', emoji: '🧱', tts: '搭，搭积木' },
        { tone: 2, pinyin: 'dá', char: '答', word: '答对啦', emoji: '🙋', tts: '答，答对啦' },
        { tone: 3, pinyin: 'dǎ', char: '打', word: '打小鼓', emoji: '🥁', tts: '打，打小鼓' },
        { tone: 4, pinyin: 'dà', char: '大', word: '大灰象', emoji: '🐘', tts: '大，大灰象' }
      ]
    },
    {
      id: 'tu',
      base: 't',
      vowel: 'u',
      displayBase: 'tu',
      label: 'tu 家族',
      icon: '🐰',
      tones: [
        { tone: 1, pinyin: 'tū', char: '秃', word: '光秃秃', emoji: '🥚', tts: '秃，光秃秃' },
        { tone: 2, pinyin: 'tú', char: '图', word: '画图画', emoji: '🖼️', tts: '图，画图画' },
        { tone: 3, pinyin: 'tǔ', char: '土', word: '小泥土', emoji: '🌱', tts: '土，小泥土' },
        { tone: 4, pinyin: 'tù', char: '兔', word: '小白兔', emoji: '🐰', tts: '兔，小白兔' }
      ]
    }
  ];

  const TONE_INFO = [
    { tone: 1, name: '一声平', short: '平路', mark: 'ˉ', color: '#FF6B6B', desc: '小火车开在平平的路' },
    { tone: 2, name: '二声扬', short: '爬坡', mark: 'ˊ', color: '#FF9F43', desc: '小火车呜呜爬上山坡' },
    { tone: 3, name: '三声拐弯', short: '山谷', mark: 'ˇ', color: '#45B764', desc: '下山谷再往上爬呀爬' },
    { tone: 4, name: '四声降', short: '滑梯', mark: 'ˋ', color: '#4D96FF', desc: '哧溜一下滑下大滑梯' }
  ];

  // 4. 碰碰魔法车站：87 个标准「声母 + 单韵母」两拼有效组合（全部配中文词 + 图标 + 准确汉字读音）
  // key 格式: `${initial}+${final}`
  // dropDots: true 表示 j/q/x/y 遇 ü 去两点规则！
  const BLEND_TABLE = {
    'b+a': { defaultTone: 4, tones: { 1: ['八', '数字八', '8️⃣'], 2: ['拔', '拔萝卜', '🥕'], 3: ['把', '一把伞', '☂️'], 4: ['爸', '好爸爸', '👨'] } },
    'b+o': { defaultTone: 1, tones: { 1: ['菠', '大菠萝', '🍍'], 2: ['脖', '长脖子', '🦒'], 3: ['跛', '慢慢走', '🐢'], 4: ['薄', '薄荷叶', '🌿'] } },
    'b+i': { defaultTone: 3, tones: { 2: ['鼻', '小鼻子', '👃'], 3: ['笔', '彩色笔', '🖍️'], 4: ['闭', '闭眼睛', '😌'] } },
    'b+u': { defaultTone: 4, tones: { 3: ['补', '补衣服', '🧵'], 4: ['布', '小布熊', '🧸'] } },

    'p+a': { defaultTone: 2, tones: { 1: ['趴', '趴地上', '🐶'], 2: ['爬', '爬山坡', '⛰️'], 4: ['怕', '不怕黑', '🌙'] } },
    'p+o': { defaultTone: 1, tones: { 1: ['坡', '小山坡', '⛰️'], 2: ['婆', '外婆好', '👵'], 4: ['破', '蛋壳破', '🐣'] } },
    'p+i': { defaultTone: 2, tones: { 1: ['披', '披风衣', '🦸'], 2: ['皮', '皮球跳', '⚽'], 3: ['匹', '一匹马', '🐴'] } },
    'p+u': { defaultTone: 2, tones: { 1: ['扑', '扑蝴蝶', '🦋'], 2: ['葡', '甜葡萄', '🍇'], 3: ['谱', '音乐谱', '🎼'], 4: ['瀑', '大瀑布', '🌊'] } },

    'm+a': { defaultTone: 1, tones: { 1: ['妈', '好妈妈', '👩'], 2: ['麻', '小麻雀', '🐦'], 3: ['马', '小白马', '🐴'], 4: ['骂', '不生气', '😊'] } },
    'm+o': { defaultTone: 2, tones: { 1: ['摸', '摸小猫', '🐱'], 2: ['蘑', '小蘑菇', '🍄'], 3: ['抹', '抹果酱', '🍓'], 4: ['墨', '黑墨水', '🖋️'] } },
    'm+e': { defaultTone: 1, tones: { 1: ['么', '怎么啦', '🤔'] } },
    'm+i': { defaultTone: 3, tones: { 1: ['咪', '小猫咪', '🐱'], 2: ['迷', '走迷宫', '🌀'], 3: ['米', '白米饭', '🍚'], 4: ['蜜', '甜蜂蜜', '🍯'] } },
    'm+u': { defaultTone: 4, tones: { 3: ['母', '大母鸡', '🐔'], 4: ['木', '大木马', '🎠'] } },

    'f+a': { defaultTone: 1, tones: { 1: ['发', '小火车发车', '🚂'], 3: ['法', '小魔法', '🪄'] } },
    'f+o': { defaultTone: 2, tones: { 2: ['佛', '笑眯眯', '😊'] } },
    'f+u': { defaultTone: 2, tones: { 1: ['夫', '渔夫爷爷', '🎣'], 2: ['福', '大福字', '🏮'], 3: ['斧', '小斧头', '🪓'], 4: ['父', '爸爸牵手', '👨‍👧'] } },

    'd+a': { defaultTone: 4, tones: { 1: ['搭', '搭积木', '🧱'], 2: ['答', '答对啦', '🙋'], 3: ['打', '打小鼓', '🥁'], 4: ['大', '大灰象', '🐘'] } },
    'd+e': { defaultTone: 2, tones: { 2: ['得', '得小红花', '🌺'] } },
    'd+i': { defaultTone: 4, tones: { 1: ['滴', '小水滴', '💧'], 2: ['笛', '吹笛子', '🪈'], 3: ['底', '海底世界', '🐙'], 4: ['弟', '小弟弟', '👶'] } },
    'd+u': { defaultTone: 2, tones: { 1: ['嘟', '汽车嘟嘟', '🚗'], 2: ['读', '读绘本', '📖'], 3: ['堵', '不堵车', '🚦'], 4: ['肚', '圆肚皮', '🐻'] } },

    't+a': { defaultTone: 3, tones: { 1: ['他', '小伙伴', '👦'], 3: ['塔', '积木高塔', '🏰'], 4: ['踏', '踏青去', '🌿'] } },
    't+e': { defaultTone: 4, tones: { 4: ['特', '特别棒', '🌟'] } },
    't+i': { defaultTone: 1, tones: { 1: ['梯', '滑滑梯', '🛝'], 2: ['提', '提灯笼', '🏮'], 3: ['体', '做体操', '🤸'], 4: ['剃', '理发啦', '✂️'] } },
    't+u': { defaultTone: 4, tones: { 1: ['秃', '光秃秃', '🥚'], 2: ['图', '看图画', '🖼️'], 3: ['土', '小泥土', '🌱'], 4: ['兔', '小白兔', '🐰'] } },

    'n+a': { defaultTone: 2, tones: { 2: ['拿', '拿苹果', '🍎'], 3: ['哪', '在哪里', '🔍'], 4: ['那', '那颗星星', '⭐'] } },
    'n+e': { defaultTone: 2, tones: { 2: ['呢', '你在干嘛呢', '🐥'] } },
    'n+i': { defaultTone: 3, tones: { 2: ['泥', '玩橡皮泥', '🎨'], 3: ['你', '你好呀', '👋'], 4: ['逆', '泡泡飞', '🫧'] } },
    'n+u': { defaultTone: 3, tones: { 3: ['努', '真努力', '💪'], 4: ['怒', '不发怒', '😌'] } },
    'n+ü': { defaultTone: 3, tones: { 3: ['女', '小女孩', '👧'] } },

    'l+a': { defaultTone: 1, tones: { 1: ['拉', '拉拉手', '🤝'], 3: ['喇', '小喇叭', '🎺'], 4: ['蜡', '小红蜡烛', '🕯️'] } },
    'l+e': { defaultTone: 4, tones: { 4: ['乐', '真快乐', '😄'] } },
    'l+i': { defaultTone: 2, tones: { 2: ['梨', '大鸭梨', '🍐'], 3: ['礼', '大礼物', '🎁'], 4: ['栗', '甜栗子', '🌰'] } },
    'l+u': { defaultTone: 4, tones: { 1: ['噜', '小猪呼噜', '🐷'], 2: ['炉', '暖火炉', '🔥'], 3: ['卤', '香卤蛋', '🥚'], 4: ['鹿', '梅花鹿', '🦌'] } },
    'l+ü': { defaultTone: 4, tones: { 2: ['驴', '小毛驴', '🫏'], 3: ['旅', '去旅行', '🧳'], 4: ['绿', '绿树叶', '🍃'] } },

    'g+a': { defaultTone: 1, tones: { 1: ['嘎', '小鸭嘎嘎', '🦆'] } },
    'g+e': { defaultTone: 1, tones: { 1: ['哥', '好哥哥', '👦'], 2: ['格', '小格子', '🏁'], 4: ['个', '一个苹果', '🍎'] } },
    'g+u': { defaultTone: 3, tones: { 1: ['菇', '小蘑菇', '🍄'], 3: ['鼓', '敲大鼓', '🥁'], 4: ['故', '讲故事', '📖'] } },

    'k+a': { defaultTone: 3, tones: { 1: ['咔', '咔嚓拍照', '📷'], 3: ['卡', '大卡车', '🚚'] } },
    'k+e': { defaultTone: 1, tones: { 1: ['蝌', '小蝌蚪', '🐸'], 2: ['壳', '小贝壳', '🐚'], 3: ['渴', '口渴喝水', '🥤'], 4: ['课', '听故事课', '📚'] } },
    'k+u': { defaultTone: 4, tones: { 1: ['哭', '宝宝不哭', '😊'], 3: ['苦', '苦瓜绿', '🥒'], 4: ['裤', '小裤子', '👖'] } },

    'h+a': { defaultTone: 1, tones: { 1: ['哈', '哈哈大笑', '😆'], 2: ['蛤', '小蛤蟆', '🐸'] } },
    'h+e': { defaultTone: 2, tones: { 1: ['喝', '喝牛奶', '🥛'], 2: ['河', '小河水', '🏞️'], 4: ['贺', '小贺卡', '💌'] } },
    'h+u': { defaultTone: 3, tones: { 1: ['呼', '呼呼吹风', '🌬️'], 2: ['狐', '小狐狸', '🦊'], 3: ['虎', '大老虎', '🐯'], 4: ['护', '爱护小树', '🌳'] } },

    'j+i': { defaultTone: 1, tones: { 1: ['鸡', '小黄鸡', '🐥'], 2: ['吉', '小吉他', '🎸'], 3: ['挤', '挤牛奶', '🥛'], 4: ['记', '日记本', '📔'] } },
    'j+ü': { dropDots: true, defaultTone: 2, tones: { 1: ['居', '小邻居', '🏡'], 2: ['橘', '甜橘子', '🍊'], 3: ['举', '举高高', '🙌'], 4: ['巨', '大巨人', '🦕'] } },

    'q+i': { defaultTone: 4, tones: { 1: ['七', '七星瓢虫', '🐞'], 2: ['旗', '小红旗', '🚩'], 3: ['起', '早起床', '⏰'], 4: ['气', '大气球', '🎈'] } },
    'q+ü': { dropDots: true, defaultTone: 4, tones: { 1: ['区', '游乐区', '🎡'], 2: ['渠', '小水渠', '💧'], 3: ['曲', '唱歌曲', '🎵'], 4: ['去', '去探险', '🧭'] } },

    'x+i': { defaultTone: 1, tones: { 1: ['西', '大西瓜', '🍉'], 2: ['席', '小草席', '🧺'], 3: ['洗', '洗小手', '🧼'], 4: ['戏', '玩游戏', '🎮'] } },
    'x+ü': { dropDots: true, defaultTone: 1, tones: { 1: ['须', '小猫胡须', '🐱'], 2: ['徐', '微风徐徐', '🍃'], 3: ['许', '许个愿望', '🌠'] } },

    'zh+a': { defaultTone: 3, tones: { 1: ['扎', '扎小辫', '👧'], 2: ['炸', '炸薯条', '🍟'], 3: ['眨', '眨眨眼睛', '👀'] } },
    'zh+e': { defaultTone: 2, tones: { 1: ['遮', '遮阳伞', '⛱️'], 2: ['折', '折纸船', '⛵'], 4: ['这', '这朵小花', '🌸'] } },
    'zh+i': { defaultTone: 1, tones: { 1: ['蜘', '小蜘蛛', '🕷️'], 2: ['直', '直尺子', '📏'], 3: ['纸', '折纸鹤', '🦢'], 4: ['智', '小智慧星', '⭐'] } },
    'zh+u': { defaultTone: 1, tones: { 1: ['猪', '小粉猪', '🐷'], 2: ['竹', '绿竹子', '🎋'], 3: ['煮', '煮面条', '🍜'], 4: ['住', '住小屋', '🏠'] } },

    'ch+a': { defaultTone: 2, tones: { 1: ['叉', '小叉子', '🍴'], 2: ['茶', '泡泡茶', '🍵'] } },
    'ch+e': { defaultTone: 1, tones: { 1: ['车', '小汽车', '🚗'] } },
    'ch+i': { defaultTone: 1, tones: { 1: ['吃', '吃草莓', '🍓'], 2: ['池', '小池塘', '🪷'], 3: ['尺', '小尺子', '📏'], 4: ['翅', '小翅膀', '🦋'] } },
    'ch+u': { defaultTone: 1, tones: { 1: ['出', '太阳出来', '🌅'], 2: ['厨', '小厨师', '👨‍🍳'], 3: ['楚', '真清楚', '✨'], 4: ['处', '到处看看', '👀'] } },

    'sh+a': { defaultTone: 1, tones: { 1: ['沙', '玩沙堡', '🏖️'], 3: ['傻', '小傻瓜', '😜'] } },
    'sh+e': { defaultTone: 2, tones: { 2: ['蛇', '小青蛇', '🐍'], 3: ['舍', '小木舍', '🏡'], 4: ['射', '踢球射门', '⚽'] } },
    'sh+i': { defaultTone: 1, tones: { 1: ['狮', '大狮子', '🦁'], 2: ['石', '小石头', '🪨'], 3: ['使', '小天使', '👼'], 4: ['柿', '红柿子', '🍅'] } },
    'sh+u': { defaultTone: 4, tones: { 1: ['书', '绘本故事书', '📚'], 2: ['熟', '果子熟啦', '🍑'], 3: ['鼠', '小松鼠', '🐿️'], 4: ['树', '大绿树', '🌳'] } },

    'r+e': { defaultTone: 4, tones: { 4: ['热', '热气球', '🎈'] } },
    'r+i': { defaultTone: 4, tones: { 4: ['日', '红太阳', '☀️'] } },
    'r+u': { defaultTone: 3, tones: { 2: ['如', '如意宝', '✨'], 3: ['乳', '香香牛乳', '🥛'], 4: ['入', '小入口', '🚪'] } },

    'z+a': { defaultTone: 2, tones: { 1: ['扎', '扎蝴蝶结', '🎀'], 2: ['砸', '砸金蛋', '🥚'] } },
    'z+e': { defaultTone: 2, tones: { 2: ['泽', '亮晶晶', '✨'] } },
    'z+i': { defaultTone: 3, tones: { 1: ['滋', '美滋滋', '😋'], 3: ['紫', '紫葡萄', '🍇'], 4: ['字', '写大字', '✏️'] } },
    'z+u': { defaultTone: 2, tones: { 2: ['足', '踢足球', '⚽'], 3: ['祖', '小祖宗', '👶'] } },

    'c+a': { defaultTone: 1, tones: { 1: ['擦', '擦小脸', '🧼'] } },
    'c+e': { defaultTone: 4, tones: { 4: ['册', '画画册', '📒'] } },
    'c+i': { defaultTone: 4, tones: { 2: ['瓷', '小瓷碗', '🥣'], 4: ['刺', '小刺猬', '🦔'] } },
    'c+u': { defaultTone: 1, tones: { 1: ['粗', '粗粗树干', '🌳'], 4: ['醋', '酸酸小醋', '🍶'] } },

    's+a': { defaultTone: 3, tones: { 1: ['撒', '撒花瓣', '🌸'], 3: ['洒', '洒水壶', '🚿'] } },
    's+e': { defaultTone: 4, tones: { 4: ['色', '七彩色', '🌈'] } },
    's+i': { defaultTone: 4, tones: { 1: ['丝', '小丝带', '🎀'], 4: ['四', '数字四', '4️⃣'] } },
    's+u': { defaultTone: 1, tones: { 1: ['苏', '花儿苏醒', '🌷'], 4: ['速', '小火车加速', '🚄'] } },

    'y+a': { defaultTone: 1, tones: { 1: ['鸭', '小黄鸭', '🦆'], 2: ['牙', '刷刷牙', '🪥'], 3: ['雅', '小优雅', '🦢'], 4: ['呀', '你好呀', '👋'] } },
    'y+e': { defaultTone: 4, tones: { 1: ['椰', '大椰子', '🥥'], 2: ['爷', '好爷爷', '👴'], 3: ['野', '小野花', '🌼'], 4: ['叶', '绿树叶', '🍃'] } },
    'y+i': { defaultTone: 1, tones: { 1: ['衣', '新衣服', '👕'], 2: ['姨', '好阿姨', '👩'], 3: ['椅', '小椅子', '🪑'], 4: ['艺', '小画家', '🎨'] } },
    'y+ü': { dropDots: true, defaultTone: 2, tones: { 1: ['淤', '小池塘', '🪷'], 2: ['鱼', '小金鱼', '🐟'], 3: ['雨', '下小雨', '🌧️'], 4: ['玉', '甜玉米', '🌽'] } },

    'w+a': { defaultTone: 1, tones: { 1: ['蛙', '小青蛙', '🐸'], 2: ['娃', '布娃娃', '🪆'], 3: ['瓦', '小房子瓦', '🏠'], 4: ['袜', '小袜子', '🧦'] } },
    'w+o': { defaultTone: 1, tones: { 1: ['窝', '小鸟窝', '🪺'], 3: ['我', '可爱的我', '🧒'], 4: ['握', '握握手', '🤝'] } },
    'w+u': { defaultTone: 1, tones: { 1: ['屋', '小木屋', '🏠'], 2: ['蜈', '小蜈蚣', '🐛'], 3: ['五', '数字五', '🖐️'], 4: ['雾', '白雾蒙蒙', '☁️'] } }
  };

  // 获取某个组合的拼读结果
  function getBlendResult(initialId, finalId, preferredTone) {
    const key = initialId + '+' + finalId;
    const entry = BLEND_TABLE[key];
    if (!entry) return null;

    const availableTones = Object.keys(entry.tones).map(Number);
    const tone = (preferredTone && entry.tones[preferredTone])
      ? preferredTone
      : entry.defaultTone;
    const tuple = entry.tones[tone];

    // j q x y 遇 ü 去掉两点
    const displayVowel = entry.dropDots ? 'u' : finalId;
    const markedVowel = applyTone(displayVowel, tone);
    const pinyin = initialId + markedVowel;

    return {
      key,
      initial: initialId,
      final: finalId,
      tone,
      availableTones,
      dropDots: !!entry.dropDots,
      pinyin,
      char: tuple[0],
      word: tuple[1],
      emoji: tuple[2]
    };
  }

  // 精选「神奇盲盒」超可爱宝宝词列表
  const SURPRISE_BLENDS = [
    ['m', 'a', 1], ['m', 'a', 3], ['b', 'a', 4], ['b', 'o', 1],
    ['p', 'u', 2], ['m', 'i', 3], ['t', 'u', 4], ['l', 'u', 4],
    ['l', 'i', 2], ['h', 'u', 2], ['h', 'u', 3], ['j', 'i', 1],
    ['j', 'ü', 2], ['q', 'i', 4], ['x', 'i', 1], ['zh', 'u', 1],
    ['ch', 'e', 1], ['sh', 'i', 1], ['sh', 'u', 4], ['r', 'i', 4],
    ['y', 'a', 1], ['y', 'ü', 2], ['y', 'e', 4], ['w', 'a', 1],
    ['d', 'a', 4], ['g', 'e', 1], ['k', 'e', 1], ['c', 'i', 4]
  ];

  // 为所有声母快速列出可搭配的单韵母
  function getValidFinalsFor(initialId) {
    return YUNMU.map((y) => y.id).filter((fid) => !!BLEND_TABLE[initialId + '+' + fid]);
  }

  function getValidInitialsFor(finalId) {
    return SHENGMU.map((s) => s.id).filter((sid) => !!BLEND_TABLE[sid + '+' + finalId]);
  }

  return {
    TONE_MAP,
    applyTone,
    YUNMU,
    SHENGMU_GROUPS,
    SHENGMU,
    ALL_LETTERS,
    LETTER_MAP,
    TONE_FAMILIES,
    TONE_INFO,
    BLEND_TABLE,
    SURPRISE_BLENDS,
    getBlendResult,
    getValidFinalsFor,
    getValidInitialsFor
  };
})();
