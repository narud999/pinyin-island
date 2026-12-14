/* ==========================================================================
   拼音探险岛 - 语音朗读与童趣合成音效引擎（全面兼容 iPad / iPhone Safari）
   1. 首次触摸自动解锁 AudioContext，彻底解决 iOS/iPadOS 自动播放静音限制
   2. 在 http/https 下通过 fetch + Web Audio decodeAudioData 播放离线 MP3
      （彻底绕开 iPad Safari <audio> + Service Worker Range 请求无声的坑！）
   3. 在 file:// 双击打开时自动降级为复用单个 <audio> 实例，无 CORS 报错
   4. 未覆盖文本兜底 Web Speech API 中文语音 + Web Audio 合成童趣音效
   ========================================================================== */

window.PINYIN_AUDIO = (function () {
  let audioCtx = null;
  let audioUnlocked = false;
  let zhVoices = [];
  let speakSeqId = 0;

  let activeSourceNode = null;
  let activeAudioEl = null;
  let sharedAudioEl = null;

  const decodedBuffers = new Map();
  const pendingDecodes = new Map();
  const isHttpOrigin = /^https?:$/.test(window.location.protocol);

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
      sharedAudioEl = new Audio();
      sharedAudioEl.preload = 'auto';
      sharedAudioEl.setAttribute('playsinline', '');
      sharedAudioEl.setAttribute('webkit-playsinline', '');
    }
    return sharedAudioEl;
  }

  // 在 iPad / iPhone Safari 上，必须在首次用户触摸时同步解锁 AudioContext
  function unlockAudio() {
    const ctx = getCtx();
    if (ctx && !audioUnlocked) {
      try {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
        audioUnlocked = true;
      } catch (e) {}
    } else if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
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

  // ---- 语音列表加载与优选 ----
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
    if (activeAudioEl) {
      try {
        activeAudioEl.onended = null;
        activeAudioEl.onerror = null;
        activeAudioEl.pause();
      } catch (e) {}
      activeAudioEl = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  // 兼容老版 iPadOS Safari 的 decodeAudioData 回调/Promise 双写法
  function decodeAudioCompat(ctx, arrayBuf) {
    return new Promise((resolve, reject) => {
      try {
        const res = ctx.decodeAudioData(
          arrayBuf.slice(0),
          (decoded) => resolve(decoded),
          (err) => reject(err || new Error('decode failed'))
        );
        if (res && typeof res.then === 'function') {
          res.then(resolve).catch(reject);
        }
      } catch (e) {
        reject(e);
      }
    });
  }

  function loadDecodedBuffer(url) {
    if (decodedBuffers.has(url)) {
      return Promise.resolve(decodedBuffers.get(url));
    }
    if (pendingDecodes.has(url)) {
      return pendingDecodes.get(url);
    }
    const ctx = getCtx();
    if (!ctx) return Promise.reject(new Error('No AudioContext'));

    const p = fetch(url)
      .then((resp) => {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.arrayBuffer();
      })
      .then((buf) => decodeAudioCompat(ctx, buf))
      .then((audioBuf) => {
        decodedBuffers.set(url, audioBuf);
        pendingDecodes.delete(url);
        return audioBuf;
      })
      .catch((err) => {
        pendingDecodes.delete(url);
        throw err;
      });

    pendingDecodes.set(url, p);
    return p;
  }

  function playViaHtmlAudio(url, playbackRate, mySeq, fallbackText, options) {
    const audio = getSharedAudio();
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.src = url;
    audio.playbackRate = playbackRate;
    activeAudioEl = audio;

    let finished = false;
    function done() {
      if (finished) return;
      finished = true;
      if (activeAudioEl === audio) activeAudioEl = null;
      if (mySeq === speakSeqId && options.onEnd) options.onEnd();
    }

    audio.onplay = () => {
      if (mySeq === speakSeqId && options.onStart) options.onStart();
    };
    audio.onended = done;
    audio.onerror = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      if (mySeq === speakSeqId) {
        speak(fallbackText, { ...options, cancel: false });
      }
    };

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (activeAudioEl === audio) activeAudioEl = null;
        if (mySeq === speakSeqId) {
          speak(fallbackText, { ...options, cancel: false });
        }
      });
    }
  }

  // 播放离线 MP3 片段（http/https 走 Web Audio 解码播放，100% 解决 iPad Safari 无声）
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
    const mySeq = speakSeqId;
    const settings = window.PINYIN_STORAGE.getState().settings;
    const desiredRate = options.rate || settings.rate || 0.85;
    const playbackRate = desiredRate <= 0.72 ? 0.84 : desiredRate >= 0.95 ? 1.08 : 1.0;

    // 在 http/https 下优先用 Web Audio API 播放，彻底规避 iOS Safari Range 与 autoplay 拦截
    const ctx = isHttpOrigin ? getCtx() : null;
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      loadDecodedBuffer(url)
        .then((audioBuf) => {
          if (mySeq !== speakSeqId) return;
          const runPlay = () => {
            if (mySeq !== speakSeqId) return;
            const src = ctx.createBufferSource();
            src.buffer = audioBuf;
            src.playbackRate.value = playbackRate;
            src.connect(ctx.destination);
            activeSourceNode = src;

            if (options.onStart) options.onStart();
            src.onended = () => {
              if (activeSourceNode === src) activeSourceNode = null;
              if (mySeq === speakSeqId && options.onEnd) options.onEnd();
            };
            src.start(0);
          };

          if (ctx.state === 'suspended') {
            ctx.resume().then(runPlay).catch(() => {
              playViaHtmlAudio(url, playbackRate, mySeq, fallbackText, options);
            });
          } else {
            runPlay();
          }
        })
        .catch(() => {
          if (mySeq === speakSeqId) {
            playViaHtmlAudio(url, playbackRate, mySeq, fallbackText, options);
          }
        });
      return;
    }

    // file:// 本地双击打开直接用复用的 <audio> 元素播放
    playViaHtmlAudio(url, playbackRate, mySeq, fallbackText, options);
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

    function next() {
      if (mySeq !== speakSeqId) return;
      if (idx >= items.length) {
        if (onDone) onDone();
        return;
      }
      const item = items[idx++];
      const text = typeof item === 'string' ? item : item.text;
      const clip = typeof item === 'object' ? item.clip : null;
      const delay = typeof item === 'object' && item.delay ? item.delay : 120;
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

  return {
    refreshVoices,
    getVoices: () => (zhVoices.length ? zhVoices : refreshVoices()),
    getPack,
    getPackCount,
    isAudioPackEnabled,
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
