/* ==========================================================================
   APP.JS: Interactive Orchestrator for Adarsh Gandla's Portfolio
   - Fast skippable boot preloader
   - 60-30-10 Dual-Mode Palette Engine (4 Palettes x 2 Modes) & 7-Family Font Switcher
   - Live Bengaluru IST Clock
   - Sidebar Persona Switcher: Spec | <> Python | $_ Interactive CLI
   - Interactive Career Pipeline Track
   - Lazy-Loaded 83-Frame Kinetic Studio Reel Player
   - Verified Global Endorsement Counters (GitHub Issues + Reactions)
   - Live GitHub Repo Explorer + 48h Private Pulse (XSS-safe)
   - Interactive Technical Stack Tabs
   - ⌘K Command Palette & Press `I` Code X-Ray Inspect Mode
   ========================================================================== */

(function () {
  'use strict';

  const GITHUB_USER = 'adarshgandla';
  const EMAIL = 'adarshgandla.tab@gmail.com';
  const LINKEDIN_URL = 'https://linkedin.com/in/adarshgandla';
  const LINKEDIN_NOTE = 'Hi Adarsh, I came across your portfolio website and would love to connect regarding your work in Computational Intelligence, AI/ML, and Python architecture!';

  const escHtml = (str) => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  /* ------------------------------------------------------------------------
     TOAST
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }
  window.agToast = showToast;

  function copyText(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => showToast(successMsg));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      ta.remove();
      showToast(successMsg);
    }
  }

  /* ------------------------------------------------------------------------
     PRIVACY & TERMS MODAL
     ------------------------------------------------------------------------ */
  function initLegalModal() {
    const backdrop = document.getElementById('legalBackdrop');
    if (!backdrop) return;
    const tabs = backdrop.querySelectorAll('[data-legal-tab]');
    const panes = backdrop.querySelectorAll('.legal-pane');
    const closeBtn = document.getElementById('legalCloseBtn');

    function showTab(name) {
      const target = name === 'terms' ? 'terms' : 'privacy';
      tabs.forEach(t => {
        const active = t.dataset.legalTab === target;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      panes.forEach(p => p.classList.toggle('active', p.id === `legal-${target}`));
    }

    function openLegal(name) {
      showTab(name);
      backdrop.classList.add('open');
    }

    function closeLegal() {
      backdrop.classList.remove('open');
    }

    document.querySelectorAll('[data-open-legal]').forEach(btn => {
      btn.addEventListener('click', () => openLegal(btn.dataset.openLegal));
    });
    tabs.forEach(t => t.addEventListener('click', () => showTab(t.dataset.legalTab)));
    closeBtn?.addEventListener('click', closeLegal);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeLegal(); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('open')) closeLegal();
    });
  }

  /* ------------------------------------------------------------------------
     BOOT PRELOADER (fast, skippable, respects reduced motion)
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const loader = document.getElementById('boot-loader');
    if (!loader) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || sessionStorage.getItem('ag_booted')) {
      loader.classList.add('hidden');
      return;
    }
    const segs = Array.from(loader.querySelectorAll('.boot-seg'));
    const status = document.getElementById('bootStatus');
    const labels = [
      'loading modules…',
      'initializing or-tools model…',
      'mounting neural sketchpad…',
      'ready.'
    ];
    let i = 0;
    const iv = setInterval(() => {
      if (i < segs.length) segs[i].classList.add('active');
      if (status && i % 3 === 0) status.textContent = labels[Math.min(labels.length - 1, Math.floor(i / 3))];
      i++;
      if (i > segs.length + 1) {
        clearInterval(iv);
        loader.classList.add('hidden');
        sessionStorage.setItem('ag_booted', '1');
      }
    }, 52);

    loader.addEventListener('click', () => {
      clearInterval(iv);
      loader.classList.add('hidden');
      sessionStorage.setItem('ag_booted', '1');
    });
  }

  /* ------------------------------------------------------------------------
     THEME, 60-30-10 PALETTE & 7-FAMILY TYPOGRAPHY ENGINE (on-demand fonts)
     ------------------------------------------------------------------------ */
  const PALETTES = {
    cobalt: { label: 'Cobalt', lightName: 'Archival Cobalt', darkName: 'Obsidian Cobalt' },
    terracotta: { label: 'Terracotta', lightName: 'Archival Terracotta', darkName: 'Carbon Terracotta' },
    mineral: { label: 'Mineral', lightName: 'Paper Mineral', darkName: 'Graphite Mineral' },
    amber: { label: 'Amber', lightName: 'Ivory Brass', darkName: 'Slate Brass' }
  };

  const FONT_PRESETS = {
    systems: {
      label: 'Systems Editorial (3-font)',
      url: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700&family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap'
    },
    swiss: {
      label: 'Swiss Engineering (2-font)',
      url: 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:ital,wght@0,400..800;1,400&family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap'
    },
    journal: {
      label: 'Research Journal (3-font)',
      url: 'https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Instrument+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap'
    },
    redhat: {
      label: 'Red Hat Superfamily (3-font)',
      url: 'https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@600;700;800&family=Red+Hat+Text:ital,wght@0,400;0,500;0,600;1,400&family=Red+Hat+Mono:wght@400;500;600&display=swap'
    },
    blueprint: {
      label: 'Precision Lab (2-font)',
      url: 'https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,400..800;1,400&family=Fira+Code:wght@400;500;600&display=swap'
    },
    monograph: {
      label: 'Monograph (3-font)',
      url: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500..700;1,9..144,400..500&family=DM+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Source+Code+Pro:wght@400;500;600&display=swap'
    },
    terminal: {
      label: 'Terminal Native (1-font)',
      url: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap'
    }
  };

  const FONT_ALIASES = {
    mixed: 'systems',
    sans: 'swiss',
    serif: 'journal',
    mono: 'terminal'
  };

  const loadedFontKeys = new Set(['systems']);

  function ensureFontLoaded(key) {
    if (loadedFontKeys.has(key)) return;
    const preset = FONT_PRESETS[key];
    if (!preset) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = preset.url;
    link.dataset.fontPreset = key;
    document.head.appendChild(link);
    loadedFontKeys.add(key);
  }

  function updateStudioMeta() {
    const meta = document.getElementById('studioRatioMeta');
    if (!meta) return;
    const t = document.documentElement.getAttribute('data-theme') === 'light' ? 'Light' : 'Dark';
    const p = document.documentElement.getAttribute('data-palette') || 'cobalt';
    const label = PALETTES[p] ? PALETTES[p].label : 'Cobalt';
    meta.textContent = `${label} · ${t}`;
  }

  function setTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ag_theme', next);
    const sun = document.getElementById('iconSun');
    const moon = document.getElementById('iconMoon');
    if (sun && moon) {
      sun.style.display = next === 'dark' ? 'block' : 'none';
      moon.style.display = next === 'light' ? 'block' : 'none';
    }
    updateStudioMeta();
  }

  function setPalette(paletteKey) {
    const p = PALETTES[paletteKey] ? paletteKey : 'cobalt';
    document.documentElement.setAttribute('data-palette', p);
    localStorage.setItem('ag_palette', p);
    document.querySelectorAll('[data-palette-opt]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.paletteOpt === p);
    });
    updateStudioMeta();
  }

  function setFontMode(mode) {
    const normalized = FONT_ALIASES[mode] || mode;
    const m = FONT_PRESETS[normalized] ? normalized : 'systems';
    ensureFontLoaded(m);
    document.documentElement.setAttribute('data-font', m);
    localStorage.setItem('ag_font', m);
    document.querySelectorAll('[data-font-opt]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.fontOpt === m);
    });
  }

  function initAppearance() {
    setTheme(localStorage.getItem('ag_theme') || 'dark');
    setPalette(localStorage.getItem('ag_palette') || 'cobalt');
    setFontMode(localStorage.getItem('ag_font') || 'systems');

    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
      const curr = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = curr === 'dark' ? 'light' : 'dark';
      const pal = PALETTES[document.documentElement.getAttribute('data-palette')] || PALETTES.cobalt;
      setTheme(next);
      showToast(`Theme → ${next === 'light' ? pal.lightName : pal.darkName} (60-30-10)`);
    });

    const fontBtn = document.getElementById('fontToggleBtn');
    const fontMenu = document.getElementById('fontMenu');
    const syncExpanded = () => fontBtn?.setAttribute('aria-expanded', String(Boolean(fontMenu?.classList.contains('open'))));

    fontBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      fontMenu?.classList.toggle('open');
      syncExpanded();
    });
    document.querySelectorAll('[data-palette-opt]').forEach(opt => {
      opt.addEventListener('click', () => {
        const key = opt.dataset.paletteOpt;
        setPalette(key);
        showToast(`60-30-10 Palette → ${PALETTES[key]?.label || key}`);
      });
    });
    document.querySelectorAll('[data-font-opt]').forEach(opt => {
      opt.addEventListener('click', () => {
        const key = opt.dataset.fontOpt;
        setFontMode(key);
        fontMenu?.classList.remove('open');
        syncExpanded();
        showToast(`Typography → ${FONT_PRESETS[key]?.label || key}`);
      });
    });
    document.addEventListener('click', (e) => {
      if (fontMenu && !fontMenu.contains(e.target) && e.target !== fontBtn) {
        fontMenu.classList.remove('open');
        syncExpanded();
      }
    });
  }

  /* ------------------------------------------------------------------------
     LIVE BENGALURU IST CLOCK
     ------------------------------------------------------------------------ */
  function initClock() {
    const els = document.querySelectorAll('[data-ist-clock]');
    if (!els.length) return;
    const fmt = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
    const tick = () => {
      const txt = `${fmt.format(new Date()).toUpperCase()} IST`;
      els.forEach(el => el.textContent = txt);
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     SIDEBAR PERSONA SWITCHER: Spec | <> Python | $_ CLI
     ------------------------------------------------------------------------ */
  function initPersonaSwitcher() {
    const tabs = document.querySelectorAll('.persona-tab');
    const panes = document.querySelectorAll('.persona-pane');

    function activate(tabName) {
      tabs.forEach(t => {
        const isActive = t.dataset.persona === tabName;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });
      panes.forEach(p => p.classList.toggle('active', p.id === `pane-${tabName}`));
      if (tabName === 'cli') {
        setTimeout(() => document.getElementById('cliInput')?.focus(), 40);
      }
    }
    window.agSetPersona = activate;

    tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.persona)));

    const rawPy = `@dataclass(frozen=True)
class AdarshGandla:
    role: str = "AI-ML Apprentice"
    org: str = "D Square Consulting"
    degree: str = "B.Tech CSE (9.33 CGPA)"
    location: str = "Bengaluru, IN"
    core: tuple = (
        "Google OR-Tools",
        "TensorFlow LSTM",
        "Python Architecture",
        "VRP / TSP Solvers",
    )
    published: str = "IJERSEM"
    ships_prod: bool = True`;

    document.getElementById('copyPyBtn')?.addEventListener('click', () => {
      copyText(rawPy, 'Copied profile.py dataclass to clipboard');
    });

    // Interactive Mini CLI
    const out = document.getElementById('cliOutput');
    const input = document.getElementById('cliInput');
    if (!out || !input) return;

    const commands = {
      help: () => `<span class="cli-accent">cmds:</span> whoami, stack, paper, role, solve, repos, theme light|dark, palette cobalt|terracotta|mineral|amber, font systems|swiss|journal|redhat|blueprint|monograph|terminal, inspect, contact, clear`,
      whoami: () => `adarsh_gandla: AI-ML Engineer & Computational Intelligence builder in Bengaluru.`,
      role: () => `AI-ML Apprentice @ D Square Consulting Services (May 2026–Present). Prev: EduNoVerse, VaultofCodes, Pantech.`,
      stack: () => `Python · Google OR-Tools · TensorFlow (LSTM) · Scikit-Learn · Pandas/NumPy · Java · SQL · Docker`,
      paper: () => `IJERSEM: "Deep Learning-Based Route Optimization and Demand Forecasting for Smart Logistics" → smart-logistics.html`,
      contact: () => {
        copyText(EMAIL, 'Email copied: ' + EMAIL);
        return `Copied <span class="cli-accent">${EMAIL}</span> · LinkedIn: /in/adarshgandla`;
      },
      solve: () => {
        document.getElementById('solver')?.scrollIntoView({ behavior: 'smooth' });
        window.agVrp?.rerun();
        return `Jumping to live TSP/VRP optimizer and re-running solver…`;
      },
      repos: () => {
        document.getElementById('code')?.scrollIntoView({ behavior: 'smooth' });
        return `Scrolled to live GitHub repository explorer.`;
      },
      inspect: () => {
        toggleInspect();
        return `Toggled Code X-Ray Inspect mode.`;
      },
      ls: () => `profile.py  smart_logistics.py  vrp_solver.js  neural_lab.js  README.md`,
      'cat profile.py': () => {
        activate('code');
        return `Opened profile.py pane.`;
      },
      sudo: () => `Nice try: root access denied, though coffee invitations are always welcome.`
    };

    function runCmd(raw) {
      const cmd = raw.trim();
      if (!cmd) return;
      const lower = cmd.toLowerCase();

      const echo = document.createElement('div');
      echo.className = 'cli-entry';
      echo.innerHTML = `<span class="prompt-echo">ag@ml:~$</span> ${escHtml(cmd)}`;
      out.appendChild(echo);

      if (lower === 'clear') {
        out.innerHTML = '';
        return;
      }

      let reply = '';
      if (lower.startsWith('theme ')) {
        const arg = lower.split(/\s+/)[1];
        if (arg === 'light' || arg === 'dark') {
          setTheme(arg);
          reply = `Theme switched to <span class="cli-accent">${arg}</span>.`;
        } else {
          reply = `Usage: theme light | dark`;
        }
      } else if (lower.startsWith('palette ')) {
        const arg = lower.split(/\s+/)[1];
        if (PALETTES[arg]) {
          setPalette(arg);
          reply = `60-30-10 palette set to <span class="cli-accent">${PALETTES[arg].label}</span>.`;
        } else {
          reply = `Usage: palette cobalt | terracotta | mineral | amber`;
        }
      } else if (lower.startsWith('font ')) {
        const arg = lower.split(/\s+/)[1];
        const norm = FONT_ALIASES[arg] || arg;
        if (FONT_PRESETS[norm]) {
          setFontMode(norm);
          reply = `Typography set to <span class="cli-accent">${FONT_PRESETS[norm].label}</span>.`;
        } else {
          reply = `Usage: font systems | swiss | journal | redhat | blueprint | monograph | terminal`;
        }
      } else if (commands[lower]) {
        reply = commands[lower]();
      } else {
        reply = `<span class="cli-muted">command not found:</span> ${escHtml(cmd)}. Try <span class="cli-accent">help</span>.`;
      }

      const res = document.createElement('div');
      res.className = 'cli-entry';
      res.innerHTML = reply;
      out.appendChild(res);
      out.scrollTop = out.scrollHeight;
    }

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        runCmd(input.value);
        input.value = '';
      }
    });

    document.querySelectorAll('[data-cli-run]').forEach(chip => {
      chip.addEventListener('click', () => runCmd(chip.dataset.cliRun));
    });
  }

  /* ------------------------------------------------------------------------
     INTERACTIVE CAREER PIPELINE TRACK
     ------------------------------------------------------------------------ */
  function initJourneyTrack() {
    const stops = [
      {
        yr: '2022',
        name: 'SISTK Puttur',
        role: 'B.Tech in Computer Science & Engineering (2022–May 2026)',
        detail: 'Built strong CS fundamentals, achieved 9.33 / 10.0 CGPA, and earned 1st Place Certificate of Merit.',
        logo: 'Logos/sistk-logo.webp'
      },
      {
        yr: 'Dec 2023',
        name: 'Pantech',
        role: 'Data Science Intern · Pantech e Learning Pvt. Ltd.',
        detail: 'Executed end-to-end lifecycle from cleaning to evaluation; shipped PoC classification pipelines in Python & Scikit-Learn.',
        logo: 'Logos/pantech-logo.webp'
      },
      {
        yr: 'Jan 2024',
        name: 'VaultofCodes',
        role: 'Java Programming Intern · VaultofCodes.in',
        detail: 'Engineered modular OOP Java services, practicing strict version control, refactoring, and structured peer reviews.',
        logo: 'Logos/vaultofcodes-logo.webp'
      },
      {
        yr: 'Aug 2025',
        name: 'EduNoVerse',
        role: 'Data Science Intern · EduNoVerse Tech Solutions',
        detail: 'Completed 120-hour intensive program focused on predictive analytics, feature pipelines, and real-world ML workflows.',
        logo: 'Logos/edunoverse-logo.webp'
      },
      {
        yr: 'May 2026',
        name: 'D Square',
        role: 'AI-ML Apprentice · D Square Consulting Services Pvt Ltd',
        detail: 'Architecting scalable Python ML/DL pipelines and combinatorial routing optimization engines with Google OR-Tools.',
        logo: 'Logos/dsquare-logo.webp'
      }
    ];

    const btnEls = document.querySelectorAll('.j-stop');
    const prog = document.getElementById('journeyProgress');
    const packet = document.getElementById('journeyPacket');
    const bubble = document.getElementById('packetBubble');
    const dLogo = document.getElementById('journeyLogo');
    const dTitle = document.getElementById('journeyTitle');
    const dDesc = document.getElementById('journeyDesc');
    if (!btnEls.length) return;

    function selectStop(idx) {
      const s = stops[idx];
      if (!s) return;
      const pct = (idx / (stops.length - 1)) * 100;
      if (prog) prog.style.width = `${pct}%`;
      if (packet) packet.style.left = `${pct}%`;
      if (bubble) bubble.textContent = s.yr;
      if (dLogo) { dLogo.src = s.logo; dLogo.alt = s.name; }
      if (dTitle) dTitle.textContent = s.role;
      if (dDesc) dDesc.textContent = s.detail;
      btnEls.forEach((b, i) => b.classList.toggle('active', i === idx));
    }

    btnEls.forEach((b, i) => b.addEventListener('click', () => selectStop(i)));
    selectStop(4);
  }

  /* ------------------------------------------------------------------------
     VRP VIEW SWITCHER (Canvas / Python OR-Tools Code)
     ------------------------------------------------------------------------ */
  function initVrpViewSwitch() {
    const btns = document.querySelectorAll('[data-vrp-view]');
    const stage = document.getElementById('vrpStage');
    const code = document.getElementById('vrpCodeView');
    if (!btns.length) return;
    btns.forEach(b => b.addEventListener('click', () => {
      const v = b.dataset.vrpView;
      btns.forEach(x => {
        const isActive = x === b;
        x.classList.toggle('active', isActive);
        x.setAttribute('aria-selected', String(isActive));
      });
      if (stage && code) {
        stage.style.display = v === 'canvas' ? 'block' : 'none';
        code.classList.toggle('active', v === 'code');
      }
    }));
  }

  /* ------------------------------------------------------------------------
     LAZY-LOADED 83-FRAME KINETIC STUDIO REEL
     ------------------------------------------------------------------------ */
  function initFrameReel() {
    const canvas = document.getElementById('reelCanvas');
    const slider = document.getElementById('reelSlider');
    const playBtn = document.getElementById('reelPlayBtn');
    const idxLabel = document.getElementById('reelFrameLabel');
    const loadLabel = document.getElementById('reelLoadLabel');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const TOTAL = 83;
    const frames = new Array(TOTAL).fill(null);
    let current = 0;
    let playing = false;
    let loadingStarted = false;
    let loaded = 0;
    let playTimer = null;

    const pathOf = (i) => i === TOTAL - 1
      ? 'Frames/Frame-L.webp'
      : `Frames/Frame-${String(i + 1).padStart(3, '0')}.webp`;

    function drawFrame(i) {
      const img = frames[i] || frames[0];
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const cw = canvas.width, ch = canvas.height;
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = cw / ch;
      let rw, rh, ox, oy;
      if (cr > ir) { rw = cw; rh = cw / ir; ox = 0; oy = (ch - rh) / 2; }
      else { rh = ch; rw = ch * ir; ox = (cw - rw) / 2; oy = 0; }
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, ox, oy, rw, rh);
    }

    function loadSingle(i, cb) {
      if (frames[i]) { if (cb) cb(); return; }
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        loaded++;
        if (loadLabel) loadLabel.textContent = loaded >= TOTAL ? '83 / 83 buffered' : `${loaded} / 83 cached`;
        if (i === current || loaded === 1) drawFrame(i);
        if (cb) cb();
      };
      img.onerror = () => { if (cb) cb(); };
      img.src = pathOf(i);
      frames[i] = img;
    }

    function bufferAll() {
      if (loadingStarted) return;
      loadingStarted = true;
      const queue = [];
      for (let i = 0; i < TOTAL; i++) {
        if (!frames[i]) queue.push(i);
      }
      const CONCURRENCY = 4;
      let next = 0;
      const worker = () => {
        if (next >= queue.length) return;
        const idx = queue[next++];
        loadSingle(idx, worker);
      };
      for (let w = 0; w < CONCURRENCY; w++) worker();
    }

    function setIdx(i) {
      current = Math.max(0, Math.min(TOTAL - 1, i));
      if (slider) slider.value = String(current);
      if (idxLabel) idxLabel.textContent = `frame ${String(current + 1).padStart(2, '0')} / ${TOTAL}`;
      drawFrame(current);
    }

    function togglePlay() {
      bufferAll();
      playing = !playing;
      if (playBtn) playBtn.textContent = playing ? '⏸ Pause' : '▶ Play Reel';
      if (playing) {
        playTimer = setInterval(() => {
          setIdx((current + 1) % TOTAL);
        }, 48);
      } else {
        clearInterval(playTimer);
      }
    }

    canvas.width = 960;
    canvas.height = 540;

    // Lazy-load poster frame only when reel nears the viewport;
    // remaining 82 frames buffer strictly on Play click or slider scrub.
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        if (entries.some(e => e.isIntersecting)) {
          loadSingle(0);
          obs.disconnect();
        }
      }, { rootMargin: '250px' });
      obs.observe(canvas);
    } else {
      loadSingle(0);
    }

    slider?.addEventListener('input', () => {
      bufferAll();
      if (playing) togglePlay();
      setIdx(parseInt(slider.value, 10));
    });
    playBtn?.addEventListener('click', togglePlay);
  }

  /* ------------------------------------------------------------------------
     TECHNICAL STACK INTERACTIVE TABS
     ------------------------------------------------------------------------ */
  function initSkillsTabs() {
    const groups = {
      logistics: {
        label: 'CI-Logistics',
        items: [
          ['Computational Intelligence', 'https://en.wikipedia.org/wiki/Computational_intelligence'],
          ['Logistics Optimization', 'https://en.wikipedia.org/wiki/Logistics'],
          ['Route Optimization', 'https://en.wikipedia.org/wiki/Routing'],
          ['Demand Forecasting', 'https://en.wikipedia.org/wiki/Demand_forecasting'],
          ['Supply Chain Analytics', 'https://en.wikipedia.org/wiki/Supply_chain_analytics']
        ]
      },
      ml: {
        label: 'AI & ML',
        items: [
          ['Artificial Intelligence', 'https://en.wikipedia.org/wiki/Artificial_intelligence'],
          ['Machine Learning', 'https://en.wikipedia.org/wiki/Machine_learning'],
          ['Deep Learning', 'https://en.wikipedia.org/wiki/Deep_learning'],
          ['Mathematical Optimization', 'https://en.wikipedia.org/wiki/Mathematical_optimization']
        ]
      },
      algos: {
        label: 'Algorithms',
        items: [
          ['LSTM Networks', 'https://en.wikipedia.org/wiki/Long_short-term_memory'],
          ['Random Forest', 'https://en.wikipedia.org/wiki/Random_forest'],
          ['TSP Solvers', 'https://en.wikipedia.org/wiki/Travelling_salesman_problem'],
          ['VRP Solvers', 'https://en.wikipedia.org/wiki/Vehicle_routing_problem'],
          ['Demand Clustering', 'https://en.wikipedia.org/wiki/Cluster_analysis']
        ]
      },
      data: {
        label: 'Data Science',
        items: [
          ['Data Science', 'https://en.wikipedia.org/wiki/Data_science'],
          ['Predictive Analytics', 'https://en.wikipedia.org/wiki/Predictive_analytics'],
          ['Time Series Forecasting', 'https://en.wikipedia.org/wiki/Time_series'],
          ['Data Preprocessing', 'https://en.wikipedia.org/wiki/Data_preparation']
        ]
      },
      eng: {
        label: 'Engineering',
        items: [
          ['Python', 'https://www.python.org/'],
          ['TensorFlow', 'https://www.tensorflow.org/'],
          ['Google OR-Tools', 'https://developers.google.com/optimization'],
          ['Scikit-Learn', 'https://scikit-learn.org/'],
          ['Pandas / NumPy', 'https://pandas.pydata.org/'],
          ['Java', 'https://dev.java/'],
          ['SQL', 'https://en.wikipedia.org/wiki/SQL'],
          ['HTML / CSS / JS', 'https://developer.mozilla.org/en-US/docs/Web']
        ]
      }
    };

    const bar = document.getElementById('skillsTabsBar');
    const display = document.getElementById('skillsDisplay');
    if (!bar || !display) return;

    function render(key) {
      bar.querySelectorAll('.skill-tab').forEach(b => b.classList.toggle('active', b.dataset.skill === key));
      const g = groups[key];
      display.innerHTML = g.items.map(([name, url], i) => {
        const sep = i < g.items.length - 1 ? `<span class="skill-sep">◆</span>` : '';
        return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="skill-node">${escHtml(name)}</a>${sep}`;
      }).join('');
    }

    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('.skill-tab');
      if (btn) render(btn.dataset.skill);
    });
    render('logistics');
  }

  /* ------------------------------------------------------------------------
     VERIFIED GLOBAL ENDORSEMENTS (GitHub Issues + Reactions + Workflow Sync)
     ------------------------------------------------------------------------ */
  const runWhenIdle = (fn) => {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(fn, { timeout: 1800 });
    } else {
      setTimeout(fn, 600);
    }
  };

  function initEndorsements() {
    const btns = Array.from(document.querySelectorAll('.endorse-btn'));
    if (!btns.length) return;

    const btnByKey = new Map();
    const issueMap = new Map();

    btns.forEach(btn => {
      const key = btn.dataset.endorseKey;
      const issueNum = btn.dataset.issueNum;
      if (key) btnByKey.set(key, btn);
      if (key && issueNum) {
        issueMap.set(key, `https://github.com/${GITHUB_USER}/${GITHUB_USER}/issues/${issueNum}`);
      }

      btn.addEventListener('click', () => {
        const url = issueMap.get(key) || `https://github.com/${GITHUB_USER}/${GITHUB_USER}/issues`;
        const numText = issueNum ? ` #${issueNum}` : '';
        showToast(`Opening GitHub Issue${numText}: add a reaction to endorse.`);
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    });

    const applyCount = (key, total, issueUrl) => {
      const btn = btnByKey.get(key);
      if (!btn) return;
      if (issueUrl) issueMap.set(key, issueUrl);
      const countEl = btn.querySelector('.endorse-count');
      if (countEl && typeof total === 'number') {
        countEl.textContent = String(total);
        countEl.classList.remove('loading');
      }
    };

    runWhenIdle(() => {
      // 1. Fast static snapshot synced by .github/workflows/sync-endorsements.yml
      fetch(`https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_USER}/endorsement-data/endorsements.json`, { cache: 'no-store' })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (!data || typeof data.counts !== 'object') return;
          Object.entries(data.counts).forEach(([key, count]) => {
            const url = data.issues && data.issues[key] ? data.issues[key].url : undefined;
            applyCount(key, Number(count), url);
          });
        })
        .catch(() => {});

      // 2. Live refresh from GitHub Issues API so new reactions reflect immediately
      fetch(`https://api.github.com/repos/${GITHUB_USER}/${GITHUB_USER}/issues?labels=endorsement&state=open&per_page=50`)
        .then(r => r.ok ? r.json() : null)
        .then(issues => {
          if (!Array.isArray(issues)) return;
          issues.forEach(issue => {
            if (issue.pull_request) return;
            const m = (issue.body || '').match(/<!--\s*endorse-key:\s*([a-z0-9_]+)\s*-->/i);
            if (!m) return;
            const key = m[1].toLowerCase();
            const total = issue.reactions && typeof issue.reactions.total_count === 'number'
              ? issue.reactions.total_count
              : 0;
            applyCount(key, total, issue.html_url);
          });
        })
        .catch(() => {}).finally(() => {
        btns.forEach(b => {
          const c = b.querySelector('.endorse-count');
          if (c && c.textContent === '–') { c.textContent = '0'; c.classList.remove('loading'); }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     LIVE GITHUB EXPLORER + 48H PRIVATE REPO PULSE (XSS-Safe)
     ------------------------------------------------------------------------ */
  function formatRelTime(ts) {
    const diff = Date.now() - ts;
    const hrs = Math.max(1, Math.floor(diff / 3600000));
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days <= 7) return `${days}d ago`;
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function initGitHubExplorer() {
    const grid = document.getElementById('repoGrid');
    const banner = document.getElementById('ghPulseText');
    const search = document.getElementById('repoSearch');
    const filters = document.querySelectorAll('[data-repo-filter]');
    if (!grid) return;

    const TWO_DAYS_MS = 48 * 60 * 60 * 1000;
    const CACHE_KEY = 'adarshgandla_gh_all_repos_v5';
    const CACHE_TTL = 10 * 60 * 1000;

    let allItems = [
      { name: 'adarshgandla', fork: false, isPrivate: false, html_url: 'https://github.com/adarshgandla/adarshgandla', language: 'HTML/JS', stargazers_count: 0, description: 'Editorial Intelligence portfolio & GitHub profile featuring live TSP/VRP & neural labs.', timestamp: Date.now() - 3600000 },
      { name: 'docker-e2e', fork: false, isPrivate: false, html_url: 'https://github.com/adarshgandla/docker-e2e', language: 'HTML', stargazers_count: 1, description: 'Production Docker & Containerization Masterclass: monoliths, microservices & security hardening.', timestamp: Date.now() - 86400000 * 12 },
      { name: 'Angular-CI-CD', fork: false, isPrivate: false, html_url: 'https://github.com/adarshgandla/Angular-CI-CD', language: 'HTML', stargazers_count: 0, description: 'Angular 21 web app with GitHub Actions CI/CD and Docker publishing to GHCR.', timestamp: Date.now() - 86400000 * 14 },
      { name: 'DL_Mini_Project', fork: false, isPrivate: false, html_url: 'https://github.com/adarshgandla/DL_Mini_Project', language: 'Jupyter', stargazers_count: 0, description: 'Deep learning experimentation notebooks & neural modeling.', timestamp: Date.now() - 86400000 * 60 }
    ];
    let activeFilter = 'authored';
    let query = '';

    function render() {
      const q = query.trim().toLowerCase();
      const filtered = allItems.filter(item => {
        if (activeFilter === 'authored' && (item.fork || item.isPrivate)) return false;
        if (activeFilter === 'forked' && !item.fork) return false;
        if (activeFilter === 'active' && (Date.now() - item.timestamp) > TWO_DAYS_MS) return false;
        if (q) {
          const hay = `${item.name} ${item.language || ''} ${item.description || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const list = activeFilter === 'all' ? filtered.slice(0, 12) : filtered.slice(0, 12);
      if (!list.length) {
        grid.innerHTML = `<div class="repo-empty">No matching repositories for this filter. Try switching to "All" or clearing search.</div>`;
        return;
      }

      grid.innerHTML = list.map(item => {
        const isRecent = (Date.now() - item.timestamp) <= TWO_DAYS_MS;
        const tLabel = formatRelTime(item.timestamp);
        if (item.isPrivate) {
          return `
            <div class="repo-card private-card">
              <div>
                <div class="repo-top">
                  <span class="repo-badge live">Private · Active 48h</span>
                  <span class="repo-badge">Pulse</span>
                </div>
                <div class="repo-name">${escHtml(item.name)}</div>
                <div class="repo-desc">Active private repository push recorded within the last 48 hours (name + timestamp only).</div>
              </div>
              <div class="repo-foot">
                <span>Pushed ${escHtml(tLabel)}</span>
                <span>Private Build</span>
              </div>
            </div>
          `;
        }
        const rawDesc = item.description || 'Public source repository by Adarsh Gandla.';
        const desc = rawDesc.length > 96 ? rawDesc.slice(0, 93) + '…' : rawDesc;
        const badgeClass = isRecent ? 'live' : (!item.fork ? 'authored' : '');
        const badgeTxt = isRecent ? `Active · ${item.language}` : (item.fork ? `Fork · ${item.language}` : `Authored · ${item.language}`);
        return `
          <a href="${escHtml(item.html_url)}" target="_blank" rel="noopener noreferrer" class="repo-card">
            <div>
              <div class="repo-top">
                <span class="repo-badge ${badgeClass}">${escHtml(badgeTxt)}</span>
                <span style="font-family:var(--ui-font);font-size:10.5px;color:var(--ink-3)">${item.stargazers_count > 0 ? '★ ' + item.stargazers_count : '↗'}</span>
              </div>
              <div class="repo-name">${escHtml(item.name)}</div>
              <div class="repo-desc">${escHtml(desc)}</div>
            </div>
            <div class="repo-foot">
              <span>${isRecent ? 'Pushed ' + escHtml(tLabel) : 'Updated ' + escHtml(tLabel)}</span>
              <span>View Repo →</span>
            </div>
          </a>
        `;
      }).join('');
    }

    filters.forEach(btn => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.repoFilter;
        filters.forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });
    search?.addEventListener('input', (e) => { query = e.target.value; render(); });

    function renderSkeletons() {
      grid.innerHTML = Array.from({ length: 4 }, () => `
        <div class="repo-card skeleton-card" aria-hidden="true">
          <div>
            <div class="skel-bar skel-badge"></div>
            <div class="skel-bar skel-title"></div>
            <div class="skel-bar skel-line"></div>
            <div class="skel-bar skel-line short"></div>
          </div>
          <div class="skel-bar skel-foot"></div>
        </div>
      `).join('');
    }
    renderSkeletons();

    // Live sync with GitHub API + 48h private pulse branch (deferred to idle)
    runWhenIdle(async () => {
      try {
        let publicRepos = null;
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.timestamp < CACHE_TTL && Array.isArray(parsed.data)) {
            publicRepos = parsed.data;
          }
        }
        if (!publicRepos) {
          const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated&direction=desc`);
          if (res.ok) {
            const json = await res.json();
            if (Array.isArray(json) && json.length) {
              publicRepos = json;
              localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: publicRepos }));
            }
          }
        }

        let privRepos = [];
        try {
          const pRes = await fetch(`https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_USER}/activity-data/gh-activity.json`, { cache: 'no-store' });
          if (pRes.ok) {
            const pJson = await pRes.json();
            if (Array.isArray(pJson.private_repos)) {
              privRepos = pJson.private_repos.filter(r => (Date.now() - new Date(r.pushed_at || r.updated_at).getTime()) <= TWO_DAYS_MS);
            }
          }
        } catch (_) {}

        if (publicRepos && publicRepos.length) {
          const combined = [
            ...privRepos.map(r => ({
              name: r.name,
              isPrivate: true,
              fork: false,
              timestamp: new Date(r.pushed_at || r.updated_at).getTime()
            })),
            ...publicRepos.map(r => ({
              name: r.name,
              isPrivate: false,
              fork: Boolean(r.fork),
              html_url: r.html_url,
              language: r.language || 'Code',
              stargazers_count: r.stargazers_count || 0,
              description: r.description,
              timestamp: Math.max(new Date(r.pushed_at || 0).getTime(), new Date(r.updated_at || 0).getTime())
            }))
          ];
          combined.sort((a, b) => b.timestamp - a.timestamp);
          allItems = combined;

          const authoredCount = publicRepos.filter(r => !r.fork).length;
          const activeCount = combined.filter(i => (Date.now() - i.timestamp) <= TWO_DAYS_MS).length;
          if (banner) {
            banner.textContent = `${publicRepos.length} public repos (${authoredCount} original) · ${activeCount} pushed in last 48h`;
          }
          render();
        } else {
          render();
          if (banner) banner.textContent = 'Showing 4 featured original repos (live GitHub API offline in current network)';
        }
      } catch (_) {
        render();
        if (banner) {
          banner.textContent = 'Showing 4 featured original repos (live GitHub API offline in current network)';
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     CREDENTIAL SAFE CHECK (avoids dead 404 tabs if PDFs not uploaded yet)
     ------------------------------------------------------------------------ */
  function initCredentialChecks() {
    document.querySelectorAll('[data-cert-path]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const path = btn.dataset.certPath;
        const title = btn.dataset.certTitle || 'Certificate';
        try {
          const res = await fetch(path, { method: 'HEAD' });
          if (res.ok) {
            window.open(path, '_blank', 'noopener,noreferrer');
          } else {
            showToast(`${title} PDF pending upload. Email ${EMAIL} for verification.`);
          }
        } catch (_) {
          showToast(`${title} PDF pending upload. Email ${EMAIL} for verification.`);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     CONNECT FORM & CONTACT HANDLERS
     ------------------------------------------------------------------------ */
  function initContact() {
    document.querySelectorAll('[data-copy-email]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        copyText(EMAIL, `Copied email: ${EMAIL}`);
      });
    });
    document.querySelectorAll('[data-linkedin-note]').forEach(el => {
      el.addEventListener('click', () => {
        copyText(LINKEDIN_NOTE, 'LinkedIn intro note copied to clipboard!');
      });
    });

    const form = document.getElementById('connectForm');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('cfName')?.value || '').trim();
      const sender = (document.getElementById('cfEmail')?.value || '').trim();
      const msg = (document.getElementById('cfMsg')?.value || '').trim();
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
      const body = encodeURIComponent(`${msg}\n\n${name}${sender ? ` (${sender})` : ''}`);
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
      showToast('Opening your email client with the drafted message…');
    });
  }

  /* ------------------------------------------------------------------------
     SCROLL SPY, REVEAL & BACK-TO-TOP
     ------------------------------------------------------------------------ */
  function initScroll() {
    const revObs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          revObs.unobserve(en.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

    const dockLinks = document.querySelectorAll('.dock-link[href^="#"]');
    const sections = Array.from(dockLinks).map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
    const spyObs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const id = '#' + en.target.id;
          dockLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === id));
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(s => spyObs.observe(s));

    const backTop = document.getElementById('backTopBtn');
    let backTopShown = false;
    window.addEventListener('scroll', () => {
      const shouldShow = window.scrollY > 420;
      if (shouldShow !== backTopShown) {
        backTopShown = shouldShow;
        backTop?.classList.toggle('show', shouldShow);
      }
    }, { passive: true });
    backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ------------------------------------------------------------------------
     CODE X-RAY / DEVTOOLS INSPECT MODE (Press `I`)
     ------------------------------------------------------------------------ */
  let inspectOn = false;
  function toggleInspect() {
    inspectOn = !inspectOn;
    document.body.classList.toggle('inspect-on', inspectOn);
    document.querySelectorAll('[data-toggle-inspect], #inspectBtn').forEach(btn => btn.classList.toggle('active', inspectOn));
    const box = document.getElementById('inspect-box');
    const hud = document.getElementById('inspect-hud');
    if (!inspectOn && box && hud) {
      box.style.display = 'none';
      hud.style.display = 'none';
    }
    showToast(inspectOn ? 'Code X-Ray ON: hover elements to inspect CSS & box model (I or Esc to exit)' : 'Code X-Ray OFF');
  }

  function rgbToHex(rgb) {
    const m = rgb.match(/\d+/g);
    if (!m || m.length < 3) return rgb;
    return '#' + m.slice(0, 3).map(n => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function initInspectMode() {
    const box = document.getElementById('inspect-box');
    const hud = document.getElementById('inspect-hud');
    document.querySelectorAll('[data-toggle-inspect], #inspectBtn').forEach(btn => btn.addEventListener('click', toggleInspect));

    document.addEventListener('mousemove', (e) => {
      if (!inspectOn || !box || !hud) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || el.id === 'inspect-box' || el.id === 'inspect-hud' || el.id === 'inspect-grid') return;

      const r = el.getBoundingClientRect();
      box.style.display = 'block';
      box.style.left = `${r.left}px`;
      box.style.top = `${r.top}px`;
      box.style.width = `${r.width}px`;
      box.style.height = `${r.height}px`;

      const cs = getComputedStyle(el);
      const tag = el.tagName.toLowerCase();
      const cls = el.className && typeof el.className === 'string'
        ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
        : '';
      const fam = cs.fontFamily.split(',')[0].replace(/['"]/g, '');
      const col = rgbToHex(cs.color);

      hud.style.display = 'block';
      hud.innerHTML = `<span class="ih-dim">${Math.round(r.width)} × ${Math.round(r.height)}</span> · <span class="ih-tag">${escHtml(tag + cls)}</span><br>${escHtml(fam)} · ${cs.fontSize} / ${cs.lineHeight} · w${cs.fontWeight}<br>color ${escHtml(col)} · display:${cs.display}`;

      let hx = e.clientX + 14;
      let hy = e.clientY + 14;
      if (hx + 340 > window.innerWidth) hx = Math.max(10, e.clientX - 310);
      if (hy + 80 > window.innerHeight) hy = Math.max(10, e.clientY - 82);
      hud.style.left = `${hx}px`;
      hud.style.top = `${hy}px`;
    });
  }

  /* ------------------------------------------------------------------------
     ⌘K COMMAND PALETTE
     ------------------------------------------------------------------------ */
  function initCmdK() {
    const backdrop = document.getElementById('cmdkBackdrop');
    const input = document.getElementById('cmdkInput');
    const list = document.getElementById('cmdkList');
    if (!backdrop || !input || !list) return;

    const actions = [
      { label: 'Jump to Route Optimizer (TSP / VRP Lab)', group: 'Navigate', run: () => document.getElementById('solver')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to Selected Work & Case Studies', group: 'Navigate', run: () => document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to Live GitHub Code Pulse', group: 'Navigate', run: () => document.getElementById('code')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to Career & Technical Stack', group: 'Navigate', run: () => document.getElementById('career')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Jump to 16×16 Neural Tensor Lab', group: 'Navigate', run: () => document.getElementById('lab')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: 'Open Smart Logistics Deep-Dive Case Study', group: 'Read', run: () => { window.location.href = 'smart-logistics.html'; } },
      { label: 'Switch Sidebar → <> Python Dataclass', group: 'Sidebar', run: () => window.agSetPersona?.('code') },
      { label: 'Switch Sidebar → $_ Interactive CLI', group: 'Sidebar', run: () => window.agSetPersona?.('cli') },
      { label: 'Toggle Theme (Dark ↔ Light Mode)', group: 'Appearance', run: () => document.getElementById('themeToggleBtn')?.click() },
      { label: 'Palette → Cobalt (60-30-10 Default)', group: 'Color', run: () => setPalette('cobalt') },
      { label: 'Palette → Terracotta (60-30-10 Warm)', group: 'Color', run: () => setPalette('terracotta') },
      { label: 'Palette → Mineral (60-30-10 Calm)', group: 'Color', run: () => setPalette('mineral') },
      { label: 'Palette → Amber (60-30-10 Brass)', group: 'Color', run: () => setPalette('amber') },
      { label: 'Typography → Systems Editorial (3-font)', group: 'Font', run: () => setFontMode('systems') },
      { label: 'Typography → Swiss Engineering (2-font)', group: 'Font', run: () => setFontMode('swiss') },
      { label: 'Typography → Research Journal (3-font)', group: 'Font', run: () => setFontMode('journal') },
      { label: 'Typography → Red Hat Superfamily (3-font)', group: 'Font', run: () => setFontMode('redhat') },
      { label: 'Typography → Precision Lab (2-font)', group: 'Font', run: () => setFontMode('blueprint') },
      { label: 'Typography → Monograph (3-font)', group: 'Font', run: () => setFontMode('monograph') },
      { label: 'Typography → Terminal Native (1-font)', group: 'Font', run: () => setFontMode('terminal') },
      { label: 'Toggle Code X-Ray Inspect Mode (I)', group: 'DevTools', run: toggleInspect },
      { label: 'Re-run TSP / VRP Route Solver', group: 'Algorithm', run: () => { document.getElementById('solver')?.scrollIntoView({ behavior: 'smooth' }); window.agVrp?.rerun(); } },
      { label: 'Copy Email Address', group: 'Contact', run: () => copyText(EMAIL, `Copied: ${EMAIL}`) },
      { label: 'Open LinkedIn (with pre-filled note)', group: 'Contact', run: () => { copyText(LINKEDIN_NOTE, 'LinkedIn note copied!'); window.open(LINKEDIN_URL, '_blank', 'noopener,noreferrer'); } }
    ];

    let activeIdx = 0;
    let filtered = actions;

    function render() {
      const q = input.value.trim().toLowerCase();
      filtered = actions.filter(a => `${a.label} ${a.group}`.toLowerCase().includes(q));
      activeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1));
      list.innerHTML = filtered.map((a, i) => `
        <button type="button" class="cmdk-item ${i === activeIdx ? 'active' : ''}" data-idx="${i}">
          <span>${escHtml(a.label)}</span>
          <span class="cmdk-group">${escHtml(a.group)}</span>
        </button>
      `).join('');
      list.querySelectorAll('.cmdk-item').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = filtered[parseInt(btn.dataset.idx, 10)];
          close();
          item?.run();
        });
      });
    }

    function open() {
      backdrop.classList.add('open');
      input.value = '';
      activeIdx = 0;
      render();
      setTimeout(() => input.focus(), 30);
    }
    function close() { backdrop.classList.remove('open'); }

    document.querySelectorAll('[data-open-cmdk]').forEach(b => b.addEventListener('click', open));
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
    input.addEventListener('input', () => { activeIdx = 0; render(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = (activeIdx + 1) % Math.max(1, filtered.length); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = (activeIdx - 1 + filtered.length) % Math.max(1, filtered.length); render(); }
      else if (e.key === 'Enter' && filtered[activeIdx]) { e.preventDefault(); const fn = filtered[activeIdx].run; close(); fn(); }
    });

    window.addEventListener('keydown', (e) => {
      const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        backdrop.classList.contains('open') ? close() : open();
      } else if (e.key === 'Escape') {
        close();
        if (inspectOn) toggleInspect();
        document.getElementById('fontMenu')?.classList.remove('open');
        document.getElementById('fontToggleBtn')?.setAttribute('aria-expanded', 'false');
      } else if (!typing && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === 'i') {
        toggleInspect();
      }
    });
  }

  /* ------------------------------------------------------------------------
     CASE STUDY STEPPER (smart-logistics.html)
     ------------------------------------------------------------------------ */
  function initCaseStepper() {
    const chaps = Array.from(document.querySelectorAll('.cs-chapter'));
    const counter = document.getElementById('csStepCount');
    const titleEl = document.getElementById('csStepTitle');
    if (!chaps.length || !counter) return;

    let current = 0;
    function update(i) {
      current = Math.max(0, Math.min(chaps.length - 1, i));
      counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(chaps.length).padStart(2, '0')}`;
      if (titleEl) titleEl.textContent = chaps[current].dataset.chapTitle || '';
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const idx = chaps.indexOf(en.target);
          if (idx >= 0) update(idx);
        }
      });
    }, { rootMargin: '-30% 0px -55% 0px' });
    chaps.forEach(c => obs.observe(c));

    document.getElementById('csPrev')?.addEventListener('click', () => {
      const idx = Math.max(0, current - 1);
      chaps[idx].scrollIntoView({ behavior: 'smooth' });
      update(idx);
    });
    document.getElementById('csNext')?.addEventListener('click', () => {
      const idx = Math.min(chaps.length - 1, current + 1);
      chaps[idx].scrollIntoView({ behavior: 'smooth' });
      update(idx);
    });
    update(0);
  }

  /* ------------------------------------------------------------------------
     PRIVACY & TERMS MODAL
     ------------------------------------------------------------------------ */
  function initLegalModal() {
    const backdrop = document.getElementById('legalBackdrop');
    if (!backdrop) return;
    const tabs = backdrop.querySelectorAll('[data-legal-tab]');
    const panes = backdrop.querySelectorAll('.legal-pane');
    const closeBtn = document.getElementById('legalCloseBtn');

    function showTab(name) {
      const target = name === 'terms' ? 'terms' : 'privacy';
      tabs.forEach(t => {
        const active = t.dataset.legalTab === target;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      panes.forEach(p => p.classList.toggle('active', p.id === `legal-${target}`));
    }

    function openLegal(name) {
      showTab(name);
      backdrop.classList.add('open');
    }

    function closeLegal() {
      backdrop.classList.remove('open');
    }

    document.querySelectorAll('[data-open-legal]').forEach(btn => {
      btn.addEventListener('click', () => openLegal(btn.dataset.openLegal));
    });
    tabs.forEach(t => t.addEventListener('click', () => showTab(t.dataset.legalTab)));
    closeBtn?.addEventListener('click', closeLegal);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeLegal(); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('open')) closeLegal();
    });
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initAppearance();
    initClock();
    initPersonaSwitcher();
    initJourneyTrack();
    initVrpViewSwitch();
    initFrameReel();
    initSkillsTabs();
    initEndorsements();
    initGitHubExplorer();
    initCredentialChecks();
    initContact();
    initScroll();
    initInspectMode();
    initCmdK();
    initLegalModal();
    initCaseStepper();
    window.AGSolvers?.init();

    document.querySelectorAll('[data-copy-code]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pre = btn.closest('.cs-code-card')?.querySelector('pre');
        if (pre) copyText(pre.textContent, 'Copied Python snippet to clipboard');
      });
    });
  });
})();
