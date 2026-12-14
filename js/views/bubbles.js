/* ==========================================================================
   拼音探险岛 - 泡泡海湾（听音戳泡泡小游戏）
   6 关轻松玩，答对绽放彩星，答错温柔提示绝无打击感
   ========================================================================== */

window.PINYIN_VIEWS = window.PINYIN_VIEWS || {};

window.PINYIN_VIEWS.bubbles = function (container, app) {
  const D = window.PINYIN_DATA;
  const A = window.PINYIN_AUDIO;
  const S = window.PINYIN_STORAGE;
  const UI = window.PINYIN_UI;

  const TOTAL_ROUNDS = 6;
  const BUBBLE_PALETTES = [
    ['rgba(255, 118, 152, 0.85)', 'rgba(255, 165, 112, 0.9)'],
    ['rgba(104, 211, 255, 0.85)', 'rgba(84, 140, 255, 0.9)'],
    ['rgba(118, 228, 158, 0.85)', 'rgba(54, 189, 146, 0.9)'],
    ['rgba(182, 142, 255, 0.85)', 'rgba(255, 134, 205, 0.9)']
  ];

  let poolMode = 'yunmu'; // 'yunmu' | 'shengmu' | 'all'
  let round = 0;
  let score = 0;
  let locked = false;
  let target = null;
  let choices = [];
  let finished = false;
  let usedIds = [];

  const conductor = UI.renderConductorBar(
    '欢迎来到泡泡海湾！仔细听声音，戳破正确的拼音大泡泡吧！',
    '欢迎来到泡泡海湾！仔细听声音，戳破正确的拼音大泡泡吧！',
    'happy',
    'prompt_bubble_intro'
  );
  container.appendChild(conductor);

  const stageWrap = document.createElement('div');
  container.appendChild(stageWrap);

  function getPool() {
    if (poolMode === 'yunmu') return D.YUNMU;
    if (poolMode === 'shengmu') return D.SHENGMU;
    return D.ALL_LETTERS;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startSession(sayIntro) {
    round = 0;
    score = 0;
    finished = false;
    usedIds = [];
    nextRound(sayIntro);
  }

  function nextRound(withPrefix) {
    const pool = getPool();
    let candidates = pool.filter((x) => !usedIds.includes(x.id));
    if (!candidates.length) {
      usedIds = [];
      candidates = pool;
    }
    target = candidates[Math.floor(Math.random() * candidates.length)];
    usedIds.push(target.id);

    // 选择 3 个不同发音的干扰泡泡（排除同音如 i/y 或 u/w 同时出现造成混淆！）
    const others = shuffle(
      pool.filter((x) => x.id !== target.id && x.ttsChar !== target.ttsChar)
    ).slice(0, 3);
    choices = shuffle([target, ...others]);
    locked = false;
    render();

    const promptText = withPrefix
      ? `听一听，哪一个泡泡是，${target.ttsChar}？`
      : `请戳一戳，${target.ttsChar}！`;
    conductor.setMood('happy');
    conductor.setSpeech('仔细听声音，戳一戳正确的拼音大泡泡！', promptText, false, 'letter_' + A.safeKey(target.id));
    if (A.isAudioPackEnabled()) {
      if (withPrefix) {
        A.speakSequence([
          { clip: 'prompt_bubble_find', text: '听一听，哪一个泡泡是', delay: 80 },
          { clip: 'letter_' + A.safeKey(target.id), text: target.ttsChar, delay: 40 }
        ]);
      } else {
        A.speakLetter(target);
      }
    } else {
      A.speak(promptText);
    }
  }

  function replayPrompt() {
    if (!target) return;
    A.playTap();
    A.speakWord(target);
  }

  function render() {
    if (finished) {
      stageWrap.innerHTML = `
        <div class="win-card">
          <div class="win-trophy">🏆</div>
          <h2 style="font-size:28px;margin:8px 0;color:#214574;">泡泡海湾大通关！</h2>
          <p style="font-size:19px;font-weight:800;color:#FF7B54;margin:8px 0 20px;">
            宝宝戳破了全部 ${TOTAL_ROUNDS} 个魔法泡泡，获得 3 颗探险大星星 ⭐！
          </p>
          <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;">
            <button class="toy-btn coral" id="btn-again">🫧 再玩一局</button>
            <button class="toy-btn leaf" id="btn-back-map">🏝️ 回探险岛</button>
          </div>
        </div>
      `;
      stageWrap.querySelector('#btn-again').addEventListener('click', () => {
        A.playTap();
        startSession(false);
      });
      stageWrap.querySelector('#btn-back-map').addEventListener('click', () => {
        A.playTrainWhistle();
        app.navigate('map');
      });
      return;
    }

    stageWrap.innerHTML = `
      <div class="mode-pills">
        <button class="mode-pill ${poolMode === 'yunmu' ? 'active' : ''}" data-pool="yunmu">🌈 只玩单韵母</button>
        <button class="mode-pill ${poolMode === 'shengmu' ? 'active' : ''}" data-pool="shengmu">🌲 只玩声母</button>
        <button class="mode-pill ${poolMode === 'all' ? 'active' : ''}" data-pool="all">⭐ 全部大挑战</button>
      </div>

      <section class="bubble-bay-stage">
        <div class="bay-hud">
          <div class="round-dots" aria-label="关卡进度">
            ${Array.from({ length: TOTAL_ROUNDS }).map((_, i) => `
              <span class="round-dot ${i < round ? 'done' : i === round ? 'current' : ''}"></span>
            `).join('')}
          </div>
          <div style="background:rgba(255,255,255,0.9);padding:7px 15px;border-radius:999px;font-weight:900;color:#1F6DB8;">
            🫧 第 ${round + 1} / ${TOTAL_ROUNDS} 题
          </div>
        </div>

        <div class="bubbles-arena">
          ${choices.map((item, idx) => {
            const pal = BUBBLE_PALETTES[idx % BUBBLE_PALETTES.length];
            return `
              <button class="soap-bubble pinyin-font"
                      style="--b-c1:${pal[0]};--b-c2:${pal[1]}"
                      data-id="${item.id}">
                ${item.text}
              </button>
            `;
          }).join('')}
        </div>

        <div class="bay-bottom-bar">
          <button class="toy-btn sun" id="btn-replay">🔊 再听一遍声音</button>
          <button class="toy-btn white" id="btn-hint">💡 听词语小提示</button>
        </div>
      </section>
    `;

    stageWrap.querySelectorAll('.mode-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        A.playTap();
        poolMode = btn.dataset.pool;
        startSession(true);
      });
    });

    stageWrap.querySelector('#btn-replay').addEventListener('click', () => {
      A.playTap();
      A.speakLetter(target);
    });

    stageWrap.querySelector('#btn-hint').addEventListener('click', replayPrompt);

    stageWrap.querySelectorAll('.soap-bubble').forEach((bubbleEl) => {
      bubbleEl.addEventListener('click', () => {
        if (locked) return;
        const pickedId = bubbleEl.dataset.id;
        const pickedObj = D.LETTER_MAP[pickedId];

        if (pickedId === target.id) {
          locked = true;
          bubbleEl.classList.add('popped');
          A.playPop();
          setTimeout(() => A.playSuccess(), 110);
          UI.spawnCelebration(bubbleEl);
          S.lightLetter(target.id);
          score += 1;

          const praises = [
            ['太棒啦！', 'prompt_praise_1'],
            ['答对啦！', 'prompt_praise_2'],
            ['宝宝真聪明！', 'prompt_praise_3'],
            ['好厉害呀！', 'prompt_praise_4']
          ];
          const [pText, pClip] = praises[round % praises.length];
          conductor.setMood('cheer');
          conductor.setSpeech(`${pText}这就是 ${target.word}！`, `${pText}这就是${target.ttsChar}，${target.word}！`, false, 'word_' + A.safeKey(target.id));
          A.speakSequence([
            { clip: pClip, text: pText, delay: 90 },
            { clip: 'word_' + A.safeKey(target.id), text: target.wordTts || target.word, delay: 60 }
          ]);

          setTimeout(() => {
            round += 1;
            if (round >= TOTAL_ROUNDS) {
              finished = true;
              S.recordBubbleWin(score);
              A.playFanfare();
              UI.spawnCelebration();
              conductor.setSpeech('哇呜！泡泡海湾通关啦！送你 3 颗大星星！', null, true, 'prompt_bubble_win');
              render();
            } else {
              nextRound(false);
            }
          }, 1650);
        } else {
          // 温柔引导，不惩罚！
          A.playGentleRetry();
          bubbleEl.classList.remove('wobble');
          void bubbleEl.offsetWidth;
          bubbleEl.classList.add('wobble');
          conductor.setSpeech(
            `那是 ${pickedObj.word} 哦，我们再来找找刚才的声音吧！`,
            `那是${pickedObj.ttsChar}哦，我们再听听，找一找${target.ttsChar}！`,
            false,
            'letter_' + A.safeKey(target.id)
          );
          A.speakSequence([
            { clip: 'prompt_retry_bubble', text: '再听听看，不是这个泡泡哦，我们找一找', delay: 80 },
            { clip: 'letter_' + A.safeKey(target.id), text: target.ttsChar, delay: 40 }
          ]);
        }
      });
    });
  }

  startSession(true);
};
