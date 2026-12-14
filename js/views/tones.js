/* ==========================================================================
   拼音探险岛 - 声调过山车山谷（四声小车爬坡）
   两种模式：1. 自由坐过山车探索  2. 听音选轨道闯关
   真实沿着 SVG 四声曲线开动的小火车 + 五度调值乐器滑音！
   ========================================================================== */

window.PINYIN_VIEWS = window.PINYIN_VIEWS || {};

window.PINYIN_VIEWS.tones = function (container, app) {
  const D = window.PINYIN_DATA;
  const A = window.PINYIN_AUDIO;
  const S = window.PINYIN_STORAGE;
  const UI = window.PINYIN_UI;

  const QUIZ_ROUNDS = 6;

  // 四条真实过山车轨道 SVG 路径（viewBox: 0 0 560 190）
  const TRACK_PATHS = {
    1: 'M 46 58 L 514 58',
    2: 'M 46 146 Q 270 112 514 44',
    3: 'M 46 86 Q 252 178 514 66',
    4: 'M 46 44 Q 280 86 514 150'
  };

  let mode = 'explore'; // 'explore' | 'quiz'
  let familyIdx = 0;
  let activeTone = 1;
  let quizRound = 0;
  let quizScore = 0;
  let quizTarget = null;
  let quizRevealed = false;
  let quizDone = false;
  let animFrame = null;

  const conductor = UI.renderConductorBar(
    '欢迎来到声调过山车山谷！点一点下面四条路，看小火车怎么爬坡吧！',
    '欢迎来到声调过山车山谷！点一点下面四条路，看小火车怎么爬坡吧！',
    'happy',
    'prompt_tone_intro'
  );
  container.appendChild(conductor);

  const stageWrap = document.createElement('div');
  container.appendChild(stageWrap);

  if (S.getState().settings.autoGuide) {
    A.playClip('prompt_tone_intro', '欢迎来到声调过山车山谷！点一点四条轨道，坐小火车玩四声吧！');
  }

  function stopAnim() {
    if (animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }
  }

  // 让卡通小车顺着当前 SVG 路径丝滑开过去！
  function animateCarAlongTrack(tone) {
    stopAnim();
    const pathEl = stageWrap.querySelector('#active-track-path');
    const carGroup = stageWrap.querySelector('#coaster-car');
    if (!pathEl || !carGroup) return;

    const totalLen = pathEl.getTotalLength();
    const duration = 820;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      // easeInOutQuad
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const dist = totalLen * ease;
      const pt = pathEl.getPointAtLength(dist);
      const ptAhead = pathEl.getPointAtLength(Math.min(totalLen, dist + 6));
      const angle = Math.atan2(ptAhead.y - pt.y, ptAhead.x - pt.x) * (180 / Math.PI);

      carGroup.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
      if (t < 1) {
        animFrame = requestAnimationFrame(step);
      }
    }
    animFrame = requestAnimationFrame(step);
  }

  function placeCarAtStart() {
    const pathEl = stageWrap.querySelector('#active-track-path');
    const carGroup = stageWrap.querySelector('#coaster-car');
    if (!pathEl || !carGroup) return;
    const pt = pathEl.getPointAtLength(0);
    carGroup.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
  }

  function startQuiz() {
    mode = 'quiz';
    quizRound = 0;
    quizScore = 0;
    quizDone = false;
    nextQuizRound();
  }

  function nextQuizRound() {
    const fam = D.TONE_FAMILIES[Math.floor(Math.random() * D.TONE_FAMILIES.length)];
    const toneObj = fam.tones[Math.floor(Math.random() * fam.tones.length)];
    quizTarget = { family: fam, toneObj };
    quizRevealed = false;
    activeTone = 1;
    render();

    conductor.setMood('happy');
    conductor.setSpeech(
      '听一听，小火车应该开上哪一条轨道呢？',
      `听一听，小火车走哪条路？${toneObj.tts}`,
      false,
      `coaster_${fam.id}_${toneObj.tone}`
    );
    A.speakSequence([
      { clip: 'prompt_tone_quiz_ask', text: '听一听，小火车走哪条路？', delay: 80 },
      { clip: `coaster_${fam.id}_${toneObj.tone}`, text: toneObj.tts, delay: 40 }
    ]);
  }

  function renderCoasterSVG(toneToShow, color, showTrack) {
    const d = TRACK_PATHS[toneToShow] || TRACK_PATHS[1];
    return `
      <svg class="coaster-svg-wrap" viewBox="0 0 560 190" aria-label="声调过山车轨道">
        <!-- 背景小山丘与云朵 -->
        <circle cx="88" cy="34" r="16" fill="#FFFFFF" opacity="0.8"/>
        <circle cx="106" cy="30" r="20" fill="#FFFFFF" opacity="0.8"/>
        <circle cx="468" cy="36" r="18" fill="#FFFFFF" opacity="0.8"/>
        <!-- 支架 -->
        <g stroke="#B88B58" stroke-width="5" opacity="${showTrack ? 0.5 : 0.15}">
          <line x1="110" y1="186" x2="110" y2="95"/>
          <line x1="280" y1="186" x2="280" y2="105"/>
          <line x1="450" y1="186" x2="450" y2="95"/>
        </g>
        <!-- 轨道底影 -->
        <path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round" opacity="${showTrack ? 0.92 : 0.35}"/>
        <!-- 彩色轨道主线 -->
        <path id="active-track-path" d="${d}" fill="none" stroke="${showTrack ? color : '#A9C7E3'}"
              stroke-width="11" stroke-linecap="round" stroke-dasharray="${showTrack ? 'none' : '12 10'}"/>
        <!-- 终点小红旗 -->
        <g transform="translate(514, ${toneToShow === 1 ? 58 : toneToShow === 2 ? 44 : toneToShow === 3 ? 66 : 150})" opacity="${showTrack ? 1 : 0.25}">
          <line x1="0" y1="0" x2="0" y2="-30" stroke="#7A5230" stroke-width="4" stroke-linecap="round"/>
          <path d="M 0 -30 L 22 -22 L 0 -13 Z" fill="#FF595E"/>
        </g>
        <!-- 会移动的可爱小火车车头 -->
        <g id="coaster-car" transform="translate(46, 58)">
          <rect x="-26" y="-34" width="52" height="28" rx="10" fill="#FF6B6B" stroke="#FFFFFF" stroke-width="3"/>
          <rect x="-18" y="-44" width="12" height="12" rx="4" fill="#FFD166"/>
          <circle cx="8" cy="-21" r="7" fill="#FFF9E6"/>
          <circle cx="-14" cy="-5" r="7" fill="#3A405A"/>
          <circle cx="14" cy="-5" r="7" fill="#3A405A"/>
        </g>
      </svg>
    `;
  }

  function render() {
    stopAnim();

    if (mode === 'quiz' && quizDone) {
      stageWrap.innerHTML = `
        <div class="win-card">
          <div class="win-trophy">🎢</div>
          <h2 style="font-size:28px;margin:8px 0;color:#214574;">声调小车神通关啦！</h2>
          <p style="font-size:19px;font-weight:800;color:#FF7B54;margin:8px 0 20px;">
            宝宝开着小火车走完了全部 ${QUIZ_ROUNDS} 条声调山路，获得 3 颗探险大星星 ⭐！
          </p>
          <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;">
            <button class="toy-btn orange" id="btn-retry-quiz">🎢 再闯一关</button>
            <button class="toy-btn leaf" id="btn-to-explore">🚂 自由玩滑梯</button>
            <button class="toy-btn white" id="btn-back-map">🏝️ 回探险岛</button>
          </div>
        </div>
      `;
      stageWrap.querySelector('#btn-retry-quiz').addEventListener('click', () => { A.playTap(); startQuiz(); });
      stageWrap.querySelector('#btn-to-explore').addEventListener('click', () => { A.playTap(); mode = 'explore'; render(); });
      stageWrap.querySelector('#btn-back-map').addEventListener('click', () => { A.playTrainWhistle(); app.navigate('map'); });
      return;
    }

    const fam = mode === 'explore' ? D.TONE_FAMILIES[familyIdx] : quizTarget.family;
    const currentToneObj = mode === 'explore'
      ? fam.tones[activeTone - 1]
      : quizTarget.toneObj;
    const displayTone = mode === 'explore' ? activeTone : (quizRevealed ? quizTarget.toneObj.tone : 1);
    const toneInfo = D.TONE_INFO[displayTone - 1];

    stageWrap.innerHTML = `
      <div class="mode-pills">
        <button class="mode-pill ${mode === 'explore' ? 'active' : ''}" id="tab-explore">🚂 自由玩过山车</button>
        <button class="mode-pill ${mode === 'quiz' ? 'active' : ''}" id="tab-quiz">🏆 听音选轨道闯关</button>
      </div>

      ${mode === 'explore' ? `
        <div class="group-tabs" style="justify-content:center;">
          ${D.TONE_FAMILIES.map((f, idx) => `
            <button class="group-tab ${idx === familyIdx ? 'active' : ''}" style="--tab-color:#FF9F43" data-fam="${idx}">
              <span>${f.icon}</span>
              <span class="pinyin-font">${f.displayBase}</span>
            </button>
          `).join('')}
        </div>
      ` : `
        <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-bottom:12px;">
          <div class="round-dots" style="background:rgba(255,255,255,0.85);">
            ${Array.from({ length: QUIZ_ROUNDS }).map((_, i) => `
              <span class="round-dot ${i < quizRound ? 'done' : i === quizRound ? 'current' : ''}"
                    style="${i >= quizRound ? 'background:#D8E6F5' : ''}"></span>
            `).join('')}
          </div>
          <button class="toy-btn sun" id="btn-quiz-replay" style="min-height:44px;padding:8px 18px;font-size:16px;">🔊 再听一遍</button>
        </div>
      `}

      <section class="coaster-panel">
        <div class="coaster-stage">
          <div class="coaster-word-banner" id="coaster-banner" style="cursor:pointer;">
            <span class="coaster-word-emoji">${mode === 'explore' || quizRevealed ? currentToneObj.emoji : '❓'}</span>
            <div>
              <div class="coaster-word-pinyin pinyin-font" style="color:${toneInfo.color}">
                ${mode === 'explore' || quizRevealed ? currentToneObj.pinyin : fam.displayBase + ' ?'}
              </div>
              <div class="coaster-word-text">
                ${mode === 'explore' || quizRevealed ? `${currentToneObj.word} · ${toneInfo.name}` : '听声音，选出正确的声调轨道！'}
              </div>
            </div>
            <span style="font-size:26px;">🔊</span>
          </div>

          ${renderCoasterSVG(displayTone, toneInfo.color, mode === 'explore' || quizRevealed)}
        </div>

        <div class="tone-tracks-grid">
          ${D.TONE_INFO.map((ti) => {
            const sample = fam.tones[ti.tone - 1];
            const isSelected = (mode === 'explore' && activeTone === ti.tone) || (mode === 'quiz' && quizRevealed && quizTarget.toneObj.tone === ti.tone);
            return `
              <button class="tone-track-btn ${isSelected ? 'active' : ''}" style="--t-color:${ti.color}" data-tone="${ti.tone}">
                ${UI.toneMiniSVG(ti.tone, ti.color)}
                <span class="tone-track-name">${ti.name}</span>
                <span class="tone-track-sub">${mode === 'explore' ? `${sample.pinyin} ${sample.emoji}` : ti.short}</span>
              </button>
            `;
          }).join('')}
        </div>
      </section>
    `;

    placeCarAtStart();

    stageWrap.querySelector('#tab-explore').addEventListener('click', () => {
      A.playTap();
      mode = 'explore';
      render();
      playExploreTone(activeTone);
    });

    stageWrap.querySelector('#tab-quiz').addEventListener('click', () => {
      A.playTap();
      startQuiz();
    });

    // 自由模式选择词族
    stageWrap.querySelectorAll('[data-fam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        A.playTap();
        familyIdx = Number(btn.dataset.fam);
        activeTone = 1;
        render();
        playExploreTone(1);
      });
    });

    // 重听按钮
    const replayBtn = stageWrap.querySelector('#btn-quiz-replay');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        A.playTap();
        A.playClip(`coaster_${quizTarget.family.id}_${quizTarget.toneObj.tone}`, quizTarget.toneObj.tts);
      });
    }

    stageWrap.querySelector('#coaster-banner').addEventListener('click', () => {
      if (mode === 'explore') {
        playExploreTone(activeTone);
      } else {
        A.playTap();
        A.playClip(`coaster_${quizTarget.family.id}_${quizTarget.toneObj.tone}`, quizTarget.toneObj.tts);
      }
    });

    // 点击 4 条轨道按钮
    stageWrap.querySelectorAll('.tone-track-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pickedTone = Number(btn.dataset.tone);
        if (mode === 'explore') {
          activeTone = pickedTone;
          render();
          playExploreTone(pickedTone);
        } else {
          if (quizRevealed) return;
          if (pickedTone === quizTarget.toneObj.tone) {
            quizRevealed = true;
            quizScore += 1;
            render();
            A.playToneGlide(pickedTone);
            animateCarAlongTrack(pickedTone);
            setTimeout(() => A.playSuccess(), 380);
            UI.spawnCelebration(btn);
            const info = D.TONE_INFO[pickedTone - 1];
            conductor.setMood('cheer');
            conductor.setSpeech(
              `太棒啦！就是${info.name}，${quizTarget.toneObj.word}！`,
              `太棒啦！就是${info.name}，${quizTarget.toneObj.tts}`,
              false,
              `coaster_${quizTarget.family.id}_${quizTarget.toneObj.tone}`
            );
            A.speakSequence([
              { clip: 'prompt_praise_' + ((quizRound % 4) + 1), text: '太棒啦！', delay: 80 },
              { clip: `coaster_${quizTarget.family.id}_${quizTarget.toneObj.tone}`, text: quizTarget.toneObj.tts, delay: 40 }
            ]);
            setTimeout(() => {
              quizRound += 1;
              if (quizRound >= QUIZ_ROUNDS) {
                quizDone = true;
                S.recordToneWin(quizScore);
                A.playFanfare();
                UI.spawnCelebration();
                conductor.setSpeech('呜呜呜！声调小车神通关啦！送你 3 颗大星星！', null, true, 'prompt_tone_win');
                render();
              } else {
                nextQuizRound();
              }
            }, 1900);
          } else {
            A.playGentleRetry();
            btn.classList.remove('wobble');
            void btn.offsetWidth;
            btn.classList.add('wobble');
            const wrongInfo = D.TONE_INFO[pickedTone - 1];
            conductor.setSpeech(
              `那是${wrongInfo.name}（${wrongInfo.short}）哦，再听听小火车要走哪条路？`,
              `那是${wrongInfo.name}哦，再听一次，${quizTarget.toneObj.tts}`,
              false,
              `coaster_${quizTarget.family.id}_${quizTarget.toneObj.tone}`
            );
            A.speakSequence([
              { clip: 'prompt_tone_retry', text: '再听一次，小火车要走哪条路呀？', delay: 80 },
              { clip: `coaster_${quizTarget.family.id}_${quizTarget.toneObj.tone}`, text: quizTarget.toneObj.tts, delay: 40 }
            ]);
          }
        }
      });
    });
  }

  function playExploreTone(tone) {
    const fam = D.TONE_FAMILIES[familyIdx];
    const tObj = fam.tones[tone - 1];
    const info = D.TONE_INFO[tone - 1];
    A.playToneGlide(tone);
    animateCarAlongTrack(tone);
    conductor.setSpeech(`${info.name}：${info.desc}！${tObj.word}`, null, false);
    setTimeout(() => {
      A.playClip(`coaster_${fam.id}_${tone}`, tObj.tts);
    }, 320);
  }

  render();
  setTimeout(() => {
    if (mode === 'explore') animateCarAlongTrack(1);
  }, 150);

  return () => stopAnim();
};
