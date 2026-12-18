// Screen Recorder Website Interactive Animations (zero tracking, zero cookies)
(() => {
  // 1. Light / Dark theme toggle (default dark studio, respects system light if preferred)
  const root = document.documentElement;
  const saved = window.sessionStorage?.getItem('sr-theme');
  if (saved) root.dataset.theme = saved;
  else if (window.matchMedia?.('(prefers-color-scheme: light)').matches) root.dataset.theme = 'light';

  const themeBtn = document.getElementById('theme-toggle');
  const syncThemeIcon = () => {
    if (!themeBtn) return;
    const isLight = root.dataset.theme === 'light';
    themeBtn.textContent = isLight ? '🌙' : '☀️';
    themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  };
  syncThemeIcon();
  themeBtn?.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { window.sessionStorage.setItem('sr-theme', next); } catch {}
    syncThemeIcon();
  });

  // 2. Smooth scroll reveal
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // 3. Stage 1: Capture Mode Simulator (Screen / App / Region)
  const desk = document.getElementById('sim-desktop');
  const readout = document.getElementById('sim-capture-readout');
  const modeCopy = {
    screen: 'Screen · Only the selected display is recorded (up to 4K at 30 fps)',
    app: 'App · All windows of the selected app across connected displays. Other apps are excluded.',
    region: 'Region · Only the selected rectangle on this display is recorded.',
  };
  document.querySelectorAll('[data-capture-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.captureMode;
      document.querySelectorAll('[data-capture-mode]').forEach((b) => b.classList.toggle('active', b === btn));
      if (desk) {
        desk.classList.remove('mode-screen', 'mode-app', 'mode-region');
        desk.classList.add(`mode-${mode}`);
      }
      if (readout) readout.textContent = modeCopy[mode] || '';
    });
  });

  // 4. Stage 2: iPhone Continuity Camera & Selfie Overlay (exact app labels: Circle / Square / Mirror Camera / Hide Camera)
  const pip = document.getElementById('sim-pip');
  const pipStatus = document.getElementById('sim-pip-status');
  const positions = ['', 'pos-bl', 'pos-tl', 'pos-tr'];
  let posIdx = 0;
  const updatePipStatus = () => {
    if (!pip || !pipStatus) return;
    const shape = pip.classList.contains('rounded') ? 'Square' : 'Circle';
    const size = pip.classList.contains('size-lg') ? 'Larger' : pip.classList.contains('size-sm') ? 'Smaller' : 'Default Size';
    const mirror = pip.classList.contains('mirrored') ? 'Mirror Camera On' : 'Mirror Camera Off';
    const vis = pip.classList.contains('hidden-cam') ? 'Hidden' : 'Visible';
    pipStatus.textContent = `iPhone Continuity Camera · ${shape} · ${size} · ${mirror} · ${vis}`;
  };
  document.querySelectorAll('[data-pip-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!pip) return;
      const act = btn.dataset.pipAction;
      if (act === 'circle') {
        pip.classList.remove('rounded');
        document.querySelector('[data-pip-action="square"]')?.classList.remove('active');
        btn.classList.add('active');
      } else if (act === 'square') {
        pip.classList.add('rounded');
        document.querySelector('[data-pip-action="circle"]')?.classList.remove('active');
        btn.classList.add('active');
      } else if (act === 'mirror') {
        pip.classList.toggle('mirrored');
        btn.classList.toggle('active');
      } else if (act === 'size') {
        if (pip.classList.contains('size-sm')) { pip.classList.remove('size-sm'); }
        else if (pip.classList.contains('size-lg')) { pip.classList.remove('size-lg'); pip.classList.add('size-sm'); }
        else { pip.classList.add('size-lg'); }
      } else if (act === 'move') {
        positions.forEach((c) => c && pip.classList.remove(c));
        posIdx = (posIdx + 1) % positions.length;
        if (positions[posIdx]) pip.classList.add(positions[posIdx]);
      } else if (act === 'hide') {
        const hidden = pip.classList.toggle('hidden-cam');
        btn.classList.toggle('active', hidden);
        btn.textContent = hidden ? 'Show Camera' : 'Hide Camera';
      }
      updatePipStatus();
    });
  });

  // 5. Stage 3: Native System Audio + Microphone Linear Level Meter & Live Mute/Unmute
  const micCard = document.getElementById('sim-mic-card');
  const micMuteBtn = document.getElementById('sim-mic-mute');
  const micStateLabel = document.getElementById('sim-mic-label');
  const micPicker = document.getElementById('sim-mic-picker');
  const micFill = document.getElementById('sim-mic-fill');
  const micPct = document.getElementById('sim-mic-pct');
  const sysToggleBtn = document.getElementById('sim-sys-toggle');
  const sysCheck = document.getElementById('sim-sys-check');
  const sysStatus = document.getElementById('sim-sys-status');
  let sysOn = true;

  if (micFill && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const levels = [34, 62, 78, 51, 86, 44, 71, 58];
    let li = 0;
    setInterval(() => {
      if (micCard?.classList.contains('muted')) return;
      li = (li + 1) % levels.length;
      const v = levels[li];
      micFill.style.width = `${v}%`;
      if (micPct) micPct.textContent = `Input level: ${v}%`;
    }, 280);
  }

  const syncMicLabel = () => {
    if (!micStateLabel) return;
    const muted = micCard?.classList.contains('muted');
    const device = micPicker?.value || 'iPhone Microphone';
    micStateLabel.textContent = muted
      ? 'Muted in floating bar (System Audio unaffected)'
      : `${device} · Ready`;
  };

  micPicker?.addEventListener('change', syncMicLabel);
  micMuteBtn?.addEventListener('click', () => {
    if (!micCard) return;
    const muted = micCard.classList.toggle('muted');
    micMuteBtn.classList.toggle('active', muted);
    micMuteBtn.textContent = muted ? 'Unmute' : 'Mute';
    if (micPct) micPct.textContent = muted ? 'Input level: 0% (Muted)' : 'Input level: 64%';
    syncMicLabel();
  });
  sysToggleBtn?.addEventListener('click', () => {
    sysOn = !sysOn;
    sysToggleBtn.classList.toggle('active', sysOn);
    sysCheck?.classList.toggle('off', !sysOn);
    if (sysStatus) sysStatus.textContent = sysOn ? 'On · Native ScreenCaptureKit' : 'Off';
  });

  // 6. Stage 4: Review Timeline — Keep / Remove Moments & Skip Removed Moments
  const playhead = document.getElementById('sim-playhead');
  const rem1 = document.getElementById('sim-rem-1');
  const rem2 = document.getElementById('sim-rem-2');
  const chip1 = document.getElementById('sim-chip-1');
  const chip2 = document.getElementById('sim-chip-2');
  const trimReadout = document.getElementById('sim-trim-readout');
  const trimStatus = document.getElementById('sim-trim-status');
  const skipToggle = document.getElementById('sim-skip-removed');
  const toggleRem1 = document.getElementById('toggle-rem-1');
  const toggleRem2 = document.getElementById('toggle-rem-2');
  const resetTrimBtn = document.getElementById('sim-reset-trim');

  const updateTrimSummary = () => {
    const r1Active = !rem1?.classList.contains('restored');
    const r2Active = !rem2?.classList.contains('restored');
    if (rem1) rem1.textContent = r1Active ? 'Remove' : 'Keep';
    if (rem2) rem2.textContent = r2Active ? 'Remove' : 'Keep';
    if (chip1) chip1.classList.toggle('restored', !r1Active);
    if (chip2) chip2.classList.toggle('restored', !r2Active);
    if (toggleRem1) toggleRem1.textContent = r1Active ? 'Restore Moment 1' : 'Remove Moment 1';
    if (toggleRem2) toggleRem2.textContent = r2Active ? 'Restore Moment 2' : 'Remove Moment 2';
    const removed = (r1Active ? 14 : 0) + (r2Active ? 12 : 0);
    const finalSec = 102 - removed;
    const m = Math.floor(finalSec / 60);
    const s = String(finalSec % 60).padStart(2, '0');
    if (trimReadout) trimReadout.textContent = `Export: 0${m}:${s}`;
  };

  const toggleMoment = (el) => {
    el?.classList.toggle('restored');
    updateTrimSummary();
  };
  toggleRem1?.addEventListener('click', () => toggleMoment(rem1));
  toggleRem2?.addEventListener('click', () => toggleMoment(rem2));
  chip1?.addEventListener('click', () => toggleMoment(rem1));
  chip2?.addEventListener('click', () => toggleMoment(rem2));
  resetTrimBtn?.addEventListener('click', () => {
    rem1?.classList.add('restored');
    rem2?.classList.add('restored');
    updateTrimSummary();
    if (trimStatus) trimStatus.textContent = 'Trim reset · All 01:42 kept';
  });

  if (playhead && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let pct = 0;
    setInterval(() => {
      pct += 0.9;
      const skipOn = skipToggle ? skipToggle.checked : true;
      const r1Active = !rem1?.classList.contains('restored');
      const r2Active = !rem2?.classList.contains('restored');
      if (skipOn && r1Active && pct >= 26 && pct < 42) {
        pct = 42.5;
        if (trimStatus) trimStatus.textContent = 'Skipped removed moment 1 (00:18–00:32)';
      } else if (skipOn && r2Active && pct >= 66 && pct < 80) {
        pct = 80.5;
        if (trimStatus) trimStatus.textContent = 'Skipped removed moment 2 (00:54–01:06)';
      } else if (pct >= 100) {
        pct = 0;
        if (trimStatus) trimStatus.textContent = skipOn ? 'Skipping removed moments…' : 'Playing full original recording…';
      }
      playhead.style.left = `${pct}%`;
    }, 65);
  }

  // 7. Stage 5: Global Hotkey (Shift+Cmd+R) & Real 2-Row Floating Recording Bar
  const triggerHotkey = document.getElementById('sim-trigger-hotkey');
  const fbPause = document.getElementById('sim-fb-pause');
  const fbMute = document.getElementById('sim-fb-mute');
  const fbCam = document.getElementById('sim-fb-cam');
  const fbTimer = document.getElementById('sim-fb-timer');
  const fbBadge = document.getElementById('sim-fb-badge');
  const fbDot = document.getElementById('sim-fb-dot');
  const kbds = document.querySelectorAll('#sim-kbds .kbd');
  let paused = false;
  let barMuted = false;
  let barCamVisible = true;
  let sec = 12;

  setInterval(() => {
    if (!fbTimer || paused) return;
    sec = (sec + 1) % 3600;
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    fbTimer.textContent = `${m}:${s}`;
  }, 1000);

  fbPause?.addEventListener('click', () => {
    paused = !paused;
    fbPause.textContent = paused ? 'Resume' : 'Pause';
    fbPause.classList.toggle('active', paused);
    if (fbDot) fbDot.style.background = paused ? '#f59e0b' : '#ff453a';
    if (fbBadge) fbBadge.textContent = paused ? 'Recording paused' : 'Recording in progress';
  });

  fbMute?.addEventListener('click', () => {
    barMuted = !barMuted;
    fbMute.textContent = barMuted ? 'Unmute' : 'Mute';
    fbMute.classList.toggle('active', barMuted);
    if (fbBadge) fbBadge.textContent = barMuted ? 'Microphone muted' : (paused ? 'Recording paused' : 'Recording in progress');
  });

  fbCam?.addEventListener('click', () => {
    barCamVisible = !barCamVisible;
    fbCam.textContent = barCamVisible ? 'Hide Camera' : 'Show Camera';
    fbCam.classList.toggle('active', !barCamVisible);
  });

  triggerHotkey?.addEventListener('click', () => {
    kbds.forEach((k) => k.classList.add('pressed'));
    if (fbBadge) fbBadge.textContent = '3… 2… 1… Starting (Esc cancels)';
    sec = 0;
    paused = false;
    if (fbPause) { fbPause.textContent = 'Pause'; fbPause.classList.remove('active'); }
    if (fbDot) fbDot.style.background = '#ff453a';
    setTimeout(() => kbds.forEach((k) => k.classList.remove('pressed')), 320);
    setTimeout(() => { if (fbBadge) fbBadge.textContent = 'Recording in progress (⇧⌘R)'; }, 1200);
  });

  // 8. Stage 6: Settings → Presets (Exact Built-in + Saved Custom Preset definitions from PresetSettingsView.swift)
  const presetData = {
    screen: {
      target: 'Uses current target',
      quality: '1080p · 30 fps SDR',
      audio: 'Microphone off · System audio off',
      camera: 'Uses current camera choice',
    },
    demo: {
      target: 'Uses current target',
      quality: '1080p · 30 fps SDR',
      audio: 'Microphone on · System audio off',
      camera: 'Uses current camera choice',
    },
    presentation: {
      target: 'Uses current target',
      quality: '1440p · 30 fps SDR',
      audio: 'Microphone on · System audio on',
      camera: 'Uses current camera choice',
    },
    custom: {
      target: 'Saved: App (Demo Workspace)',
      quality: '4K · 30 fps SDR',
      audio: 'Microphone on (iPhone) · System audio on',
      camera: 'Camera on (iPhone Continuity · Circle)',
    },
  };
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = presetData[btn.dataset.preset];
      if (!p) return;
      document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('active', b === btn));
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      set('pr-target', p.target);
      set('pr-quality', p.quality);
      set('pr-audio', p.audio);
      set('pr-camera', p.camera);
    });
  });

  // 9. Interactive Tutorials Tab Switcher
  document.querySelectorAll('[data-tut-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tutTab;
      document.querySelectorAll('[data-tut-tab]').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      document.querySelectorAll('[data-tut-panel]').forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.tutPanel === id);
      });
    });
  });
})();
