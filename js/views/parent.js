/* ==========================================================================
   拼音探险岛 - 轻量家长角（简单加法童锁 + 语速/语音/音效 + 护眼提醒 + 进度一览）
   ========================================================================== */

window.PINYIN_PARENT = (function () {
  let eyeCareTimer = null;

  function openGate() {
    window.PINYIN_AUDIO.playTap();
    const a = 2 + Math.floor(Math.random() * 6);
    const b = 2 + Math.floor(Math.random() * 5);
    const ans = a + b;
    const wrongs = [ans + 1, Math.max(1, ans - 1), ans + 2].filter((n) => n !== ans);
    const options = [ans, wrongs[0], wrongs[1]].sort(() => Math.random() - 0.5);

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-sheet" style="max-width:420px;text-align:center;">
        <div class="modal-header">
          <h2>🔒 家长验证</h2>
          <button class="close-x" id="close-gate">✕</button>
        </div>
        <p style="font-size:15px;color:#63708A;margin:0 0 12px;">请家长算出下面加法，进入设置与护眼看板</p>
        <div style="font-size:38px;font-weight:900;color:#214574;margin:12px 0;">
          ${a} + ${b} = ?
        </div>
        <div class="gate-options">
          ${options.map((n) => `
            <button class="toy-btn white" style="font-size:24px;" data-ans="${n}">${n}</button>
          `).join('')}
        </div>
        <p id="gate-msg" style="min-height:22px;margin:12px 0 0;font-size:14px;color:#E05252;font-weight:700;"></p>
      </div>
    `;

    backdrop.querySelector('#close-gate').addEventListener('click', () => backdrop.remove());
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.remove();
    });

    backdrop.querySelectorAll('[data-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Number(btn.dataset.ans) === ans) {
          window.PINYIN_AUDIO.playTap();
          backdrop.remove();
          openDashboard();
        } else {
          window.PINYIN_AUDIO.playGentleRetry();
          backdrop.querySelector('#gate-msg').textContent = '答案不太对哦，请再试一次～';
        }
      });
    });

    document.body.appendChild(backdrop);
  }

  function openDashboard() {
    const D = window.PINYIN_DATA;
    const S = window.PINYIN_STORAGE;
    const A = window.PINYIN_AUDIO;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    let confirmReset = false;
    let offlineInfo = { cached: 0, total: A.getPackCount(), loading: true, downloading: A.isDownloadingAll() };

    if (A.getCacheProgress) {
      A.getCacheProgress().then((res) => {
        offlineInfo = { ...offlineInfo, cached: res.cached, total: res.total, loading: false };
        updateOfflineBox();
      });
    }

    function updateOfflineBox() {
      const statusEl = backdrop.querySelector('#offline-cache-status');
      const barEl = backdrop.querySelector('#offline-cache-bar');
      const btnEl = backdrop.querySelector('#btn-download-all');
      if (!statusEl || !barEl || !btnEl) return;
      const pct = offlineInfo.total > 0 ? Math.min(100, Math.round((offlineInfo.cached / offlineInfo.total) * 100)) : 0;
      barEl.style.width = pct + '%';
      if (offlineInfo.loading) {
        statusEl.textContent = '正在检查本机已离线保存的语音数量...';
      } else if (offlineInfo.cached >= offlineInfo.total && offlineInfo.total > 0) {
        statusEl.textContent = `✅ 全部 ${offlineInfo.total} 条语音已离线保存，断网也能畅玩！`;
        btnEl.textContent = '✅ 已全部离线就绪';
        btnEl.disabled = true;
        btnEl.style.opacity = '0.75';
      } else if (offlineInfo.downloading) {
        statusEl.textContent = `⏳ 正在下载离线语音：${offlineInfo.cached} / ${offlineInfo.total}（${pct}%）`;
        btnEl.textContent = `下载中 ${pct}%...`;
        btnEl.disabled = true;
      } else {
        statusEl.textContent = `已离线保存 ${offlineInfo.cached} / ${offlineInfo.total} 条（出门/坐飞机前点右侧一键缓存）`;
        btnEl.textContent = '📥 一键缓存全部语音';
        btnEl.disabled = false;
        btnEl.style.opacity = '1';
      }
    }

    function renderPanel() {
      const st = S.getState();
      const set = st.settings;
      const voices = A.getVoices();
      const stats = S.getStationStats();

      backdrop.innerHTML = `
        <div class="modal-sheet">
          <div class="modal-header">
            <h2>👨‍👩‍👧 家长设置与护眼看板</h2>
            <button class="close-x" id="close-parent">✕</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">🗣️ 朗读语速</div>
              <div class="setting-sub">3岁宝宝推荐「超慢」或「标准」</div>
            </div>
            <div class="seg-group">
              <button class="seg-btn ${set.rate <= 0.72 ? 'active' : ''}" data-rate="0.68">超慢</button>
              <button class="seg-btn ${set.rate > 0.72 && set.rate < 0.92 ? 'active' : ''}" data-rate="0.82">标准</button>
              <button class="seg-btn ${set.rate >= 0.92 ? 'active' : ''}" data-rate="0.98">正常</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">🎧 火山离线语音包</div>
              <div class="setting-sub">
                ${A.getPackCount() > 0
                  ? `已加载 ${A.getPackCount()} 条高清配音${A.getPack().voice ? '（' + window.PINYIN_UI.escapeHTML(A.getPack().voice) + '）' : ''}`
                  : '未生成离线 MP3（运行 scripts/generate_volc_audio.rb 后自动生效）'}
              </div>
            </div>
            <div class="seg-group">
              <button class="seg-btn ${set.useAudioPack !== false ? 'active' : ''}" data-pack="1">优先使用</button>
              <button class="seg-btn ${set.useAudioPack === false ? 'active' : ''}" data-pack="0">仅系统语音</button>
            </div>
          </div>

          ${A.getPackCount() > 0 ? `
            <div class="setting-row" style="flex-direction:column;align-items:stretch;gap:10px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                <div>
                  <div class="setting-label">📥 断网全离线缓存</div>
                  <div class="setting-sub" id="offline-cache-status">正在检查本机已离线保存的语音数量...</div>
                </div>
                <button class="toy-btn leaf" id="btn-download-all" style="min-height:42px;padding:8px 16px;font-size:14px;">
                  📥 一键缓存全部语音
                </button>
              </div>
              <div style="width:100%;height:10px;border-radius:999px;background:#E6EFFA;overflow:hidden;">
                <div id="offline-cache-bar" style="width:0%;height:100%;background:linear-gradient(90deg,#52C462,#38B6FF);transition:width 0.25s ease;"></div>
              </div>
            </div>
          ` : ''}

          <div class="setting-row">
            <div>
              <div class="setting-label">🎙️ 系统中文语音（兜底）</div>
              <div class="setting-sub">${voices.length ? '已检测到系统中文语音' : '当前浏览器使用默认语音'}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <select class="voice-select" id="voice-select">
                <option value="">自动优选普通话</option>
                ${voices.map((v) => `
                  <option value="${window.PINYIN_UI.escapeHTML(v.voiceURI)}" ${set.voiceURI === v.voiceURI ? 'selected' : ''}>
                    ${window.PINYIN_UI.escapeHTML(v.name)} (${v.lang})
                  </option>
                `).join('')}
              </select>
              <button class="seg-btn active" id="btn-test-voice">🔊 试听</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">🎵 互动音效与四声滑音</div>
              <div class="setting-sub">包含泡泡、小火车汽笛与四声音乐旋律</div>
            </div>
            <div class="seg-group">
              <button class="seg-btn ${set.sfx ? 'active' : ''}" data-sfx="1">开启</button>
              <button class="seg-btn ${!set.sfx ? 'active' : ''}" data-sfx="0">静音</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">🐻 进岛自动语音引导</div>
              <div class="setting-sub">帮助还不识字的宝宝自动听懂玩法</div>
            </div>
            <div class="seg-group">
              <button class="seg-btn ${set.autoGuide ? 'active' : ''}" data-guide="1">开启</button>
              <button class="seg-btn ${!set.autoGuide ? 'active' : ''}" data-guide="0">关闭</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">🌿 护眼休息提醒</div>
              <div class="setting-sub">到时温柔提醒宝宝眨眨眼、看看远处</div>
            </div>
            <div class="seg-group">
              ${[0, 10, 15, 20].map((m) => `
                <button class="seg-btn ${set.eyeCareMins === m ? 'active' : ''}" data-eye="${m}">
                  ${m === 0 ? '关闭' : m + '分'}
                </button>
              `).join('')}
            </div>
          </div>

          <div style="margin-top:16px;padding:14px;border-radius:20px;background:#F7FBFF;border:2px solid #E2EFFC;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong style="font-size:16px;color:#214574;">⭐ 宝宝点亮进度（${stats.yunmu.lit + stats.shengmu.lit} / 29）</strong>
              <span style="font-size:13px;color:#63708A;font-weight:700;">
                泡泡通关 ${stats.bubbles.cleared} 次 · 过山车 ${stats.tones.cleared} 次 · 碰词 ${stats.blend.count} 个
              </span>
            </div>

            <div style="font-size:13px;font-weight:800;color:#FF6B6B;margin-top:6px;">单韵母（${stats.yunmu.lit}/6）</div>
            <div class="progress-grid">
              ${D.YUNMU.map((x) => `
                <span class="progress-cell pinyin-font ${S.isLit(x.id) ? 'lit' : ''}">${x.text}</span>
              `).join('')}
            </div>

            <div style="font-size:13px;font-weight:800;color:#45B764;margin-top:12px;">声母（${stats.shengmu.lit}/23）</div>
            <div class="progress-grid">
              ${D.SHENGMU.map((x) => `
                <span class="progress-cell pinyin-font ${S.isLit(x.id) ? 'lit' : ''}">${x.text}</span>
              `).join('')}
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:18px;">
            <button class="toy-btn white" id="btn-preview-eye" style="min-height:44px;font-size:14px;padding:8px 16px;">
              🌿 预览护眼提醒
            </button>
            <button class="toy-btn ${confirmReset ? 'coral' : 'white'}" id="btn-reset" style="min-height:44px;font-size:14px;padding:8px 16px;">
              ${confirmReset ? '⚠️ 再点一次确认清空进度' : '🗑️ 重置宝宝进度'}
            </button>
          </div>
        </div>
      `;

      backdrop.querySelector('#close-parent').addEventListener('click', () => backdrop.remove());

      backdrop.querySelectorAll('[data-rate]').forEach((btn) => {
        btn.addEventListener('click', () => {
          S.updateSettings({ rate: Number(btn.dataset.rate) });
          A.speak('张大嘴巴，啊，宝宝你好呀！');
          renderPanel();
        });
      });

      backdrop.querySelectorAll('[data-pack]').forEach((btn) => {
        btn.addEventListener('click', () => {
          S.updateSettings({ useAudioPack: btn.dataset.pack === '1' });
          A.speakLetter(D.YUNMU[0]);
          renderPanel();
        });
      });

      const dlBtn = backdrop.querySelector('#btn-download-all');
      if (dlBtn && A.downloadAllOffline) {
        updateOfflineBox();
        dlBtn.addEventListener('click', () => {
          if (offlineInfo.downloading) return;
          offlineInfo.downloading = true;
          updateOfflineBox();
          A.downloadAllOffline((prog) => {
            offlineInfo.cached = prog.cached;
            offlineInfo.total = prog.total;
            offlineInfo.downloading = !prog.done;
            updateOfflineBox();
            if (prog.done && prog.cached >= prog.total) {
              A.playSuccess();
            }
          });
        });
      }

      const vSelect = backdrop.querySelector('#voice-select');
      vSelect.addEventListener('change', () => {
        S.updateSettings({ voiceURI: vSelect.value });
        A.speak('你好呀，我是拼音探险岛的小熊列车长！');
      });

      backdrop.querySelector('#btn-test-voice').addEventListener('click', () => {
        A.playClip('prompt_voice_test', '张大嘴巴啊，圆圆嘴巴喔，小火车出发啦！');
      });

      backdrop.querySelectorAll('[data-sfx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const on = btn.dataset.sfx === '1';
          S.updateSettings({ sfx: on, toneGlide: on });
          if (on) A.playSuccess();
          renderPanel();
        });
      });

      backdrop.querySelectorAll('[data-guide]').forEach((btn) => {
        btn.addEventListener('click', () => {
          S.updateSettings({ autoGuide: btn.dataset.guide === '1' });
          renderPanel();
        });
      });

      backdrop.querySelectorAll('[data-eye]').forEach((btn) => {
        btn.addEventListener('click', () => {
          S.updateSettings({ eyeCareMins: Number(btn.dataset.eye) });
          scheduleEyeCare();
          renderPanel();
        });
      });

      backdrop.querySelector('#btn-preview-eye').addEventListener('click', () => {
        backdrop.remove();
        showEyeCareBreak();
      });

      backdrop.querySelector('#btn-reset').addEventListener('click', () => {
        if (!confirmReset) {
          confirmReset = true;
          renderPanel();
        } else {
          S.resetProgress();
          confirmReset = false;
          renderPanel();
          if (window.PINYIN_APP) window.PINYIN_APP.refreshCurrent();
        }
      });
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.remove();
    });

    renderPanel();
    document.body.appendChild(backdrop);
  }

  function showEyeCareBreak() {
    if (document.getElementById('eyecare-modal')) return;
    window.PINYIN_AUDIO.stopSpeak();
    window.PINYIN_AUDIO.playClip('prompt_eyecare', '小火车靠站休息啦！宝宝眨眨小眼睛，看看窗外绿绿的小树吧！');

    const modal = document.createElement('div');
    modal.id = 'eyecare-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-sheet eyecare-sheet" style="max-width:460px;">
        <div class="eyecare-leaf">🌿</div>
        <h2 style="font-size:28px;color:#2E6F40;margin:10px 0;">小火车靠站休息啦！</h2>
        <p style="font-size:18px;font-weight:700;color:#476A53;line-height:1.6;margin:10px 0 22px;">
          宝宝玩了一会儿真棒！<br>
          现在我们一起眨眨眼睛，看看远处的白云和小树，让眼睛喝口水休息一下吧～
        </p>
        <button class="toy-btn leaf" id="btn-eyecare-done">👀 休息好啦，继续探险</button>
      </div>
    `;

    modal.querySelector('#btn-eyecare-done').addEventListener('click', () => {
      window.PINYIN_AUDIO.playTrainWhistle();
      modal.remove();
      scheduleEyeCare();
    });

    document.body.appendChild(modal);
  }

  function scheduleEyeCare() {
    if (eyeCareTimer) {
      clearTimeout(eyeCareTimer);
      eyeCareTimer = null;
    }
    const mins = window.PINYIN_STORAGE.getState().settings.eyeCareMins;
    if (mins && mins > 0) {
      eyeCareTimer = setTimeout(showEyeCareBreak, mins * 60 * 1000);
    }
  }

  return {
    openGate,
    showEyeCareBreak,
    scheduleEyeCare
  };
})();
