/* ==========================================================================
   拼音探险岛 - 首页：奇妙探险岛场景地图
   自由探索 5 座岛屿，学完或通关后在岛上点亮金色星星与飘扬小红旗！
   ========================================================================== */

window.PINYIN_VIEWS = window.PINYIN_VIEWS || {};

window.PINYIN_VIEWS.map = function (container, app) {
  const stats = window.PINYIN_STORAGE.getStationStats();
  const totalLit = stats.yunmu.lit + stats.shengmu.lit;
  const totalLetters = stats.yunmu.total + stats.shengmu.total;

  // 欢迎语音引导条
  const greetText = totalLit === 0
    ? '呜呜！欢迎登上拼音探险岛！点一座小岛，坐小火车出发吧！'
    : `呜呜！小探险家已经点亮 ${totalLit} 个拼音星星啦，今天去哪座岛玩呀？`;
  const greetClip = totalLit === 0 ? 'prompt_map_welcome' : 'prompt_map_back';
  const conductor = window.PINYIN_UI.renderConductorBar(greetText, greetText, 'happy', greetClip);
  container.appendChild(conductor);

  const mapWrap = document.createElement('section');
  mapWrap.className = 'island-map-wrap';

  const stations = [
    {
      route: 'yunmu',
      primary: true,
      theme: 'theme-rainbow',
      emoji: '🌈',
      title: '单韵母彩虹岛',
      preview: 'a  o  e  i  u  ü',
      pill: `⭐ 已点亮 ${stats.yunmu.lit}/${stats.yunmu.total}`,
      lit: stats.yunmu.lit > 0,
      flag: stats.yunmu.done ? '🚩 全点亮' : ''
    },
    {
      route: 'shengmu',
      primary: true,
      theme: 'theme-forest',
      emoji: '🌲',
      title: '声母森林车站',
      preview: 'b  p  m  f  d  t ...',
      pill: `⭐ 已点亮 ${stats.shengmu.lit}/${stats.shengmu.total}`,
      lit: stats.shengmu.lit > 0,
      flag: stats.shengmu.done ? '🚩 全点亮' : ''
    },
    {
      route: 'bubbles',
      primary: false,
      theme: 'theme-bay',
      emoji: '🫧',
      title: '泡泡海湾',
      preview: '听音戳大泡泡',
      pill: stats.bubbles.cleared > 0 ? `🏆 通关 ${stats.bubbles.cleared} 次` : '🎮 快来戳泡泡',
      lit: stats.bubbles.cleared > 0,
      flag: stats.bubbles.done ? '🚩 小达人' : ''
    },
    {
      route: 'tones',
      primary: false,
      theme: 'theme-coaster',
      emoji: '🎢',
      title: '声调过山车',
      preview: 'ā  á  ǎ  à 爬山坡',
      pill: stats.tones.cleared > 0 ? `🏆 通关 ${stats.tones.cleared} 次` : '🚂 小车玩四声',
      lit: stats.tones.cleared > 0,
      flag: stats.tones.done ? '🚩 车神旗' : ''
    },
    {
      route: 'blend',
      primary: false,
      theme: 'theme-magic',
      emoji: '🪄',
      title: '碰碰魔法车站',
      preview: 'm + a → 小马',
      pill: stats.blend.count > 0 ? `✨ 发现 ${stats.blend.count} 个词` : '🚂 碰一碰变魔法',
      lit: stats.blend.count > 0,
      flag: stats.blend.done ? '🚩 魔法旗' : ''
    }
  ];

  mapWrap.innerHTML = `
    <div class="map-scenery-bg" aria-hidden="true">
      <div class="cloud c1"></div>
      <div class="cloud c2"></div>
    </div>
    <div class="map-banner-header">
      <div class="map-title-badge">
        <span style="font-size:28px;">🏝️</span>
        <h1>奇妙探险岛地图</h1>
      </div>
      <div class="map-progress-pill">
        <span>🚩</span>
        <span>拼音星旗 ${totalLit} / ${totalLetters}</span>
      </div>
    </div>
    <div class="stations-grid">
      ${stations.map((s) => `
        <button class="station-card ${s.primary ? 'primary-island' : ''} ${s.theme}" data-route="${s.route}">
          ${s.flag ? `<span class="station-flag">${s.flag}</span>` : ''}
          <div class="station-illustration">${s.emoji}</div>
          <h2 class="station-title">${s.title}</h2>
          <div class="station-letters-preview ${s.primary || s.route === 'tones' ? 'pinyin-font' : ''}">${s.preview}</div>
          <div class="station-badge-row">
            <span class="station-pill ${s.lit ? 'lit' : ''}">${s.pill}</span>
          </div>
        </button>
      `).join('')}
    </div>
    <div class="train-track-footer" title="点点小火车听呜呜汽笛">
      <div class="track-ties"></div>
      <div class="chugging-train" id="map-train">🚂🚃🚃💨</div>
    </div>
  `;

  mapWrap.querySelectorAll('.station-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.PINYIN_AUDIO.playTrainWhistle();
      app.navigate(btn.dataset.route);
    });
  });

  const train = mapWrap.querySelector('#map-train');
  train.addEventListener('click', () => {
    window.PINYIN_AUDIO.playTrainWhistle();
    window.PINYIN_UI.spawnCelebration(train);
    conductor.setSpeech('呜呜呜！拼音小火车出发啦！点一座小岛进去玩吧！', null, true, 'prompt_map_train');
  });

  container.appendChild(mapWrap);
};
