/* ==========================================================================
   拼音探险岛 - 公共可爱组件（小熊列车长、庆祝烟花、四声轨道 SVG）
   ========================================================================== */

window.PINYIN_UI = (function () {
  // 小熊列车长 SVG（戴列车长小帽子，圆润柔和）
  function conductorSVG(mood) {
    const isHappy = mood === 'happy' || mood === 'cheer';
    const mouth = isHappy
      ? '<path d="M40 58 Q48 67 56 58" fill="none" stroke="#3E2723" stroke-width="3.2" stroke-linecap="round"/>'
      : '<path d="M42 59 Q48 64 54 59" fill="none" stroke="#3E2723" stroke-width="3" stroke-linecap="round"/>';
    const eyes = mood === 'cheer'
      ? '<path d="M32 46 Q36 41 40 46" fill="none" stroke="#2C3650" stroke-width="3.2" stroke-linecap="round"/><path d="M56 46 Q60 41 64 46" fill="none" stroke="#2C3650" stroke-width="3.2" stroke-linecap="round"/>'
      : '<circle cx="36" cy="46" r="4.2" fill="#2C3650"/><circle cx="37.5" cy="44.5" r="1.4" fill="#FFFFFF"/><circle cx="60" cy="46" r="4.2" fill="#2C3650"/><circle cx="61.5" cy="44.5" r="1.4" fill="#FFFFFF"/>';

    return `
      <svg viewBox="0 0 96 96" width="100%" height="100%" aria-hidden="true">
        <circle cx="48" cy="52" r="40" fill="#FFF7DF" stroke="#FFD166" stroke-width="4"/>
        <!-- Ears -->
        <circle cx="24" cy="30" r="11" fill="#C77E46"/>
        <circle cx="24" cy="30" r="5.5" fill="#F7CFA7"/>
        <circle cx="72" cy="30" r="11" fill="#C77E46"/>
        <circle cx="72" cy="30" r="5.5" fill="#F7CFA7"/>
        <!-- Face -->
        <circle cx="48" cy="52" r="28" fill="#D48B52"/>
        <!-- Conductor Hat -->
        <path d="M26 30 Q48 14 70 30 Z" fill="#3B82F6"/>
        <rect x="24" y="27" width="48" height="7" rx="3.5" fill="#2563EB"/>
        <circle cx="48" cy="24" r="5" fill="#FFD166"/>
        <!-- Snout -->
        <ellipse cx="48" cy="57" rx="14" ry="11" fill="#FBE5C8"/>
        <ellipse cx="48" cy="52" rx="5.5" ry="4" fill="#4A2F21"/>
        <!-- Cheeks -->
        <ellipse cx="28" cy="55" rx="5.5" ry="3.6" fill="#FF9AA2" opacity="0.72"/>
        <ellipse cx="68" cy="55" rx="5.5" ry="3.6" fill="#FF9AA2" opacity="0.72"/>
        ${eyes}
        ${mouth}
      </svg>
    `;
  }

  // 渲染小熊列车长语音引导条（支持离线 MP3 clipKey，完全摆脱系统机械音）
  function renderConductorBar(text, speakText, mood, clipKey) {
    const id = 'cond_' + Math.random().toString(36).slice(2, 7);
    const wrap = document.createElement('div');
    wrap.className = 'conductor-bar';
    wrap.innerHTML = `
      <div class="conductor-avatar" id="${id}_avatar" title="点我听小熊说话">
        ${conductorSVG(mood || 'happy')}
      </div>
      <div class="speech-bubble" id="${id}_bubble" role="button" tabindex="0">
        <span id="${id}_text">${escapeHTML(text)}</span>
        <span class="bubble-speaker">🔊</span>
      </div>
    `;

    const avatar = wrap.querySelector('#' + id + '_avatar');
    const bubble = wrap.querySelector('#' + id + '_bubble');
    const textEl = wrap.querySelector('#' + id + '_text');
    let currentSpeak = speakText || text;
    let currentClip = clipKey || null;

    function playNow() {
      const opts = {
        onStart: () => avatar.classList.add('talking'),
        onEnd: () => avatar.classList.remove('talking')
      };
      if (currentClip) {
        window.PINYIN_AUDIO.playClip(currentClip, currentSpeak, opts);
      } else {
        window.PINYIN_AUDIO.speak(currentSpeak, opts);
      }
    }

    function triggerSpeak() {
      window.PINYIN_AUDIO.playTap();
      playNow();
    }

    avatar.addEventListener('click', triggerSpeak);
    bubble.addEventListener('click', triggerSpeak);

    wrap.setSpeech = function (newText, newSpeak, autoSay, newClipKey) {
      textEl.textContent = newText;
      currentSpeak = newSpeak || newText;
      currentClip = newClipKey || null;
      if (autoSay) playNow();
    };

    wrap.setMood = function (newMood) {
      avatar.innerHTML = conductorSVG(newMood);
    };

    return wrap;
  }

  // 四声轨道 mini SVG（用于声调按钮）
  function toneMiniSVG(tone, color) {
    const paths = {
      1: 'M10 18 L68 18',
      2: 'M12 34 Q40 24 66 10',
      3: 'M10 20 Q36 42 68 14',
      4: 'M12 10 Q40 20 66 36'
    };
    return `
      <svg class="tone-track-mini-svg" viewBox="0 0 78 44" aria-hidden="true">
        <path d="${paths[tone]}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="${tone === 1 ? 68 : tone === 2 ? 66 : tone === 3 ? 68 : 66}" cy="${tone === 1 ? 18 : tone === 2 ? 10 : tone === 3 ? 14 : 36}" r="5" fill="${color}"/>
      </svg>
    `;
  }

  // 星星与彩带庆祝动效
  function spawnCelebration(anchorEl) {
    let layer = document.getElementById('confetti-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'confetti-layer';
      layer.className = 'confetti-layer';
      document.body.appendChild(layer);
    }

    let cx = window.innerWidth / 2;
    let cy = window.innerHeight * 0.42;
    if (anchorEl && anchorEl.getBoundingClientRect) {
      const r = anchorEl.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
    }

    const icons = ['⭐', '🌟', '✨', '🎉', '🎈', '🌈', '💖'];
    for (let i = 0; i < 16; i++) {
      const el = document.createElement('span');
      el.className = 'confetti-piece';
      el.textContent = icons[i % icons.length];
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
      const dist = 80 + Math.random() * 140;
      el.style.left = cx + 'px';
      el.style.top = cy + 'px';
      el.style.setProperty('--dx', Math.round(Math.cos(angle) * dist) + 'px');
      el.style.setProperty('--dy', Math.round(Math.sin(angle) * dist - 40) + 'px');
      el.style.setProperty('--rot', Math.round((Math.random() - 0.5) * 320) + 'deg');
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1000);
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return {
    conductorSVG,
    renderConductorBar,
    toneMiniSVG,
    spawnCelebration,
    escapeHTML
  };
})();
