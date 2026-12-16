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

  // 3. Stage 1: Capture Mode Simulator (Screen / Single App / Region)
  const desk = document.getElementById('sim-desktop');
  const readout = document.getElementById('sim-capture-readout');
  const modeCopy = {
    screen: 'Full Display · 3,840 × 2,160 at 30 fps · Zero upscaling',
    app: 'Single App Isolated · All windows of Demo Workspace · Desktop hidden',
    region: 'Custom Region · 2,560 × 1,440 at 30 fps · Exact aspect preserved',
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

  // 4. Stage 2: iPhone Continuity Camera (Handoff 4K) & Selfie Bubble Controls
  const pip = document.getElementById('sim-pip');
  const pipStatus = document.getElementById('sim-pip-status');
  const positions = ['', 'pos-bl', 'pos-tl', 'pos-tr'];
  let posIdx = 0;
  const updatePipStatus = () => {
    if (!pip || !pipStatus) return;
    const shape = pip.classList.contains('rounded') ? 'Rounded' : 'Circle';
    const size = pip.classList.contains('size-lg') ? 'Large' : pip.classList.contains('size-sm') ? 'Small' : 'Medium';
    const mirror = pip.classList.contains('mirrored') ? 'Mirrored' : 'True View';
    pipStatus.textContent = `iPhone 4K Continuity · ${shape} · ${size} · ${mirror}`;
  };
  document.querySelectorAll('[data-pip-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!pip) return;
      const act = btn.dataset.pipAction;
      if (act === 'circle') {
        pip.classList.remove('rounded');
        document.querySelector('[data-pip-action="rounded"]')?.classList.remove('active');
        btn.classList.add('active');
      } else if (act === 'rounded') {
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
      }
      updatePipStatus();
    });
  });

  // 5. Stage 3: Native System Audio + Mic Equalizer & Live Mute
  const micCard = document.getElementById('sim-mic-card');
  const micMuteBtn = document.getElementById('sim-mic-mute');
  const micStateLabel = document.getElementById('sim-mic-label');
  const micSourceBtn = document.getElementById('sim-mic-source');
  const micSources = ['iPhone Continuity Mic', 'Studio USB Microphone', 'MacBook Pro Microphone'];
  let micSrcIdx = 0;

  document.querySelectorAll('.wave-bars').forEach((barWrap) => {
    for (let i = 0; i < 20; i++) {
      const bar = document.createElement('i');
      bar.style.animationDelay = `${(i * 0.08).toFixed(2)}s`;
      bar.style.animationDuration = `${(0.75 + (i % 5) * 0.14).toFixed(2)}s`;
      barWrap.appendChild(bar);
    }
  });
  micMuteBtn?.addEventListener('click', () => {
    if (!micCard) return;
    const muted = micCard.classList.toggle('muted');
    micMuteBtn.classList.toggle('active', muted);
    micMuteBtn.textContent = muted ? 'Unmute Mic' : 'Live Mute Mic';
    if (micStateLabel) micStateLabel.textContent = muted ? 'Muted (System Audio still recording)' : `${micSources[micSrcIdx]} · Live`;
  });
  micSourceBtn?.addEventListener('click', () => {
    micSrcIdx = (micSrcIdx + 1) % micSources.length;
    if (micStateLabel && !micCard?.classList.contains('muted')) {
      micStateLabel.textContent = `${micSources[micSrcIdx]} · Live`;
    }
  });

  // 6. Stage 4: Non-Destructive Multi-Cut Trim Playhead (skips active red cuts!)
  const playhead = document.getElementById('sim-playhead');
  const cut1 = document.getElementById('sim-cut-1');
  const cut2 = document.getElementById('sim-cut-2');
  const trimReadout = document.getElementById('sim-trim-readout');
  const trimStatus = document.getElementById('sim-trim-status');
  const toggleCut1 = document.getElementById('toggle-cut-1');
  const toggleCut2 = document.getElementById('toggle-cut-2');

  const updateTrimSummary = () => {
    const c1Active = !cut1?.classList.contains('restored');
    const c2Active = !cut2?.classList.contains('restored');
    const removed = (c1Active ? 14 : 0) + (c2Active ? 12 : 0);
    const finalSec = 102 - removed;
    const m = Math.floor(finalSec / 60);
    const s = String(finalSec % 60).padStart(2, '0');
    if (trimReadout) trimReadout.textContent = `Original: 01:42 (Untouched) · Exported: 0${m}:${s}`;
  };
  toggleCut1?.addEventListener('click', () => {
    cut1?.classList.toggle('restored');
    toggleCut1.textContent = cut1?.classList.contains('restored') ? 'Remove Pause 1' : 'Restore Pause 1';
    updateTrimSummary();
  });
  toggleCut2?.addEventListener('click', () => {
    cut2?.classList.toggle('restored');
    toggleCut2.textContent = cut2?.classList.contains('restored') ? 'Remove Pause 2' : 'Restore Pause 2';
    updateTrimSummary();
  });
  if (playhead && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let pct = 0;
    setInterval(() => {
      pct += 0.9;
      const c1Active = !cut1?.classList.contains('restored');
      const c2Active = !cut2?.classList.contains('restored');
      if (c1Active && pct >= 26 && pct < 42) {
        pct = 42.5;
        if (trimStatus) trimStatus.textContent = 'Skipped Pause #1 seamlessly!';
      } else if (c2Active && pct >= 66 && pct < 80) {
        pct = 80.5;
        if (trimStatus) trimStatus.textContent = 'Skipped Pause #2 seamlessly!';
      } else if (pct >= 100) {
        pct = 0;
        if (trimStatus) trimStatus.textContent = 'Previewing kept moments…';
      }
      playhead.style.left = `${pct}%`;
    }, 65);
  }

  // 7. Stage 5: Global Hotkey (Shift+Cmd+R) & Floating Control Bar
  const triggerHotkey = document.getElementById('sim-trigger-hotkey');
  const fbPause = document.getElementById('sim-fb-pause');
  const fbTimer = document.getElementById('sim-fb-timer');
  const fbBadge = document.getElementById('sim-fb-badge');
  const kbds = document.querySelectorAll('#sim-kbds .kbd');
  let paused = false;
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
    if (fbBadge) fbBadge.textContent = paused ? 'Paused — resume anytime' : 'Recording Live';
  });

  triggerHotkey?.addEventListener('click', () => {
    kbds.forEach((k) => k.classList.add('pressed'));
    if (fbBadge) fbBadge.textContent = 'Countdown: 3… 2… 1… Recording!';
    sec = 0;
    paused = false;
    if (fbPause) fbPause.textContent = 'Pause';
    setTimeout(() => kbds.forEach((k) => k.classList.remove('pressed')), 320);
    setTimeout(() => { if (fbBadge) fbBadge.textContent = 'Recording Live (⇧⌘R)'; }, 1200);
  });

  // 8. Stage 6: Smart Presets Switcher
  const presetData = {
    screen: { target: 'Full Display', quality: '1080p · 30 fps', audio: 'Mic Off · System Off', camera: 'Optional' },
    demo: { target: 'Single App', quality: '1080p · 30 fps', audio: 'Mic On · System Off', camera: 'Circle PiP' },
    presentation: { target: 'Single App', quality: '1440p · 30 fps', audio: 'Mic On · System Audio On', camera: 'Rounded PiP' },
    custom: { target: 'Single App', quality: '4K · 30 fps', audio: 'iPhone Mic + System Audio', camera: 'iPhone 4K Continuity' },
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
