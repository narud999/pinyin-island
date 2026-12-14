/* ==========================================================================
   拼音探险岛 - 语音朗读与童趣合成音效引擎（iPad / iPhone Safari 终极兼容版）
   1. 开启 navigator.audioSession.type = 'playback'（iPad 静音模式下依然响亮！）
   2. 首次轻触同步解锁单一复用 <audio> 元素 + AudioContext
   3. 在 http/https 下通过 fetch -> Blob URL 喂给单一 <audio> 播放：
      - 绕开 iPad Safari <audio> + Service Worker Range 分片无声 Bug
      - 绕开 iPad 静音模式下 Web Audio 被静音的问题
      - 绕开 setTimeout / 连续朗读时新建 new Audio() 被拦截的问题
   ========================================================================== */

window.PINYIN_AUDIO = (function () {
  const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  const CACHE_FALLBACK = 'pinyin-island-v9';
  const isHttpOrigin = /^https?:$/.test(window.location.protocol);

  let audioCtx = null;
  let ctxUnlocked = false;
  let unlockAttempted = false;
  let sharedAudioEl = null;
  let activeSourceNode = null;
  let zhVoices = [];
  let speakSeqId = 0;
  let lastUserPlayAt = 0;
  let downloadingAll = false;

  const blobUrlCache = new Map();
  const pendingBlobFetches = new Map();

  // iPadOS / iOS 17+ 强制设为媒体播放模式（忽略控制中心铃铛静音）
  function enablePlaybackSession() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch (e) {}
  }
  enablePlaybackSession();

  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getSharedAudio() {
    if (!sharedAudioEl) {
      sharedAudioEl = document.createElement('audio');
      sharedAudioEl.preload = 'auto';
      sharedAudioEl.setAttribute('playsinline', '');
      sharedAudioEl.setAttribute('webkit-playsinline', '');
    }
    return sharedAudioEl;
  }

  // 在 iPad / iPhone Safari 上，首次轻触同时解锁单一 <audio> 和 AudioContext
  function unlockAudio() {
    enablePlaybackSession();

    const ctx = getCtx();
    if (ctx && !ctxUnlocked) {
      try {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
        ctxUnlocked = true;
      } catch (e) {}
    } else if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (!unlockAttempted) {
      unlockAttempted = true;
      const el = getSharedAudio();
      if (!el.src) {
        try {
          el.src = SILENT_WAV;
          const p = el.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (e) {}
      }
    }
  }

  ['touchstart', 'pointerdown', 'mousedown', 'click'].forEach((evt) => {
    window.addEventListener(evt, unlockAudio, { capture: true, passive: true });
  });

  function isSfxEnabled() {
    return window.PINYIN_STORAGE.getState().settings.sfx !== false;
  }

  function isToneGlideEnabled() {
    return window.PINYIN_STORAGE.getState().settings.toneGlide !== false;
  }

  function getPack() {
    return window.PINYIN_AUDIO_PACK || { voice: '', files: {} };
  }

  function getPackCount() {
    const files = getPack().files || {};
    return Object.keys(files).length;
  }

  function isAudioPackEnabled() {
    return window.PINYIN_STORAGE.getState().settings.useAudioPack !== false && getPackCount() > 0;
  }

  function getClipUrl(clipKey) {
    if (!clipKey || !isAudioPackEnabled()) return null;
    const files = getPack().files || {};
    return files[clipKey] ? ('./audio/' + files[clipKey]) : null;
  }

  // ---- 系统中文语音（仅作未覆盖句子的兜底） ----
  function refreshVoices() {
    if (!('speechSynthesis' in window)) return [];
    const all = window.speechSynthesis.getVoices() || [];
    zhVoices = all.filter((v) => /zh|cmn|chinese|普通话|中文/i.test(v.lang + ' ' + v.name));
    zhVoices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
    return zhVoices;
  }

  function scoreVoice(v) {
    let s = 0;
    const lang = (v.lang || '').toLowerCase();
    const name = (v.name || '').toLowerCase();
    if (lang === 'zh-cn' || lang === 'zh_cn') s += 100;
    else if (lang.startsWith('zh')) s += 40;
    if (/xiaoxiao|xiaoshuang|tingting|ting-ting|yunxi|yunjian|google 普通话|sinji|meijia/.test(name)) s += 50;
    if (/natural|online|premium|enhanced|siri/.test(name)) s += 30;
    if (v.localService) s += 10;
    return s;
  }

  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  function pickVoice() {
    if (!zhVoices.length) refreshVoices();
    const prefURI = window.PINYIN_STORAGE.getState().settings.voiceURI;
    if (prefURI) {
      const found = zhVoices.find((v) => v.voiceURI === prefURI);
      if (found) return found;
    }
    return zhVoices[0] || null;
  }

  function stopSpeak() {
    speakSeqId += 1;
    if (activeSourceNode) {
      try {
        activeSourceNode.onended = null;
        activeSourceNode.stop(0);
        activeSourceNode.disconnect();
      } catch (e) {}
      activeSourceNode = null;
    }
    if (sharedAudioEl) {
      try {
        sharedAudioEl.onended = null;
        sharedAudioEl.onerror = null;
        sharedAudioEl.onplay = null;
        sharedAudioEl.pause();
      } catch (e) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  // 把远程/缓存 MP3 转为本地内存 Blob URL，彻底避开 Safari Range 请求问题
  function getBlobUrl(url) {
    if (!isHttpOrigin) return Promise.resolve(url);
    if (blobUrlCache.has(url)) return Promise.resolve(blobUrlCache.get(url));
    if (pendingBlobFetches.has(url)) return pendingBlobFetches.get(url);

    const p = fetch(url)
      .then((resp) => {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.blob();
      })
      .then((blob) => {
        const mp3Blob = blob.type ? blob : new Blob([blob], { type: 'audio/mpeg' });
        const objUrl = URL.createObjectURL(mp3Blob);
        blobUrlCache.set(url, objUrl);
        pendingBlobFetches.delete(url);
        return objUrl;
      })
      .catch((err) => {
        pendingBlobFetches.delete(url);
        throw err;
      });

    pendingBlobFetches.set(url, p);
    return p;
  }

  function playSrcOnSharedAudio(srcUrl, playbackRate, mySeq, fallbackText, options) {
    if (mySeq !== speakSeqId) return;
    enablePlaybackSession();
    const el = getSharedAudio();
    el.onended = null;
    el.onerror = null;
    el.onplay = null;
    el.pause();
    if (el.src !== srcUrl) {
      el.src = srcUrl;
    } else {
      try { el.currentTime = 0; } catch (e) {}
    }
    try { el.playbackRate = playbackRate; } catch (e) {}
    el.volume = 1;

    let finished = false;
    function done() {
      if (finished) return;
      finished = true;
      if (mySeq === speakSeqId && options.onEnd) options.onEnd();
    }

    el.onplay = () => {
      unlockAttempted = true;
      if (mySeq === speakSeqId && options.onStart) options.onStart();
    };
    el.onended = done;
    el.onerror = () => {
      if (mySeq === speakSeqId) {
        speak(fallbackText, { ...options, cancel: false });
      }
    };

    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (mySeq === speakSeqId) {
          speak(fallbackText, { ...options, cancel: false });
        }
      });
    }
  }

  // 播放离线 MP3 片段
  function playClip(clipKey, fallbackText, opts) {
    const options = opts || {};
    const url = getClipUrl(clipKey);
    if (!url) {
      speak(fallbackText, options);
      return;
    }

    if (options.cancel !== false) {
      stopSpeak();
    }
    lastUserPlayAt = Date.now();
    const mySeq = speakSeqId;
    const settings = window.PINYIN_STORAGE.getState().settings;
    const desiredRate = options.rate || settings.rate || 0.85;
    const playbackRate = desiredRate <= 0.72 ? 0.84 : desiredRate >= 0.95 ? 1.08 : 1.0;

    // 命中内存 Blob 缓存时同步启动播放（满足最严格的 Safari 手势要求）
    if (!isHttpOrigin) {
      playSrcOnSharedAudio(url, playbackRate, mySeq, fallbackText, options);
      return;
    }
    if (blobUrlCache.has(url)) {
      playSrcOnSharedAudio(blobUrlCache.get(url), playbackRate, mySeq, fallbackText, options);
      return;
    }

    getBlobUrl(url)
      .then((blobUrl) => {
        playSrcOnSharedAudio(blobUrl, playbackRate, mySeq, fallbackText, options);
      })
      .catch(() => {
        // 如果 fetch 失败，回退直接设置原始 URL 再兜底 TTS
        playSrcOnSharedAudio(url, playbackRate, mySeq, fallbackText, options);
      });
  }

  function speak(text, opts) {
    if (!text) return;
    const options = opts || {};
    if (!('speechSynthesis' in window)) {
      if (options.onEnd) options.onEnd();
      return;
    }

    if (options.cancel !== false) {
      stopSpeak();
    }
    lastUserPlayAt = Date.now();
    const mySeq = speakSeqId;
    const settings = window.PINYIN_STORAGE.getState().settings;

    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = 'zh-CN';
    const voice = pickVoice();
    if (voice) utter.voice = voice;
    utter.rate = options.rate || settings.rate || 0.82;
    utter.pitch = options.pitch || 1.08;
    utter.volume = 1;

    utter.onstart = () => {
      if (mySeq === speakSeqId && options.onStart) options.onStart();
    };
    utter.onend = () => {
      if (mySeq === speakSeqId && options.onEnd) options.onEnd();
    };
    utter.onerror = () => {
      if (mySeq === speakSeqId && options.onEnd) options.onEnd();
    };

    try {
      window.speechSynthesis.speak(utter);
    } catch (e) {
      if (options.onEnd) options.onEnd();
    }
  }

  function speakSequence(items, onDone) {
    stopSpeak();
    const mySeq = speakSeqId;
    let idx = 0;

    // 预先并行把后续片段拉进 Blob 缓存，连续播放 0 停顿
    items.forEach((it) => {
      if (it && typeof it === 'object' && it.clip) {
        const u = getClipUrl(it.clip);
        if (u && isHttpOrigin) getBlobUrl(u).catch(() => {});
      }
    });

    function next() {
      if (mySeq !== speakSeqId) return;
      if (idx >= items.length) {
        if (onDone) onDone();
        return;
      }
      const item = items[idx++];
      const text = typeof item === 'string' ? item : item.text;
      const clip = typeof item === 'object' ? item.clip : null;
      const delay = typeof item === 'object' && item.delay ? item.delay : 100;
      const rate = typeof item === 'object' && item.rate ? item.rate : undefined;

      if (typeof item === 'object' && item.onBefore) item.onBefore();

      const afterPlay = () => {
        if (mySeq !== speakSeqId) return;
        setTimeout(next, delay);
      };

      if (clip) {
        playClip(clip, text, { cancel: false, rate, onEnd: afterPlay });
      } else {
        speak(text, { cancel: false, rate, onEnd: afterPlay });
      }
    }
    next();
  }

  function safeKey(id) {
    return String(id).replace(/ü/g, 'v').replace(/[^a-zA-Z0-9_]/g, '_');
  }

  function speakLetter(letterObj, opts) {
    if (!letterObj) return;
    playClip('letter_' + safeKey(letterObj.id), letterObj.ttsChar, opts);
  }

  function speakWord(letterObj, opts) {
    if (!letterObj) return;
    playClip('word_' + safeKey(letterObj.id), letterObj.wordTts || letterObj.word, opts);
  }

  function speakRhyme(letterObj, opts) {
    if (!letterObj || !letterObj.rhyme) return;
    const escaped = letterObj.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'g');
    const spoken = letterObj.rhyme.replace(regex, letterObj.ttsChar);
    playClip('rhyme_' + safeKey(letterObj.id), spoken, opts);
  }

  // ---- Web Audio 合成童趣音效 ----
  function playNote(freq, startOffset, duration, type, volume, endFreq) {
    if (!isSfxEnabled()) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + (startOffset || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playTap() {
    playNote(523.25, 0, 0.09, 'triangle', 0.14, 659.25);
  }

  function playPop() {
    playNote(380, 0, 0.11, 'sine', 0.2, 920);
    playNote(740, 0.04, 0.08, 'triangle', 0.12, 1180);
  }

  function playTrainWhistle() {
    if (!isSfxEnabled()) return;
    playNote(587.33, 0, 0.22, 'triangle', 0.12);
    playNote(739.99, 0, 0.22, 'sine', 0.09);
    playNote(587.33, 0.28, 0.34, 'triangle', 0.13);
    playNote(739.99, 0.28, 0.34, 'sine', 0.1);
  }

  function playSuccess() {
    playNote(523.25, 0, 0.16, 'triangle', 0.18);
    playNote(659.25, 0.1, 0.16, 'triangle', 0.18);
    playNote(783.99, 0.2, 0.28, 'triangle', 0.2);
    playNote(1046.5, 0.32, 0.35, 'sine', 0.16);
  }

  function playMagic() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51];
    notes.forEach((f, i) => {
      playNote(f, i * 0.055, 0.2, 'sine', 0.13);
    });
  }

  function playFanfare() {
    const melody = [
      [523.25, 0, 0.14],
      [659.25, 0.12, 0.14],
      [783.99, 0.24, 0.14],
      [1046.5, 0.38, 0.42],
      [783.99, 0.56, 0.14],
      [1046.5, 0.7, 0.5]
    ];
    melody.forEach(([f, t, d]) => playNote(f, t, d, 'triangle', 0.18));
  }

  function playGentleRetry() {
    playNote(360, 0, 0.18, 'sine', 0.13, 300);
  }

  function playToneGlide(tone) {
    if (!isSfxEnabled() || !isToneGlideEnabled()) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';

    const dur = 0.55;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
    gain.gain.setValueAtTime(0.13, now + dur - 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    if (tone === 1) {
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.linearRampToValueAtTime(520, now + dur);
    } else if (tone === 2) {
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + dur);
    } else if (tone === 3) {
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + dur * 0.48);
      osc.frequency.exponentialRampToValueAtTime(440, now + dur);
    } else if (tone === 4) {
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(230, now + dur);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  // ---- 离线语音包全量缓存与温和后台预缓存 ----
  function getAllPackUrls() {
    const files = getPack().files || {};
    return Object.values(files).map((f) => './audio/' + f);
  }

  async function openActiveCache() {
    if (!('caches' in window)) return null;
    try {
      const keys = await caches.keys();
      const target = keys.find((k) => k.startsWith('pinyin-island-')) || CACHE_FALLBACK;
      return await caches.open(target);
    } catch (e) {
      return null;
    }
  }

  async function getCacheProgress() {
    const urls = getAllPackUrls();
    const total = urls.length;
    if (!isHttpOrigin || !total || !('caches' in window)) {
      return { cached: isHttpOrigin ? 0 : total, total, supported: isHttpOrigin && ('caches' in window) };
    }
    const cache = await openActiveCache();
    if (!cache) return { cached: 0, total, supported: false };
    let cached = 0;
    const reqKeys = await cache.keys();
    const cachedSet = new Set(reqKeys.map((r) => {
      try { return new URL(r.url).pathname; } catch (e) { return r.url; }
    }));
    urls.forEach((u) => {
      try {
        const p = new URL(u, window.location.href).pathname;
        if (cachedSet.has(p)) cached += 1;
      } catch (e) {}
    });
    return { cached, total, supported: true };
  }

  async function downloadAllOffline(onProgress) {
    if (downloadingAll) return { busy: true };
    const urls = getAllPackUrls();
    const total = urls.length;
    if (!isHttpOrigin || !('caches' in window)) {
      if (onProgress) onProgress({ cached: total, total, failed: 0, done: true });
      return { cached: total, total, failed: 0, done: true };
    }

    downloadingAll = true;
    const cache = await openActiveCache();
    if (!cache) {
      downloadingAll = false;
      return { cached: 0, total, failed: total, done: true };
    }

    const reqKeys = await cache.keys();
    const cachedSet = new Set(reqKeys.map((r) => {
      try { return new URL(r.url).pathname; } catch (e) { return r.url; }
    }));

    const missing = [];
    let cached = 0;
    urls.forEach((u) => {
      const p = new URL(u, window.location.href).pathname;
      if (cachedSet.has(p)) cached += 1;
      else missing.push(u);
    });

    let failed = 0;
    if (onProgress) onProgress({ cached, total, failed, done: missing.length === 0 });

    const batchSize = 3;
    for (let i = 0; i < missing.length; i += batchSize) {
      // 如果宝宝刚好点了发声，稍微让路 500ms
      if (Date.now() - lastUserPlayAt < 1000) {
        await new Promise((r) => setTimeout(r, 500));
      }
      const slice = missing.slice(i, i + batchSize);
      await Promise.all(
        slice.map(async (url) => {
          try {
            const resp = await fetch(url);
            if (resp && resp.ok) {
              await cache.put(url, resp.clone());
              cached += 1;
            } else {
              failed += 1;
            }
          } catch (e) {
            failed += 1;
          }
        })
      );
      if (onProgress) onProgress({ cached, total, failed, done: false });
      await new Promise((r) => setTimeout(r, 70));
    }

    downloadingAll = false;
    const result = { cached, total, failed, done: true };
    if (onProgress) onProgress(result);
    return result;
  }

  // 页面打开 8 秒后，极其温和地逐条后台预缓存 29 个核心字母（每次 1 个，宝宝点屏立刻让路）
  function startGentlePrefetch() {
    if (!isHttpOrigin || !('caches' in window)) return;
    setTimeout(async () => {
      const files = getPack().files || {};
      const coreKeys = Object.keys(files).filter((k) => k.startsWith('letter_') || k.startsWith('prompt_'));
      if (!coreKeys.length) return;
      const cache = await openActiveCache();
      if (!cache) return;
      for (let i = 0; i < coreKeys.length; i++) {
        if (downloadingAll) return;
        while (Date.now() - lastUserPlayAt < 2000) {
          await new Promise((r) => setTimeout(r, 600));
        }
        const url = './audio/' + files[coreKeys[i]];
        try {
          const hit = await cache.match(url);
          if (!hit) {
            const resp = await fetch(url);
            if (resp && resp.ok) await cache.put(url, resp);
            await new Promise((r) => setTimeout(r, 450));
          }
        } catch (e) {
          await new Promise((r) => setTimeout(r, 1200));
        }
      }
    }, 8000);
  }
  startGentlePrefetch();

  return {
    refreshVoices,
    getVoices: () => (zhVoices.length ? zhVoices : refreshVoices()),
    getPack,
    getPackCount,
    isAudioPackEnabled,
    isDownloadingAll: () => downloadingAll,
    getCacheProgress,
    downloadAllOffline,
    safeKey,
    unlockAudio,
    playClip,
    speak,
    stopSpeak,
    speakSequence,
    speakLetter,
    speakWord,
    speakRhyme,
    playTap,
    playPop,
    playTrainWhistle,
    playSuccess,
    playMagic,
    playFanfare,
    playGentleRetry,
    playToneGlide
  };
})();
