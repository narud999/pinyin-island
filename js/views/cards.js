/* ==========================================================================
   拼音探险岛 - 拼音绘本卡片（单韵母彩虹岛 & 声母森林车站共用）
   大图互动 + 标准单层字形 + 语音发音 + 顺口溜儿歌 + 韵母四声小滑梯
   ========================================================================== */

window.PINYIN_VIEWS = window.PINYIN_VIEWS || {};

function renderCardIsland(container, app, mode) {
  const D = window.PINYIN_DATA;
  const A = window.PINYIN_AUDIO;
  const S = window.PINYIN_STORAGE;
  const UI = window.PINYIN_UI;

  const isYunmu = mode === 'yunmu';
  const allList = isYunmu ? D.YUNMU : D.SHENGMU;

  let activeGroupId = isYunmu ? null : D.SHENGMU_GROUPS[0].id;
  let currentId = allList[0].id;
  let activeToneIdx = null; // 仅单韵母预览四声时高亮

  const introMsg = isYunmu
    ? '欢迎来到单韵母彩虹岛！点一点大字母和儿歌，点亮所有小星星吧！'
    : '欢迎来到声母森林车站！先挑一节小火车车厢，听一听声母宝宝怎么唱歌！';
  const introClip = isYunmu ? 'prompt_yunmu_intro' : 'prompt_shengmu_intro';

  const conductor = UI.renderConductorBar(introMsg, introMsg, 'happy', introClip);
  container.appendChild(conductor);

  const bodyEl = document.createElement('div');
  container.appendChild(bodyEl);

  if (S.getState().settings.autoGuide) {
    A.playClip(introClip, introMsg);
  }

  function getVisibleList() {
    if (isYunmu) return D.YUNMU;
    return D.SHENGMU.filter((item) => item.group === activeGroupId);
  }

  function render() {
    const letter = D.LETTER_MAP[currentId] || allList[0];
    const lit = S.isLit(letter.id);
    const visibleList = getVisibleList();
    const globalIdx = allList.findIndex((x) => x.id === letter.id);
    const displayGlyph = (isYunmu && activeToneIdx !== null && letter.tones && letter.tones[activeToneIdx])
      ? letter.tones[activeToneIdx].mark
      : letter.text;

    bodyEl.innerHTML = `
      ${!isYunmu ? `
        <div class="group-tabs" role="tablist">
          ${D.SHENGMU_GROUPS.map((g) => {
            const doneCount = g.letters.filter((id) => S.isLit(id)).length;
            return `
              <button class="group-tab ${g.id === activeGroupId ? 'active' : ''}"
                      style="--tab-color:${g.color}" data-group="${g.id}">
                <span>${g.emoji}</span>
                <span>${g.name}</span>
                <span class="pinyin-font" style="opacity:0.85">${g.sub}</span>
                ${doneCount === g.letters.length ? '<span>⭐</span>' : ''}
              </button>
            `;
          }).join('')}
        </div>
      ` : ''}

      <div class="letter-picker-strip">
        ${visibleList.map((item) => `
          <button class="letter-chip pinyin-font ${item.id === letter.id ? 'active' : ''}"
                  style="--chip-color:${item.color};--chip-bg:${item.bg}"
                  data-letter="${item.id}">
            ${item.text}
            ${S.isLit(item.id) ? '<span class="lit-star">⭐</span>' : ''}
          </button>
        `).join('')}
      </div>

      <article class="storybook-card" style="--card-color:${letter.color};--card-bg:${letter.bg}">
        <div class="card-left-stage">
          <div class="pinyin-stage-box" id="pinyin-stage" role="button" tabindex="0" title="点我听发音">
            <div class="four-lines" aria-hidden="true">
              <span></span><span></span><span></span><span></span>
            </div>
            <div class="big-pinyin-glyph pinyin-font" id="big-glyph">${displayGlyph}</div>
            <span class="tap-sound-badge">🔊 点我读</span>
          </div>

          <div class="card-action-row">
            <button class="toy-btn coral" id="btn-speak">🔊 听发音</button>
            <button class="toy-btn orange" id="btn-slow">🐢 慢速读</button>
            <button class="toy-btn ${lit ? 'sun' : 'leaf'}" id="btn-light">
              ${lit ? '⭐ 已点亮啦' : '⭐ 点亮星星'}
            </button>
          </div>
        </div>

        <div class="card-right-story">
          <div class="picture-word-box" id="word-box" role="button" tabindex="0" title="点我听词语">
            <div class="word-big-emoji">${letter.emoji}</div>
            <div class="word-meta">
              <div class="word-pinyin pinyin-font">${letter.wordPinyin}</div>
              <div class="word-hanzi">${letter.word}</div>
            </div>
            <span style="margin-left:auto;font-size:26px;">🔊</span>
          </div>

          <div class="rhyme-card" id="rhyme-box" role="button" tabindex="0" title="点我听顺口溜儿歌">
            <div class="rhyme-header">
              <span>🎵 顺口溜儿歌</span>
              <span>点我唱一唱 🔊</span>
            </div>
            <div class="rhyme-text">${letter.rhyme}</div>
          </div>

          <div>
            <span class="tip-pill">👄 发音小秘密：${letter.tip}</span>
          </div>
        </div>

        ${isYunmu && letter.tones ? `
          <div class="mini-tone-strip">
            <div class="mini-tone-title">🎢 四声小滑梯（点一点，听听戴上不同小帽子的声音）</div>
            <div class="mini-tone-grid">
              ${letter.tones.map((t, idx) => {
                const info = D.TONE_INFO[idx];
                return `
                  <button class="mini-tone-btn ${activeToneIdx === idx ? 'active' : ''}"
                          style="--t-color:${info.color}" data-tone-idx="${idx}">
                    <span class="mini-tone-glyph pinyin-font">${t.mark}</span>
                    <span style="font-size:26px;">${t.emoji}</span>
                    <span class="mini-tone-word">${t.word}</span>
                    <span style="font-size:12px;color:#7B8AA6;font-weight:700;">${info.name}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </article>

      <div class="card-nav-footer">
        <button class="toy-btn white" id="btn-prev" ${globalIdx === 0 ? 'style="visibility:hidden"' : ''}>⬅️ 上一个</button>
        <div style="font-size:16px;font-weight:800;color:#2E5485;background:rgba(255,255,255,0.8);padding:8px 16px;border-radius:999px;">
          第 ${globalIdx + 1} / ${allList.length} 个
        </div>
        <button class="toy-btn" id="btn-next">${globalIdx === allList.length - 1 ? '🎉 回到第一个' : '下一个 ➡️'}</button>
      </div>
    `;

    // 绑定分组切换（声母车厢）
    bodyEl.querySelectorAll('.group-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        A.playTap();
        activeGroupId = btn.dataset.group;
        const grp = D.SHENGMU_GROUPS.find((g) => g.id === activeGroupId);
        if (grp && grp.letters.length) {
          currentId = grp.letters[0];
          activeToneIdx = null;
          render();
          A.speakLetter(D.LETTER_MAP[currentId]);
        }
      });
    });

    // 绑定字母选择条
    bodyEl.querySelectorAll('.letter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        A.playTap();
        currentId = btn.dataset.letter;
        activeToneIdx = null;
        render();
        const picked = D.LETTER_MAP[currentId];
        A.speakLetter(picked);
        conductor.setSpeech(`${picked.rhyme}`, null, false, 'rhyme_' + A.safeKey(picked.id));
      });
    });

    const stage = bodyEl.querySelector('#pinyin-stage');
    function bounceStage() {
      stage.classList.remove('popping');
      void stage.offsetWidth;
      stage.classList.add('popping');
    }

    function speakCurrent(slow) {
      bounceStage();
      A.playTap();
      if (isYunmu && activeToneIdx !== null && letter.tones && letter.tones[activeToneIdx]) {
        const t = letter.tones[activeToneIdx];
        A.playToneGlide(t.tone);
        setTimeout(() => {
          A.playClip(`yunmu_tone_${A.safeKey(letter.id)}_${t.tone}`, `${t.tts}，${t.word}`, { rate: slow ? 0.62 : undefined });
        }, 120);
      } else {
        A.speakLetter(letter, { rate: slow ? 0.62 : undefined });
      }
    }

    stage.addEventListener('click', () => speakCurrent(false));
    bodyEl.querySelector('#btn-speak').addEventListener('click', () => speakCurrent(false));
    bodyEl.querySelector('#btn-slow').addEventListener('click', () => speakCurrent(true));

    // 点亮小星星
    const btnLight = bodyEl.querySelector('#btn-light');
    btnLight.addEventListener('click', () => {
      const newlyLit = S.lightLetter(letter.id);
      A.playSuccess();
      UI.spawnCelebration(btnLight);
      conductor.setMood('cheer');
      if (newlyLit) {
        conductor.setSpeech(`哇！太棒啦！宝宝点亮了新星星！`, '哇！太棒啦！宝宝点亮了新星星！', true, 'prompt_star_new');
      } else {
        conductor.setSpeech(`真厉害！宝宝又复习了一遍！`, '真厉害！宝宝又复习了一遍！', true, 'prompt_star_again');
      }
      render();
    });

    // 词语朗读
    bodyEl.querySelector('#word-box').addEventListener('click', () => {
      A.playTap();
      A.speakWord(letter);
    });

    // 顺口溜儿歌朗读
    bodyEl.querySelector('#rhyme-box').addEventListener('click', () => {
      A.playTap();
      A.speakRhyme(letter);
    });

    // 四声小滑梯
    bodyEl.querySelectorAll('.mini-tone-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.toneIdx);
        activeToneIdx = idx;
        render();
        const t = letter.tones[idx];
        const info = D.TONE_INFO[idx];
        A.playToneGlide(t.tone);
        conductor.setSpeech(`${info.name}：${t.word}`, `${info.name}，${t.word}`, false, `yunmu_tone_${A.safeKey(letter.id)}_${t.tone}`);
        setTimeout(() => {
          A.playClip(`yunmu_tone_${A.safeKey(letter.id)}_${t.tone}`, `${t.tts}，${t.word}`);
        }, 280);
      });
    });

    // 上一个 / 下一个
    const prevBtn = bodyEl.querySelector('#btn-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (globalIdx > 0) {
          A.playTap();
          const prevItem = allList[globalIdx - 1];
          currentId = prevItem.id;
          if (!isYunmu) activeGroupId = prevItem.group;
          activeToneIdx = null;
          render();
          A.speakLetter(prevItem);
        }
      });
    }

    bodyEl.querySelector('#btn-next').addEventListener('click', () => {
      A.playTap();
      const nextItem = allList[(globalIdx + 1) % allList.length];
      currentId = nextItem.id;
      if (!isYunmu) activeGroupId = nextItem.group;
      activeToneIdx = null;
      render();
      A.speakLetter(nextItem);
    });
  }

  render();
}

window.PINYIN_VIEWS.yunmu = function (container, app) {
  renderCardIsland(container, app, 'yunmu');
};

window.PINYIN_VIEWS.shengmu = function (container, app) {
  renderCardIsland(container, app, 'shengmu');
};
