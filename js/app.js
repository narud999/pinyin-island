/* ==========================================================================
   拼音探险岛 - 应用主入口、顶部导航、星数同步与 PWA 离线注册
   ========================================================================== */

(function () {
  const ROUTE_TITLES = {
    map: '奇妙探险岛',
    yunmu: '单韵母彩虹岛',
    shengmu: '声母森林车站',
    bubbles: '泡泡海湾',
    tones: '声调过山车',
    blend: '碰碰魔法车站'
  };

  let currentRoute = 'map';
  let cleanupFn = null;
  let lastStars = window.PINYIN_STORAGE.getState().stars;

  const topbarLeft = document.getElementById('topbar-left');
  const starCountEl = document.getElementById('star-count');
  const starCounterPill = document.getElementById('star-counter');
  const stageEl = document.getElementById('main-stage');
  const parentBtn = document.getElementById('btn-parent-lock');

  const app = {
    navigate(route) {
      if (!window.PINYIN_VIEWS[route]) route = 'map';
      window.PINYIN_AUDIO.stopSpeak();
      if (typeof cleanupFn === 'function') {
        try { cleanupFn(); } catch (e) {}
        cleanupFn = null;
      }
      currentRoute = route;
      renderTopbar();
      stageEl.innerHTML = '';
      const maybeCleanup = window.PINYIN_VIEWS[route](stageEl, app);
      if (typeof maybeCleanup === 'function') cleanupFn = maybeCleanup;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    refreshCurrent() {
      app.navigate(currentRoute);
    }
  };

  function renderTopbar() {
    if (currentRoute === 'map') {
      topbarLeft.innerHTML = `
        <div class="brand-pill">
          <span class="brand-icon">🚂</span>
          <span>拼音探险岛</span>
        </div>
      `;
    } else {
      topbarLeft.innerHTML = `
        <button class="home-btn" id="btn-go-home">🗺️ 回探险岛</button>
        <div class="brand-pill" style="display:inline-flex;">
          <span>${ROUTE_TITLES[currentRoute] || ''}</span>
        </div>
      `;
      topbarLeft.querySelector('#btn-go-home').addEventListener('click', () => {
        window.PINYIN_AUDIO.playTrainWhistle();
        app.navigate('map');
      });
    }
  }

  function updateStars(state) {
    starCountEl.textContent = state.stars;
    if (state.stars > lastStars) {
      starCounterPill.classList.remove('bump');
      void starCounterPill.offsetWidth;
      starCounterPill.classList.add('bump');
    }
    lastStars = state.stars;
  }

  window.PINYIN_STORAGE.subscribe(updateStars);
  updateStars(window.PINYIN_STORAGE.getState());

  parentBtn.addEventListener('click', () => {
    window.PINYIN_PARENT.openGate();
  });

  // 护眼提醒计时启动
  window.PINYIN_PARENT.scheduleEyeCare();

  // PWA Service Worker 注册（仅在 http/https 下启用，直接双击 file:// 打开不会报错）
  if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  window.PINYIN_APP = app;
  app.navigate('map');
})();
