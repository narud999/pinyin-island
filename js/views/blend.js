/* ==========================================================================
   拼音探险岛 - 碰碰魔法车站（声母 + 单韵母趣味两拼启蒙）
   选声母 + 选韵母 -> 小车厢哐当碰一碰 -> 变出宝宝日常动物/水果/家人绘本词！
   自动规避无效组合 + 「小ü见 j q x y 去两点」魔法彩蛋 + 神奇盲盒
   ========================================================================== */

window.PINYIN_VIEWS = window.PINYIN_VIEWS || {};

window.PINYIN_VIEWS.blend = function (container, app) {
  const D = window.PINYIN_DATA;
  const A = window.PINYIN_AUDIO;
  const S = window.PINYIN_STORAGE;
  const UI = window.PINYIN_UI;

  let selectedInitial = 'm';
  let selectedFinal = 'a';
  let selectedTone = 3; // 默认展示 m + a -> mǎ 小白马，超讨喜！
  let lastSurpriseIdx = -1;

  const introMsg = '欢迎来到碰碰魔法车站！挑一个声母和一个单韵母，点「碰一碰」变出魔法词吧！';
  const conductor = UI.renderConductorBar(introMsg, introMsg, 'happy', 'prompt_blend_intro');
  container.appendChild(conductor);

  const stageWrap = document.createElement('div');
  container.appendChild(stageWrap);

  if (S.getState().settings.autoGuide) {
    A.playClip('prompt_blend_intro', introMsg);
  }

  function triggerBumpAnimationAndSpeak(res) {
    const carL = stageWrap.querySelector('#car-initial');
    const carR = stageWrap.querySelector('#car-final');
    const resBox = stageWrap.querySelector('#magic-res-box');

    if (carL) {
      carL.classList.remove('bump-left');
      void carL.offsetWidth;
      carL.classList.add('bump-left');
    }
    if (carR) {
      carR.classList.remove('bump-right');
      void carR.offsetWidth;
      carR.classList.add('bump-right');
    }
    if (resBox) {
      resBox.classList.remove('popping');
      void resBox.offsetWidth;
      resBox.classList.add('popping');
    }

    A.playMagic();
    UI.spawnCelebration(resBox || stageWrap);

    const isNew = S.recordBlend(res.key);
    const initObj = D.LETTER_MAP[res.initial];
    const finalObj = D.LETTER_MAP[res.final];
    const finalToneObj = finalObj && finalObj.tones ? finalObj.tones[res.tone - 1] : null;
    const vowelSpoken = finalToneObj ? finalToneObj.tts : (finalObj ? finalObj.ttsChar : '');

    conductor.setMood('cheer');
    if (res.dropDots) {
      conductor.setSpeech(
        `魔法成功！小 ü 见到 ${res.initial} 摘掉墨镜笑嘻嘻，变成 ${res.word}！`,
        null,
        false
      );
    } else if (isNew) {
      conductor.setSpeech(`哇！碰出新魔法词：${res.word}！送你一颗小星星 ⭐！`, null, false);
    } else {
      conductor.setSpeech(`叮咚！变出了 ${res.word}！`, null, false);
    }

    const blendClip = `blend_${A.safeKey(res.initial)}_${A.safeKey(res.final)}_${res.tone}`;
    A.speakSequence([
      { clip: `letter_${A.safeKey(res.initial)}`, text: initObj.ttsChar, delay: 160, rate: 0.78 },
      { clip: `letter_${A.safeKey(res.final)}`, text: vowelSpoken, delay: 180, rate: 0.78 },
      { clip: blendClip, text: `${res.char}，${res.word}！`, delay: 100 }
    ]);
  }

  function render(shouldAnimate) {
    const validFinals = D.getValidFinalsFor(selectedInitial);
    if (!validFinals.includes(selectedFinal)) {
      selectedFinal = validFinals[0];
    }

    const res = D.getBlendResult(selectedInitial, selectedFinal, selectedTone);
    selectedTone = res.tone;

    const entry = D.BLEND_TABLE[res.key];
    const discoveredCount = S.getState().blendsDone.length;

    stageWrap.innerHTML = `
      <section class="blend-stage-card">
        <div class="blend-arena">
          <div class="train-bump-row">
            <div class="carriage-slot initial-car pinyin-font" id="car-initial">
              <span>${selectedInitial}</span>
              <span class="carriage-label">声母车厢</span>
            </div>
            <span class="bump-plus">+</span>
            <div class="carriage-slot final-car pinyin-font" id="car-final">
              <span>${selectedFinal}</span>
              <span class="carriage-label">单韵母车厢</span>
            </div>
            <span class="bump-plus">→</span>
            <div class="magic-result-box" id="magic-res-box" role="button" tabindex="0" title="点我再读一遍">
              <span class="magic-result-emoji">${res.emoji}</span>
              <div>
                <div class="magic-result-pinyin pinyin-font">${res.pinyin}</div>
                <div class="magic-result-word">${res.word}</div>
              </div>
              <span style="font-size:24px;">🔊</span>
            </div>
          </div>

          ${res.dropDots ? `
            <div class="magic-rule-banner">
              🕶️ 拼音小魔法：小 ü 真有礼貌，见到 ${selectedInitial} 摘下墨镜笑嘻嘻（去掉两点）！
            </div>
          ` : ''}

          <div class="blend-tone-pills">
            ${res.availableTones.map((t) => {
              const tuple = entry.tones[t];
              const dispV = res.dropDots ? 'u' : selectedFinal;
              const marked = selectedInitial + D.applyTone(dispV, t);
              return `
                <button class="blend-tone-btn ${t === selectedTone ? 'active' : ''}" data-tone="${t}">
                  <span class="pinyin-font">${marked}</span>
                  <span style="font-size:20px;">${tuple[2]}</span>
                  <span style="font-size:14px;font-weight:800;">${tuple[1]}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
            <button class="toy-btn berry" id="btn-bump">✨ 碰一碰变魔法！</button>
            <button class="toy-btn sun" id="btn-surprise">🎲 神奇盲盒</button>
            <span style="display:inline-flex;align-items:center;padding:8px 14px;border-radius:999px;background:#FFFFFF;font-size:14px;font-weight:800;color:#6E49C9;">
              ✨ 已发现 ${discoveredCount} 个魔法词
            </span>
          </div>
        </div>

        <div class="blend-pickers">
          <div class="picker-box">
            <div class="picker-title">🔴 第 1 步：选声母车厢</div>
            <div class="picker-grid">
              ${D.SHENGMU.map((s) => `
                <button class="pick-tile pinyin-font ${s.id === selectedInitial ? 'selected-initial' : ''}" data-initial="${s.id}">
                  ${s.text}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="picker-box">
            <div class="picker-title">🔵 第 2 步：选单韵母车厢</div>
            <div class="picker-grid">
              ${D.YUNMU.map((y) => {
                const ok = validFinals.includes(y.id);
                return `
                  <button class="pick-tile pinyin-font ${y.id === selectedFinal ? 'selected-final' : ''} ${ok ? '' : 'dimmed'}"
                          data-final="${y.id}" data-valid="${ok ? '1' : '0'}"
                          style="min-width:66px;height:62px;font-size:32px;">
                    ${y.text}
                  </button>
                `;
              }).join('')}
            </div>
            <p style="margin:10px 2px 0;font-size:13px;color:#7B8AA6;font-weight:700;">
              亮亮的车厢可以和 <span class="pinyin-font">${selectedInitial}</span> 手拉手变魔法哦！
            </p>
          </div>
        </div>
      </section>
    `;

    // 选声母
    stageWrap.querySelectorAll('[data-initial]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedInitial = btn.dataset.initial;
        const valids = D.getValidFinalsFor(selectedInitial);
        if (!valids.includes(selectedFinal)) {
          selectedFinal = valids[0];
        }
        selectedTone = null;
        A.playTap();
        render(true);
      });
    });

    // 选单韵母
    stageWrap.querySelectorAll('[data-final]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.final;
        const isOk = btn.dataset.valid === '1';
        if (!isOk) {
          A.playGentleRetry();
          // 自动帮忙切换一个能和该韵母拉手的声母，不让 3 岁宝宝受挫！
          const friendlyInitials = D.getValidInitialsFor(fid);
          if (friendlyInitials.length) {
            conductor.setSpeech(
              `小提示：${selectedInitial} 和 ${fid} 不能直接拼，帮你换好朋友来和 ${fid} 拉手吧！`,
              `${D.LETTER_MAP[selectedInitial].ttsChar}和${D.LETTER_MAP[fid].ttsChar}不能直接拼，我们换个好朋友来碰一碰吧！`,
              true,
              'prompt_blend_switch'
            );
            selectedInitial = friendlyInitials[0];
            selectedFinal = fid;
            selectedTone = null;
            setTimeout(() => render(true), 600);
          }
          return;
        }
        selectedFinal = fid;
        selectedTone = null;
        A.playTap();
        render(true);
      });
    });

    // 切换声调按钮
    stageWrap.querySelectorAll('[data-tone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTone = Number(btn.dataset.tone);
        render(true);
      });
    });

    // 碰一碰大按钮 & 结果卡
    const runBump = () => triggerBumpAnimationAndSpeak(res);
    stageWrap.querySelector('#btn-bump').addEventListener('click', runBump);
    stageWrap.querySelector('#magic-res-box').addEventListener('click', runBump);

    // 神奇盲盒
    stageWrap.querySelector('#btn-surprise').addEventListener('click', () => {
      let idx = Math.floor(Math.random() * D.SURPRISE_BLENDS.length);
      if (idx === lastSurpriseIdx) idx = (idx + 1) % D.SURPRISE_BLENDS.length;
      lastSurpriseIdx = idx;
      const [ini, fin, t] = D.SURPRISE_BLENDS[idx];
      selectedInitial = ini;
      selectedFinal = fin;
      selectedTone = t;
      render(true);
    });

    if (shouldAnimate) {
      triggerBumpAnimationAndSpeak(res);
    }
  }

  render(false);
};
