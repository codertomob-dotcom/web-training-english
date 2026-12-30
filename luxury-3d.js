/* ==========================================================================
   VOCABAI ATELIER — KINETIC 3D MOTION ENGINE (v13)
   - Motion Intensity Controller (Vivid / Subtle / Minimal + Reduced Motion)
   - Spring-Damped Cursor Studio Light Aura (Zero Idle CPU)
   - Gliding Desktop Rail Active Highlight Pill
   - Specular 3D Card Tilt & Magnetic Buttons
   - Tactile Click Ripples, Audio Acoustic Wave, Telemetry Pop & Shakes
   - High-DPI 3D Gyroscopic Hero Canvas with Interactive Shockwave Burst
   - Zero-Idle-CPU Celebration Sparkle FX Canvas (Quiz / SRS / Notebook)
   - Staggered Card Cascade & Scroll Progress Champagne Filament
   ========================================================================== */
(function () {
  'use strict';

  const MOTION_KEY = 'vocabai_motion_mode_v1';
  const MODES = ['vivid', 'subtle', 'minimal'];
  const MODE_LABELS = {
    vivid: 'Sống động',
    subtle: 'Tinh tế',
    minimal: 'Tối giản'
  };

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchOnly =
    window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  let motionMode = prefersReducedMotion ? 'minimal' : 'vivid';
  try {
    const saved = localStorage.getItem(MOTION_KEY);
    if (saved && MODES.includes(saved)) motionMode = saved;
  } catch (_) { /* ignore storage restrictions */ }

  function isVivid() { return motionMode === 'vivid'; }
  function isMinimal() { return motionMode === 'minimal'; }

  /* ------------------------------------------------------------------------
     0. MOTION MODE CONTROLLER
     ------------------------------------------------------------------------ */
  function showQuickToast(text) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 220);
    }, 2200);
  }

  function applyMotionMode(mode, notify) {
    motionMode = MODES.includes(mode) ? mode : 'vivid';
    document.documentElement.setAttribute('data-motion', motionMode);
    try { localStorage.setItem(MOTION_KEY, motionMode); } catch (_) { /* ignore */ }

    const btn = document.getElementById('btn-motion-toggle');
    if (btn) {
      btn.title = `Hiệu ứng: ${MODE_LABELS[motionMode]} (Nhấn để đổi)`;
      btn.setAttribute('aria-label', `Mức độ hiệu ứng: ${MODE_LABELS[motionMode]}`);
      if (notify) {
        btn.classList.remove('icon-spin');
        void btn.offsetWidth;
        btn.classList.add('icon-spin');
        setTimeout(() => btn.classList.remove('icon-spin'), 460);
      }
    }

    if (notify) {
      showQuickToast(`Hiệu ứng: ${MODE_LABELS[motionMode]}`);
    }
    window.dispatchEvent(new CustomEvent('vocabai:motion-changed', { detail: { mode: motionMode } }));
  }

  function setupMotionToggle() {
    applyMotionMode(motionMode, false);
    const btn = document.getElementById('btn-motion-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const next = MODES[(MODES.indexOf(motionMode) + 1) % MODES.length];
      applyMotionMode(next, true);
    });
  }

  /* ------------------------------------------------------------------------
     1. MOBILE HORIZONTAL NAV MIRROR & GLIDING DESKTOP RAIL PILL
     ------------------------------------------------------------------------ */
  function setupMobileNavMirror() {
    const mirror = document.getElementById('mobile-nav-mirror');
    const desktopTabs = document.querySelectorAll('.atelier-rail .nav-tab');
    if (!mirror || desktopTabs.length === 0) return;

    mirror.innerHTML = '';
    desktopTabs.forEach((srcBtn) => {
      const clone = srcBtn.cloneNode(true);
      clone.removeAttribute('id');
      clone.classList.remove('nav-tab');
      clone.classList.add('nav-tab-mirror', 'nav-tab-mobile');
      clone.dataset.mirrorTab = srcBtn.dataset.tab;
      const pill = clone.querySelector('#nav-notebook-count');
      if (pill) {
        pill.removeAttribute('id');
        pill.dataset.mirrorBadge = 'notebook';
      }
      clone.addEventListener('click', () => {
        srcBtn.click();
        syncActiveState();
      });
      mirror.appendChild(clone);
    });

    const mobileAi = document.getElementById('btn-mobile-ai');
    const desktopAi = document.getElementById('btn-open-ai-settings');
    if (mobileAi && desktopAi) mobileAi.addEventListener('click', () => desktopAi.click());

    const mobileAuth = document.getElementById('btn-mobile-auth');
    const desktopAuth = document.getElementById('btn-open-auth-modal');
    if (mobileAuth && desktopAuth) mobileAuth.addEventListener('click', () => desktopAuth.click());
  }

  function updateRailGlider() {
    const nav = document.querySelector('.atelier-rail .nav-tabs');
    const glider = document.getElementById('rail-active-glider');
    const active = document.querySelector('.atelier-rail .nav-tab.active');
    if (!nav || !glider || !active || window.innerWidth < 1080) return;

    const navRect = nav.getBoundingClientRect();
    const actRect = active.getBoundingClientRect();
    if (actRect.height === 0) return;

    const y = actRect.top - navRect.top + nav.scrollTop;
    nav.style.setProperty('--glider-y', `${y.toFixed(1)}px`);
    nav.style.setProperty('--glider-h', `${actRect.height.toFixed(1)}px`);
    if (!nav.classList.contains('rail-glider-ready')) {
      requestAnimationFrame(() => nav.classList.add('rail-glider-ready'));
    }
  }

  function syncActiveState() {
    const activeDesktop = document.querySelector('.atelier-rail .nav-tab.active');
    const activeTab = activeDesktop ? activeDesktop.dataset.tab : 'dashboard';

    const titleEl = document.getElementById('active-tab-title');
    if (titleEl && activeDesktop) {
      const label = activeDesktop.querySelector('.nav-label');
      titleEl.textContent = label ? label.textContent.trim() : 'VocabAI Atelier';
    }

    const realCount = document.getElementById('nav-notebook-count');
    document.querySelectorAll('.nav-tab-mirror').forEach((btn) => {
      const isActive = btn.dataset.mirrorTab === activeTab;
      btn.classList.toggle('active', isActive);
      btn.classList.add('nav-tab');
      if (isActive && window.innerWidth < 1080) {
        const scroller = btn.parentElement;
        if (activeTab === 'dashboard' && scroller) {
          scroller.scrollTo({ left: 0, behavior: 'smooth' });
        } else if (btn.scrollIntoView) {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      }
      const mirrorPill = btn.querySelector('[data-mirror-badge="notebook"]');
      if (mirrorPill && realCount) mirrorPill.textContent = realCount.textContent;
    });

    updateRailGlider();
    applyCascade();
  }

  /* ------------------------------------------------------------------------
     2. HERO JUMP SHORTCUTS & SCROLL PROGRESS FILAMENT
     ------------------------------------------------------------------------ */
  function setupJumpButtons() {
    document.addEventListener('click', (e) => {
      const jumpBtn = e.target.closest('[data-jump-tab]');
      if (!jumpBtn) return;
      const targetTab = jumpBtn.dataset.jumpTab;
      const navBtn = document.querySelector(`.atelier-rail .nav-tab[data-tab="${targetTab}"]`);
      if (navBtn) {
        navBtn.click();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  function setupScrollProgress() {
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar) return;
    let ticking = false;

    function update() {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 20 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     3. GLOBAL SPRING-DAMPED CURSOR AURA (ZERO IDLE CPU)
     ------------------------------------------------------------------------ */
  function setupCursorAura() {
    const aura = document.getElementById('atelier-cursor-aura');
    if (!aura || isTouchOnly) return;

    let tx = window.innerWidth * 0.5;
    let ty = window.innerHeight * 0.35;
    let cx = tx;
    let cy = ty;
    let rafId = null;

    function step() {
      const dx = tx - cx;
      const dy = ty - cy;
      cx += dx * 0.09;
      cy += dy * 0.09;
      aura.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;

      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    }

    document.addEventListener('pointermove', (e) => {
      if (!isVivid()) return;
      document.documentElement.classList.add('has-pointer-aura');
      tx = e.clientX;
      ty = e.clientY;
      if (rafId === null) rafId = requestAnimationFrame(step);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      document.documentElement.classList.remove('has-pointer-aura');
    });
  }

  /* ------------------------------------------------------------------------
     4. SPECULAR 3D CARD TILT, FLASHCARD TILT & MAGNETIC BUTTONS
     ------------------------------------------------------------------------ */
  function setupSpecularTiltAndMagnet() {
    if (isTouchOnly) return;

    const TILT_SELECTOR = '.vocab-card, .tense-card, .blueprint-item, .atelier-hero';
    const MAG_SELECTOR = '.btn-primary, .hero-actions .btn-hero-ghost';
    let currentTiltEl = null;
    let currentMagEl = null;
    let currentFcWrap = null;

    function resetTilt(el) {
      if (!el) return;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.style.removeProperty('--px');
      el.style.removeProperty('--py');
    }

    function resetMag(el) {
      if (!el) return;
      el.style.setProperty('--mag-x', '0px');
      el.style.setProperty('--mag-y', '0px');
    }

    document.addEventListener('pointermove', (e) => {
      if (!isVivid()) {
        resetTilt(currentTiltEl);
        resetMag(currentMagEl);
        if (currentFcWrap) {
          currentFcWrap.style.setProperty('--fc-rx', '0deg');
          currentFcWrap.style.setProperty('--fc-ry', '0deg');
        }
        currentTiltEl = null;
        currentMagEl = null;
        currentFcWrap = null;
        return;
      }

      // 3D Tilt cards & Hero
      const el = e.target.closest(TILT_SELECTOR);
      if (currentTiltEl && currentTiltEl !== el) resetTilt(currentTiltEl);
      currentTiltEl = el;

      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = (e.clientX - rect.left) / rect.width;
          const ny = (e.clientY - rect.top) / rect.height;
          const maxDeg = el.classList.contains('atelier-hero') ? 2.4 : 4.2;

          el.style.setProperty('--rx', `${((0.5 - ny) * maxDeg * 2).toFixed(2)}deg`);
          el.style.setProperty('--ry', `${((nx - 0.5) * maxDeg * 2).toFixed(2)}deg`);
          el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
          el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);

          if (el.classList.contains('atelier-hero')) {
            el.style.setProperty('--px', `${((0.5 - nx) * 16).toFixed(1)}px`);
            el.style.setProperty('--py', `${((0.5 - ny) * 12).toFixed(1)}px`);
          }
        }
      }

      // Decoupled 3D hover tilt on Flashcard wrapper
      const fcWrap = e.target.closest('#flashcard-tilt-wrap');
      if (currentFcWrap && currentFcWrap !== fcWrap) {
        currentFcWrap.style.setProperty('--fc-rx', '0deg');
        currentFcWrap.style.setProperty('--fc-ry', '0deg');
      }
      currentFcWrap = fcWrap;
      if (fcWrap) {
        const rect = fcWrap.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = (e.clientX - rect.left) / rect.width;
          const ny = (e.clientY - rect.top) / rect.height;
          fcWrap.style.setProperty('--fc-rx', `${((0.5 - ny) * 7.5).toFixed(2)}deg`);
          fcWrap.style.setProperty('--fc-ry', `${((nx - 0.5) * 9.0).toFixed(2)}deg`);
        }
      }

      // Magnetic pull on primary CTAs
      const magEl = e.target.closest(MAG_SELECTOR);
      if (currentMagEl && currentMagEl !== magEl) resetMag(currentMagEl);
      currentMagEl = magEl;
      if (magEl) {
        const rect = magEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const mx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
          const my = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
          magEl.style.setProperty('--mag-x', `${(mx * 4.5).toFixed(1)}px`);
          magEl.style.setProperty('--mag-y', `${(my * 3.5).toFixed(1)}px`);
        }
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      resetTilt(currentTiltEl);
      resetMag(currentMagEl);
      if (currentFcWrap) {
        currentFcWrap.style.setProperty('--fc-rx', '0deg');
        currentFcWrap.style.setProperty('--fc-ry', '0deg');
      }
      currentTiltEl = null;
      currentMagEl = null;
      currentFcWrap = null;
    });
  }

  /* ------------------------------------------------------------------------
     5. TACTILE CLICK RIPPLES
     ------------------------------------------------------------------------ */
  function setupClickRipples() {
    const RIPPLE_SELECTOR = '.btn, .srs-btn, .quiz-option-btn, .exam-choice-btn, .nav-tab, .submode-btn, .nb-filter-btn, .nb-pmode-btn';

    document.addEventListener('pointerdown', (e) => {
      if (isMinimal()) return;
      const target = e.target.closest(RIPPLE_SELECTOR);
      if (!target || target.disabled) return;

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'atelier-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left}px`;
      ripple.style.top = `${e.clientY - rect.top}px`;
      target.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
      setTimeout(() => ripple.remove(), 650);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     6. STAGGERED CARD CASCADE ENTRANCES
     ------------------------------------------------------------------------ */
  let lastCascadeTab = null;

  function applyCascade(forceContainer) {
    if (isMinimal()) return;
    const activePanel = document.querySelector('.tab-panel.active');
    if (!activePanel) return;

    const currentTabId = activePanel.id;
    const container = forceContainer || activePanel;
    const targets = container.querySelectorAll('.vocab-card, .tense-card, .blueprint-item, .studio-grid > .card');
    if (targets.length === 0) return;

    const isFreshTab = !forceContainer && lastCascadeTab !== currentTabId;
    if (!forceContainer) lastCascadeTab = currentTabId;

    targets.forEach((el, idx) => {
      if (!forceContainer && !isFreshTab && el.dataset.cascaded === '1') return;
      el.dataset.cascaded = '1';
      el.style.setProperty('--stagger-i', String(Math.min(idx, 9)));
      if (!el.dataset.cascadeBound) {
        el.dataset.cascadeBound = '1';
        el.addEventListener('animationend', (ev) => {
          if (ev.animationName === 'cardCascadeIn') {
            el.classList.remove('motion-cascade-item');
          }
        });
      }
      el.classList.remove('motion-cascade-item');
      void el.offsetWidth;
      el.classList.add('motion-cascade-item');
    });
  }

  function observeDynamicGrids() {
    if (!('MutationObserver' in window)) return;
    ['vocab-list-container', 'tenses-theory-grid', 'nb-cards-grid'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const mo = new MutationObserver(() => {
        if (el.children.length > 0 && el.closest('.tab-panel.active')) {
          applyCascade(el);
        }
      });
      mo.observe(el, { childList: true });
    });
  }

  /* ------------------------------------------------------------------------
     7. ZERO-IDLE-CPU CELEBRATION SPARKLE FX CANVAS
     ------------------------------------------------------------------------ */
  let spawnBurst = () => {};

  function setupSparkleCanvas() {
    const canvas = document.getElementById('atelier-fx-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let rafId = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles = particles.filter((p) => p.life > 0);

      for (const p of particles) {
        p.vy += p.gravity;
        p.vx *= 0.968;
        p.vy *= 0.968;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        p.life -= p.decay;

        const alpha = Math.max(0, p.life);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'diamond') {
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.35);
          ctx.lineTo(s * 0.78, 0);
          ctx.lineTo(0, s * 1.35);
          ctx.lineTo(-s * 0.78, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (particles.length > 0 && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafId = null;
      }
    }

    spawnBurst = (x, y, count = 20, palette) => {
      if (!isVivid()) return;
      const colors = palette || ['#f6e4b8', '#d4af68', '#52b08d', '#fff4d6'];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 2.4 + Math.random() * 5.2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.6,
          gravity: 0.14 + Math.random() * 0.08,
          size: 2.6 + Math.random() * 3.0,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.25,
          life: 0.85 + Math.random() * 0.35,
          decay: 0.018 + Math.random() * 0.014,
          color: colors[i % colors.length],
          shape: i % 2 === 0 ? 'diamond' : 'circle'
        });
      }
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize, { passive: true });
    resize();
  }

  /* ------------------------------------------------------------------------
     8. AUDIO WAVE, FLASHCARD SWAP, THEME SPIN, COUNTERS & FX TRIGGERS
     ------------------------------------------------------------------------ */
  function setupMicroInteractions() {
    // Delegated click feedback: audio wave, flashcard flip glare & swap, SRS sparkles
    document.addEventListener('click', (e) => {
      // 1. Acoustic wave pulse on speak buttons
      const speakBtn = e.target.closest('.js-speak-word, #fc-speak-btn, #btn-quiz-speak, #btn-dict-play, #btn-dict-slow, #btn-nb-cloze-speak');
      if (speakBtn && !isMinimal()) {
        speakBtn.classList.remove('is-speaking');
        void speakBtn.offsetWidth;
        speakBtn.classList.add('is-speaking');
        setTimeout(() => speakBtn.classList.remove('is-speaking'), 1350);
      }

      // 2. Theme toggle icon spin + crossfade
      const themeBtn = e.target.closest('#btn-theme-toggle');
      if (themeBtn && !isMinimal()) {
        themeBtn.classList.remove('icon-spin');
        void themeBtn.offsetWidth;
        themeBtn.classList.add('icon-spin');
        document.documentElement.classList.add('theme-transitioning');
        setTimeout(() => {
          themeBtn.classList.remove('icon-spin');
          document.documentElement.classList.remove('theme-transitioning');
        }, 440);
      }

      // 3. Flashcard flip glare sweep
      if (e.target.closest('#btn-fc-flip') || (e.target.closest('#flashcard-3d') && !e.target.closest('button'))) {
        const fc = document.getElementById('flashcard-3d');
        if (fc && !isMinimal()) {
          fc.classList.remove('is-flipping');
          void fc.offsetWidth;
          fc.classList.add('is-flipping');
          setTimeout(() => fc.classList.remove('is-flipping'), 700);
        }
      }

      // 4. Flashcard directional swap animation
      const fcWrap = document.getElementById('flashcard-tilt-wrap');
      if (fcWrap && !isMinimal()) {
        if (e.target.closest('#btn-fc-next')) {
          fcWrap.classList.remove('fc-swap-next', 'fc-swap-prev');
          void fcWrap.offsetWidth;
          fcWrap.classList.add('fc-swap-next');
        } else if (e.target.closest('#btn-fc-prev')) {
          fcWrap.classList.remove('fc-swap-next', 'fc-swap-prev');
          void fcWrap.offsetWidth;
          fcWrap.classList.add('fc-swap-prev');
        }
      }

      // 5. Celebration sparkles on positive actions (SRS good/easy, save word, notebook mastered)
      const celebrateEl = e.target.closest('.srs-btn[data-grade="2"], .srs-btn[data-grade="3"], #btn-nb-card-master, #btn-save-single-word, #btn-import-selected');
      if (celebrateEl) {
        const r = celebrateEl.getBoundingClientRect();
        const isGold = celebrateEl.id === 'btn-save-single-word';
        spawnBurst(
          r.left + r.width / 2,
          r.top + r.height / 2,
          celebrateEl.dataset.grade === '3' ? 28 : 18,
          isGold ? ['#f6e4b8', '#d4af68', '#fff4d6'] : undefined
        );
      }

      // 6. Sparkle feedback when pinning word to notebook
      const pinBtn = e.target.closest('.js-pin-notebook');
      if (pinBtn) {
        const r = pinBtn.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 12, ['#f6e4b8', '#d4af68', '#fff4d6']);
      }
    });

    // Observe quiz/drill option classes for correct sparkle & wrong micro-shake
    if ('MutationObserver' in window) {
      const watchClassFeedback = (containerId) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        const mo = new MutationObserver((mutations) => {
          for (const m of mutations) {
            if (m.type !== 'attributes' || m.attributeName !== 'class') continue;
            const target = m.target;
            if (!target.classList) continue;
            const oldCls = m.oldValue || '';
            const justCorrect = (target.classList.contains('correct') && !oldCls.includes('correct')) ||
                                (target.classList.contains('is-correct') && !oldCls.includes('is-correct'));
            const justWrong = (target.classList.contains('wrong') && !oldCls.includes('wrong')) ||
                              (target.classList.contains('is-wrong') && !oldCls.includes('is-wrong'));

            if (justCorrect) {
              const hasWrongOption = Boolean(container.querySelector('.wrong, .is-wrong'));
              if (!hasWrongOption) {
                const r = target.getBoundingClientRect();
                target.classList.add('fx-correct-pop');
                setTimeout(() => target.classList.remove('fx-correct-pop'), 550);
                spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 18, ['#52b08d', '#a2ebd0', '#f6e4b8']);
              }
            } else if (justWrong && !isMinimal()) {
              target.classList.add('fx-shake');
              setTimeout(() => target.classList.remove('fx-shake'), 380);
            }
          }
        });
        mo.observe(container, { attributes: true, attributeOldValue: true, attributeFilter: ['class'], subtree: true });
      };

      ['quiz-options-grid', 'drill-mcq-area', 'nb-quiz-options'].forEach(watchClassFeedback);

      // Observe result cards appearing for grand sparkle burst
      ['quiz-result-area', 'drill-summary-card', 'exam-result-box'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const mo = new MutationObserver((mutations) => {
          for (const m of mutations) {
            const oldCls = m.oldValue || '';
            if (oldCls.includes('hidden') && !el.classList.contains('hidden')) {
              const r = el.getBoundingClientRect();
              const cx = r.width > 0 ? r.left + r.width / 2 : window.innerWidth / 2;
              const cy = r.height > 0 ? Math.min(r.top + 120, window.innerHeight * 0.45) : window.innerHeight * 0.35;
              spawnBurst(cx, cy, 34);
            }
          }
        });
        mo.observe(el, { attributes: true, attributeOldValue: true, attributeFilter: ['class'] });
      });

      // Telemetry counter pulse pop
      ['stat-total', 'stat-mastered', 'stat-due', 'stat-streak'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const pill = el.closest('.stat-pill') || el;
        const mo = new MutationObserver(() => {
          if (isMinimal()) return;
          pill.classList.remove('stat-pulse');
          void pill.offsetWidth;
          pill.classList.add('stat-pulse');
          setTimeout(() => pill.classList.remove('stat-pulse'), 480);
        });
        mo.observe(el, { childList: true, characterData: true, subtree: true });
      });

      // Notebook count badge sync + pop
      const nbCount = document.getElementById('nav-notebook-count');
      if (nbCount) {
        const mo = new MutationObserver(() => {
          document.querySelectorAll('[data-mirror-badge="notebook"]').forEach((el) => {
            el.textContent = nbCount.textContent;
          });
          if (!isMinimal()) {
            nbCount.classList.remove('stat-pulse');
            void nbCount.offsetWidth;
            nbCount.classList.add('stat-pulse');
            setTimeout(() => nbCount.classList.remove('stat-pulse'), 480);
          }
        });
        mo.observe(nbCount, { childList: true, characterData: true, subtree: true });
      }
    }
  }

  /* ------------------------------------------------------------------------
     9. HIGH-DPI 3D GYROSCOPIC ORBITAL CANVAS + CLICK SHOCKWAVE
     ------------------------------------------------------------------------ */
  function setupHero3DCanvas() {
    const canvas = document.getElementById('atelier-3d-canvas');
    const hero = document.getElementById('atelier-hero-banner');
    if (!canvas || !hero) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = null;
    let isVisible = true;
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    let t = 0;
    let boost = 0;
    let shockwaves = [];

    // 38 delicate champagne light dust motes in 3D spherical orbit
    const motes = Array.from({ length: 38 }, (_, i) => ({
      angle: (i / 38) * Math.PI * 2 + Math.random() * 0.4,
      radius: 74 + Math.random() * 78,
      yOff: (Math.random() - 0.5) * 98,
      speed: 0.0028 + Math.random() * 0.0046,
      size: 0.85 + Math.random() * 1.45,
      tilt: (Math.random() - 0.5) * 0.7
    }));

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = Math.max(10, rect.width);
      height = Math.max(10, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function project(x, y, z, cx, cy) {
      const fov = 420;
      const scale = fov / (fov + z);
      return { x: cx + x * scale, y: cy + y * scale, scale, z };
    }

    function drawRing(cx, cy, radiusX, radiusY, rotX, rotY, rotZ, alpha, lineWidth, withBead, beadPhase) {
      const segs = 96;
      ctx.beginPath();
      let beadPt = null;
      const beadIdx = withBead ? Math.floor(((beadPhase % (Math.PI * 2)) / (Math.PI * 2)) * segs) : -1;

      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        let x = Math.cos(a) * radiusX;
        let y = Math.sin(a) * radiusY;
        let z = 0;

        const xz = x * Math.cos(rotZ) - y * Math.sin(rotZ);
        const yz = x * Math.sin(rotZ) + y * Math.cos(rotZ);
        x = xz; y = yz;

        const yx = y * Math.cos(rotX) - z * Math.sin(rotX);
        const zx = y * Math.sin(rotX) + z * Math.cos(rotX);
        y = yx; z = zx;

        const xy = x * Math.cos(rotY) + z * Math.sin(rotY);
        const zy = -x * Math.sin(rotY) + z * Math.cos(rotY);
        x = xy; z = zy;

        const p = project(x, y, z, cx, cy);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
        if (i === beadIdx) beadPt = p;
      }

      const grad = ctx.createLinearGradient(cx - radiusX, cy - radiusY, cx + radiusX, cy + radiusY);
      grad.addColorStop(0, `rgba(246, 226, 178, ${alpha * 0.95})`);
      grad.addColorStop(0.5, `rgba(212, 175, 104, ${alpha * 0.35})`);
      grad.addColorStop(1, `rgba(170, 128, 56, ${alpha * 0.78})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      if (beadPt) {
        const halo = ctx.createRadialGradient(beadPt.x, beadPt.y, 0.5, beadPt.x, beadPt.y, 9 * beadPt.scale);
        halo.addColorStop(0, 'rgba(255, 248, 226, 0.95)');
        halo.addColorStop(0.4, 'rgba(212, 175, 104, 0.45)');
        halo.addColorStop(1, 'rgba(212, 175, 104, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(beadPt.x, beadPt.y, 9 * beadPt.scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function renderFrame() {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5 + mx * 6;
      const cy = height * 0.5 + my * 4;

      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(width, height) * 0.58);
      glow.addColorStop(0, `rgba(212, 175, 104, ${(0.16 + boost * 0.08).toFixed(3)})`);
      glow.addColorStop(0.55, 'rgba(168, 128, 58, 0.05)');
      glow.addColorStop(1, 'rgba(9, 10, 13, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // 3 gyroscopic precessing golden orbital rings + glowing orbiting bead
      drawRing(cx, cy, 110, 110, 1.12 + my * 0.16, t * 0.28 + mx * 0.25, 0.32, 0.42, 1.05, true, t * 1.45);
      drawRing(cx, cy, 128, 98, 0.78 + my * 0.12, -t * 0.2 + mx * 0.22, -0.48, 0.26, 0.85, false, 0);
      drawRing(cx, cy, 94, 118, 1.38 - my * 0.14, t * 0.16 - mx * 0.15, 0.92, 0.18, 0.7, true, -t * 1.05 + 2.2);

      // Expanding click shockwave rings
      shockwaves = shockwaves.filter((s) => s.alpha > 0.01);
      for (const s of shockwaves) {
        s.r += 3.8;
        s.alpha *= 0.935;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(246, 226, 178, ${s.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      const speedMult = 1 + boost * 3.8;
      motes.forEach((m) => {
        if (!isMinimal()) m.angle += m.speed * speedMult;
        const rawX = Math.cos(m.angle) * m.radius;
        const rawZ = Math.sin(m.angle) * m.radius;
        const rawY = m.yOff * 0.45 + Math.sin(m.angle * 2 + m.tilt) * 14;
        const p = project(rawX, rawY, rawZ, cx, cy);
        const depthAlpha = Math.max(0.12, Math.min(0.76, (1 - (p.z + 150) / 300) * 0.82));

        ctx.beginPath();
        ctx.arc(p.x, p.y, m.size * p.scale, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 222, 172, ${depthAlpha})`;
        ctx.fill();
      });

      if (!isMinimal()) {
        t += 0.0095 + boost * 0.025;
        boost *= 0.94;
        if (boost < 0.005) boost = 0;
        mx += (targetMx - mx) * 0.065;
        my += (targetMy - my) * 0.065;
      }
    }

    function loop() {
      if (!isVisible || document.hidden || isMinimal()) {
        rafId = null;
        return;
      }
      renderFrame();
      rafId = requestAnimationFrame(loop);
    }

    function startLoop() {
      if (rafId !== null || document.hidden || !isVisible || isMinimal()) return;
      rafId = requestAnimationFrame(loop);
    }

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      targetMx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetMy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      targetMx = 0;
      targetMy = 0;
    });

    // Interactive shockwave & orbital surge on hero click (outside buttons)
    hero.addEventListener('click', (e) => {
      if (isMinimal() || e.target.closest('button, a')) return;
      const cx = width * 0.5;
      const cy = height * 0.5;
      shockwaves.push({ x: cx, y: cy, r: 24, alpha: 0.65 });
      boost = 1.0;
      if (isVivid()) {
        spawnBurst(e.clientX, e.clientY, 14, ['#f6e4b8', '#d4af68', '#fff5d8']);
      }
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          resize();
          if (isMinimal()) renderFrame();
          startLoop();
        }
      }, { threshold: 0.05 });
      io.observe(hero);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && isVisible) startLoop();
    });

    window.addEventListener('vocabai:motion-changed', () => {
      if (isMinimal()) {
        renderFrame();
      } else {
        startLoop();
      }
    });

    window.addEventListener('resize', () => {
      resize();
      if (isMinimal()) renderFrame();
    }, { passive: true });

    resize();
    renderFrame();
    startLoop();
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  function initAtelier() {
    setupMotionToggle();
    setupMobileNavMirror();
    setupJumpButtons();
    setupScrollProgress();
    setupCursorAura();
    setupSpecularTiltAndMagnet();
    setupClickRipples();
    setupSparkleCanvas();
    setupMicroInteractions();
    setupHero3DCanvas();
    observeDynamicGrids();
    syncActiveState();

    window.addEventListener('vocabai:ui-updated', syncActiveState);
    window.addEventListener('resize', updateRailGlider, { passive: true });
    // Ensure glider snaps precisely after fonts finish rendering
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateRailGlider).catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAtelier);
  } else {
    initAtelier();
  }
})();