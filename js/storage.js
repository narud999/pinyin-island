/* ==========================================================================
   拼音探险岛 - 本地存储、星旗进度与护眼设置
   ========================================================================== */

window.PINYIN_STORAGE = (function () {
  const KEY = 'pinyin_adventure_island_v1';

  const DEFAULT_STATE = {
    stars: 0,
    litLetters: [],        // 已点亮的拼音 id 列表 (29个)
    bubbleCleared: 0,      // 泡泡海湾通关次数
    bubbleBest: 0,         // 泡泡海湾最高分
    toneCleared: 0,        // 声调过山车通关次数
    toneBest: 0,           // 声调过山车最高分
    blendsDone: [],        // 已碰出过的魔法词 key 列表 (如 'm+a')
    settings: {
      rate: 0.82,          // 语速: 0.68 慢速 / 0.82 标准宝宝 / 0.98 正常
      voiceURI: '',        // 首选语音 URI
      sfx: true,           // 趣味音效开关
      toneGlide: true,     // 四声音乐滑音提示
      autoGuide: true,     // 进岛自动语音引导
      useAudioPack: true,  // 优先播放火山引擎离线语音包 (audio/*.mp3)
      eyeCareMins: 15      // 护眼休息提醒（分钟，0 为关闭）
    }
  };

  let state = load();
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...clone(DEFAULT_STATE),
        ...parsed,
        settings: {
          ...DEFAULT_STATE.settings,
          ...(parsed.settings || {})
        }
      };
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      // 隐私模式或存储受限时静默降级
    }
    listeners.forEach((fn) => {
      try { fn(state); } catch (err) { /* ignore */ }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function addStars(n) {
    state.stars += n;
    save();
    return state.stars;
  }

  function lightLetter(id) {
    const isNew = !state.litLetters.includes(id);
    if (isNew) {
      state.litLetters.push(id);
      state.stars += 2;
      save();
    }
    return isNew;
  }

  function isLit(id) {
    return state.litLetters.includes(id);
  }

  function recordBlend(key) {
    const isNew = !state.blendsDone.includes(key);
    if (isNew) {
      state.blendsDone.push(key);
      state.stars += 1;
      save();
    }
    return isNew;
  }

  function recordBubbleWin(score) {
    state.bubbleCleared += 1;
    if (score > state.bubbleBest) state.bubbleBest = score;
    state.stars += 3;
    save();
  }

  function recordToneWin(score) {
    state.toneCleared += 1;
    if (score > state.toneBest) state.toneBest = score;
    state.stars += 3;
    save();
  }

  function updateSettings(patch) {
    state.settings = { ...state.settings, ...patch };
    save();
  }

  function resetProgress() {
    const keptSettings = { ...state.settings };
    state = clone(DEFAULT_STATE);
    state.settings = keptSettings;
    save();
  }

  function getStationStats() {
    const D = window.PINYIN_DATA;
    const yunmuLit = D.YUNMU.filter((x) => isLit(x.id)).length;
    const shengmuLit = D.SHENGMU.filter((x) => isLit(x.id)).length;
    return {
      yunmu: { lit: yunmuLit, total: D.YUNMU.length, done: yunmuLit === D.YUNMU.length },
      shengmu: { lit: shengmuLit, total: D.SHENGMU.length, done: shengmuLit === D.SHENGMU.length },
      bubbles: { cleared: state.bubbleCleared, best: state.bubbleBest, done: state.bubbleCleared > 0 },
      tones: { cleared: state.toneCleared, best: state.toneBest, done: state.toneCleared > 0 },
      blend: { count: state.blendsDone.length, total: Object.keys(D.BLEND_TABLE).length, done: state.blendsDone.length >= 6 }
    };
  }

  return {
    getState,
    subscribe,
    addStars,
    lightLetter,
    isLit,
    recordBlend,
    recordBubbleWin,
    recordToneWin,
    updateSettings,
    resetProgress,
    getStationStats
  };
})();
