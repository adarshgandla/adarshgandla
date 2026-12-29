/* ==========================================================================
   SOLVERS.JS: Pure Client-Side Algorithmic Engines & Interactive Labs
   1. Sidebar SGD Loss Landscape Visualizer
   2. Interactive TSP / Multi-Vehicle VRP Route Optimizer (NN, 2-Opt, SA)
   3. Case Study Animated Canvas Stages (Routes+LSTM, Agri RF, Lesion ROC)
   4. 16×16 Neural Sketchpad, 8×8 Tensor Downsampler & Cosine Classifier
   5. Technical Figures & Research Schematics (Tour Hull, Convergence, LSTM Cell)

   Performance architecture:
   - Cached theme palette refreshed only on data-theme MutationObserver
   - ResizeObserver-cached dimensions (zero per-frame getBoundingClientRect)
   - IntersectionObserver + visibilitychange pause all offscreen rAF loops
   ========================================================================== */

(function () {
  'use strict';

  const palette = {
    bg: '#0a0c10',
    ink: '#eef1f6',
    ink3: '#8a94a6',
    line: 'rgba(238,241,246,0.085)',
    line2: 'rgba(238,241,246,0.16)',
    grid: 'rgba(148,163,184,0.08)',
    gridAccent: 'rgba(78,168,222,0.14)',
    accent: '#4ea8de',
    accent2: '#90a4bf',
    accent3: '#68b8aa',
    surface2: '#1a202c'
  };

  const themeListeners = new Set();
  const visibilityKickers = new Set();

  function refreshPalette() {
    const cs = getComputedStyle(document.documentElement);
    const read = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
    palette.bg = read('--bg', palette.bg);
    palette.ink = read('--ink', palette.ink);
    palette.ink3 = read('--ink-3', palette.ink3);
    palette.line = read('--line', palette.line);
    palette.line2 = read('--line-2', palette.line2);
    palette.grid = read('--grid', palette.grid);
    palette.gridAccent = read('--grid-accent', palette.gridAccent);
    palette.accent = read('--accent', palette.accent);
    palette.accent2 = read('--accent-2', palette.accent2);
    palette.accent3 = read('--accent-3', palette.accent3);
    palette.surface2 = read('--surface-2', palette.surface2);
  }

  function onThemeChange(cb) {
    themeListeners.add(cb);
  }

  function initThemeObserver() {
    refreshPalette();
    if ('MutationObserver' in window) {
      const mo = new MutationObserver(() => {
        refreshPalette();
        themeListeners.forEach(cb => cb());
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        visibilityKickers.forEach(fn => fn());
      }
    });
  }

  /**
   * Drives a canvas via ResizeObserver + IntersectionObserver without calling
   * getBoundingClientRect() or getComputedStyle() inside requestAnimationFrame.
   * Return false from drawFrame(w, h) to stop scheduling frames until kicked.
   */
  function createCanvasLoop(canvas, ctx, drawFrame) {
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let visible = !('IntersectionObserver' in window);
    let rafId = null;

    function applySize(nw, nh) {
      const nextW = Math.max(0, nw);
      const nextH = Math.max(0, nh);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextW === w && nextH === h && nextDpr === dpr) return;
      w = nextW;
      h = nextH;
      dpr = nextDpr;
      const pw = Math.max(1, Math.floor(w * dpr));
      const ph = Math.max(1, Math.floor(h * dpr));
      if (canvas.width !== pw) canvas.width = pw;
      if (canvas.height !== ph) canvas.height = ph;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function frame() {
      rafId = null;
      if (!visible || document.hidden || w <= 0 || h <= 0) return;
      const keepGoing = drawFrame(w, h);
      if (keepGoing !== false && visible && !document.hidden) {
        rafId = requestAnimationFrame(frame);
      }
    }

    function kick() {
      if (rafId !== null || !visible || document.hidden || w <= 0 || h <= 0) return;
      rafId = requestAnimationFrame(frame);
    }

    function renderNow() {
      if (w > 0 && h > 0) drawFrame(w, h);
    }

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        applySize(entry.contentRect.width, entry.contentRect.height);
        if (w > 0 && h > 0) {
          if (visible && !document.hidden) kick();
          else renderNow();
        } else {
          stop();
        }
      });
      ro.observe(canvas);
    } else {
      const syncFallback = () => {
        const r = canvas.getBoundingClientRect();
        applySize(r.width, r.height);
        kick();
      };
      syncFallback();
      window.addEventListener('resize', syncFallback);
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        const isVis = entries.some(e => e.isIntersecting);
        visible = isVis;
        if (visible) kick();
        else stop();
      }, { rootMargin: '120px' });
      io.observe(canvas);
    }

    visibilityKickers.add(kick);
    onThemeChange(() => {
      if (visible) kick();
      else renderNow();
    });

    return {
      kick,
      renderNow,
      getWidth: () => w,
      getHeight: () => h
    };
  }

  /* ------------------------------------------------------------------------
     1. SIDEBAR SGD LOSS CONVERGENCE LAB
     ------------------------------------------------------------------------ */
  function initSgdLab() {
    const canvas = document.getElementById('sgdCanvas');
    const widget = document.getElementById('sgdWidget');
    const runsEl = document.getElementById('sgdRuns');
    const lossEl = document.getElementById('sgdLoss');
    if (!canvas || !widget) return;

    const ctx = canvas.getContext('2d');
    const STORAGE_KEY = 'ag_sgd_runs_v1';
    let runs = parseInt(localStorage.getItem(STORAGE_KEY) || '42', 10);
    if (runsEl) runsEl.textContent = `${runs} runs`;

    let points = [];
    let particles = [];
    const targetLen = 58;
    let cursor = 0;
    let seed = Math.random() * 100;
    let loop = null;

    function spawnBurst(x, y) {
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.6 + Math.random() * 2.2;
        particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.4,
          life: 1,
          size: 1.5 + Math.random() * 2.2,
          color: i % 3 === 0 ? palette.accent3 : palette.accent
        });
      }
    }

    function generateCurve() {
      points = [];
      const base = 0.88 + Math.random() * 0.1;
      for (let i = 0; i < targetLen; i++) {
        const t = i / (targetLen - 1);
        const decay = Math.exp(-3.4 * t);
        const ripple = Math.sin(i * 0.65 + seed) * 0.05 * (1 - t * 0.82);
        const noise = (Math.random() - 0.5) * 0.045 * (1 - t * 0.78);
        const val = Math.max(0.012, base * decay + ripple + noise + 0.012);
        points.push(Math.min(0.98, val));
      }
      cursor = 2;
      const cw = loop ? loop.getWidth() : 260;
      spawnBurst((cw || 260) * 0.25, 34);
    }

    function draw(w, h) {
      ctx.clearRect(0, 0, w, h);

      const padX = 14, padY = 14;
      const plotW = w - padX * 2;
      const plotH = h - padY * 2;

      const { accent, accent2, accent3, line2 } = palette;

      // Baseline axis
      ctx.strokeStyle = line2;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(padX, h - padY);
      ctx.lineTo(w - padX, h - padY);
      ctx.stroke();
      ctx.setLineDash([]);

      const count = Math.min(points.length, Math.floor(cursor));
      if (count > 1) {
        // Area fill
        const grad = ctx.createLinearGradient(0, padY, 0, h - padY);
        grad.addColorStop(0, accent + '38');
        grad.addColorStop(1, accent + '00');

        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const x = padX + (i / (points.length - 1)) * plotW;
          const y = h - padY - points[i] * plotH;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const lastX = padX + ((count - 1) / (points.length - 1)) * plotW;
        ctx.lineTo(lastX, h - padY);
        ctx.lineTo(padX, h - padY);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Stroke curve
        const lineGrad = ctx.createLinearGradient(padX, 0, w - padX, 0);
        lineGrad.addColorStop(0, accent2);
        lineGrad.addColorStop(0.55, accent);
        lineGrad.addColorStop(1, accent3);

        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const x = padX + (i / (points.length - 1)) * plotW;
          const y = h - padY - points[i] * plotH;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Active descent head
        const headLoss = points[count - 1];
        const hy = h - padY - headLoss * plotH;
        ctx.fillStyle = accent3;
        ctx.beginPath();
        ctx.arc(lastX, hy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accent3 + '44';
        ctx.beginPath();
        ctx.arc(lastX, hy, 9, 0, Math.PI * 2);
        ctx.fill();

        if (lossEl) lossEl.textContent = `loss: ${headLoss.toFixed(4)}`;
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life -= 0.024;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      if (cursor < points.length) {
        cursor += 0.55;
      }

      // Pause rAF once convergence curve & burst particles settle
      return cursor < points.length || particles.length > 0;
    }

    generateCurve();
    loop = createCanvasLoop(canvas, ctx, draw);

    widget.addEventListener('click', () => {
      runs++;
      localStorage.setItem(STORAGE_KEY, String(runs));
      if (runsEl) runsEl.textContent = `${runs} runs`;
      seed = Math.random() * 100;
      generateCurve();
      loop.kick();
    });
  }

  /* ------------------------------------------------------------------------
     2. INTERACTIVE TSP / MULTI-VEHICLE VRP ROUTE OPTIMIZER
     ------------------------------------------------------------------------ */
  function createVrpOptimizer(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');

    const isMini = canvasId === 'csVrpCanvas';
    const fleetColors = () => [palette.accent, palette.accent2, palette.accent3];

    let stops = [];
    let routes = [];
    let algo = '2opt';
    let vehicles = isMini ? 2 : 1;
    let baselineDist = 0;
    let iterations = 0;
    let solveMs = 0;
    let pulseT = 0;
    let animTimer = null;
    let loop = null;

    const presets = {
      bengaluru: [
        { x: 0.50, y: 0.50, depot: true, label: 'HUB' },
        { x: 0.22, y: 0.24, label: 'YPR' },
        { x: 0.35, y: 0.16, label: 'HBL' },
        { x: 0.68, y: 0.20, label: 'WFD' },
        { x: 0.82, y: 0.36, label: 'MRH' },
        { x: 0.78, y: 0.64, label: 'EC1' },
        { x: 0.61, y: 0.79, label: 'HSR' },
        { x: 0.44, y: 0.83, label: 'BTM' },
        { x: 0.24, y: 0.70, label: 'JPN' },
        { x: 0.16, y: 0.48, label: 'RRN' },
        { x: 0.38, y: 0.36, label: 'MG' },
        { x: 0.63, y: 0.45, label: 'IND' },
        { x: 0.53, y: 0.66, label: 'KRM' }
      ],
      clusters: [
        { x: 0.50, y: 0.52, depot: true, label: 'HUB' },
        { x: 0.18, y: 0.25 }, { x: 0.26, y: 0.20 }, { x: 0.22, y: 0.35 }, { x: 0.13, y: 0.33 },
        { x: 0.76, y: 0.22 }, { x: 0.84, y: 0.29 }, { x: 0.74, y: 0.36 }, { x: 0.86, y: 0.17 },
        { x: 0.24, y: 0.75 }, { x: 0.33, y: 0.82 }, { x: 0.17, y: 0.84 },
        { x: 0.72, y: 0.76 }, { x: 0.81, y: 0.70 }, { x: 0.76, y: 0.85 }
      ]
    };

    function dist(a, b) {
      const dx = (a.x - b.x) * 42;
      const dy = (a.y - b.y) * 28;
      return Math.hypot(dx, dy);
    }

    function tourLen(order) {
      if (order.length < 2) return 0;
      let d = 0;
      for (let i = 0; i < order.length - 1; i++) {
        d += dist(stops[order[i]], stops[order[i + 1]]);
      }
      d += dist(stops[order[order.length - 1]], stops[order[0]]);
      return d;
    }

    function totalFleetDist(routeList) {
      return routeList.reduce((sum, r) => sum + tourLen(r), 0);
    }

    function partitionByAngle(k) {
      if (k <= 1 || stops.length <= 2) {
        return [stops.map((_, i) => i)];
      }
      const depot = stops[0];
      const clients = [];
      for (let i = 1; i < stops.length; i++) {
        const ang = Math.atan2(stops[i].y - depot.y, stops[i].x - depot.x);
        clients.push({ idx: i, ang });
      }
      clients.sort((a, b) => a.ang - b.ang);
      const buckets = Array.from({ length: k }, () => [0]);
      const chunk = Math.ceil(clients.length / k);
      clients.forEach((c, i) => {
        const b = Math.min(k - 1, Math.floor(i / chunk));
        buckets[b].push(c.idx);
      });
      return buckets.filter(b => b.length > 1);
    }

    function nearestNeighbor(indices) {
      const remaining = indices.slice(1);
      const path = [indices[0]];
      while (remaining.length > 0) {
        const last = stops[path[path.length - 1]];
        let bestIdx = 0;
        let bestD = Infinity;
        for (let i = 0; i < remaining.length; i++) {
          const d = dist(last, stops[remaining[i]]);
          if (d < bestD) { bestD = d; bestIdx = i; }
        }
        path.push(remaining.splice(bestIdx, 1)[0]);
      }
      return path;
    }

    function twoOpt(path) {
      let best = path.slice();
      let improved = true;
      let iter = 0;
      while (improved && iter < 400) {
        improved = false;
        for (let i = 1; i < best.length - 1; i++) {
          for (let j = i + 1; j < best.length; j++) {
            iter++;
            const candidate = best.slice(0, i).concat(best.slice(i, j + 1).reverse(), best.slice(j + 1));
            if (tourLen(candidate) + 1e-6 < tourLen(best)) {
              best = candidate;
              improved = true;
            }
          }
        }
      }
      iterations += iter;
      return best;
    }

    function simulatedAnnealing(path) {
      if (path.length < 4) return path.slice();
      let curr = nearestNeighbor(path);
      let currD = tourLen(curr);
      let best = curr.slice();
      let bestD = currD;
      let T = 18.0;
      const cooling = 0.992;
      let iter = 0;
      while (T > 0.05 && iter < 1200) {
        iter++;
        const i = 1 + Math.floor(Math.random() * (curr.length - 1));
        const j = 1 + Math.floor(Math.random() * (curr.length - 1));
        if (i === j) continue;
        const lo = Math.min(i, j);
        const hi = Math.max(i, j);
        const next = curr.slice(0, lo).concat(curr.slice(lo, hi + 1).reverse(), curr.slice(hi + 1));
        const nextD = tourLen(next);
        const delta = nextD - currD;
        if (delta < 0 || Math.random() < Math.exp(-delta / T)) {
          curr = next;
          currD = nextD;
          if (currD < bestD) { best = curr.slice(); bestD = currD; }
        }
        T *= cooling;
      }
      iterations += iter;
      return best;
    }

    function updateTelemetry() {
      if (isMini) return;
      const d = totalFleetDist(routes);
      const savedPct = baselineDist > 0 ? Math.max(0, ((baselineDist - d) / baselineDist) * 100) : 0;
      const co2Kg = Math.max(0, (baselineDist - d) * 0.21);

      const elDist = document.getElementById('vrpDist');
      const elSave = document.getElementById('vrpSaved');
      const elCo2 = document.getElementById('vrpCo2');
      const elMeta = document.getElementById('vrpMeta');
      if (elDist) elDist.textContent = `${d.toFixed(1)} km`;
      if (elSave) elSave.textContent = `-${savedPct.toFixed(1)}%`;
      if (elCo2) elCo2.textContent = `${co2Kg.toFixed(1)} kg`;
      if (elMeta) elMeta.textContent = `${iterations} · ${solveMs.toFixed(1)}ms`;
    }

    function computeBaseline() {
      const naive = partitionByAngle(1);
      baselineDist = totalFleetDist(naive);
    }

    function solve() {
      if (animTimer) { clearTimeout(animTimer); animTimer = null; }
      const t0 = performance.now();
      iterations = 0;
      computeBaseline();

      const buckets = partitionByAngle(vehicles);
      if (algo === 'nn') {
        routes = buckets.map(b => {
          iterations += b.length;
          return nearestNeighbor(b);
        });
      } else if (algo === '2opt') {
        routes = buckets.map(b => nearestNeighbor(b));
        animTimer = setTimeout(() => {
          routes = buckets.map(b => twoOpt(nearestNeighbor(b)));
          solveMs = Math.max(0.4, performance.now() - t0);
          updateTelemetry();
          loop?.kick();
        }, 160);
      } else {
        routes = buckets.map(b => simulatedAnnealing(b));
      }
      solveMs = Math.max(0.3, performance.now() - t0);
      updateTelemetry();
      loop?.kick();
    }

    function loadPreset(name) {
      if (name === 'random') {
        stops = [{ x: 0.5, y: 0.5, depot: true, label: 'HUB' }];
        for (let i = 0; i < 14; i++) {
          stops.push({
            x: 0.1 + Math.random() * 0.8,
            y: 0.14 + Math.random() * 0.72
          });
        }
      } else {
        stops = presets[name].map(s => ({ ...s }));
      }
      solve();
    }

    function render(w, h) {
      ctx.clearRect(0, 0, w, h);

      // Clean subtle Cartesian hairline grid (replaces dot-grid overlay)
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = 36; gx < w; gx += 44) {
        ctx.moveTo(gx, 0); ctx.lineTo(gx, h);
      }
      for (let gy = 36; gy < h; gy += 44) {
        ctx.moveTo(0, gy); ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Faint naive order underlay
      ctx.strokeStyle = palette.line;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      stops.forEach((s, i) => {
        const sx = s.x * w, sy = s.y * h;
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      const cols = fleetColors();
      const { ink, ink3, bg, accent3 } = palette;

      // Draw routes
      routes.forEach((route, rIdx) => {
        if (route.length < 2) return;
        const color = cols[rIdx % cols.length];

        // Glow pass
        ctx.strokeStyle = color + '2e';
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        route.forEach((idx, i) => {
          const p = stops[idx];
          if (!p) return;
          if (i === 0) ctx.moveTo(p.x * w, p.y * h);
          else ctx.lineTo(p.x * w, p.y * h);
        });
        ctx.closePath();
        ctx.stroke();

        // Crisp edge pass
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        route.forEach((idx, i) => {
          const p = stops[idx];
          if (!p) return;
          if (i === 0) ctx.moveTo(p.x * w, p.y * h);
          else ctx.lineTo(p.x * w, p.y * h);
        });
        ctx.closePath();
        ctx.stroke();

        // Moving courier telemetry packet
        const segCount = route.length;
        const progress = (pulseT * (0.14 + rIdx * 0.02)) % 1;
        const segFloat = progress * segCount;
        const segIdx = Math.floor(segFloat);
        const localT = segFloat - segIdx;
        const pA = stops[route[segIdx]];
        const pB = stops[route[(segIdx + 1) % segCount]];
        if (pA && pB) {
          const px = (pA.x + (pB.x - pA.x) * localT) * w;
          const py = (pA.y + (pB.y - pA.y) * localT) * h;
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(px, py, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      // Draw stops
      ctx.font = '500 9.5px "IBM Plex Mono", monospace';
      stops.forEach((s) => {
        const sx = s.x * w;
        const sy = s.y * h;
        if (s.depot) {
          ctx.fillStyle = accent3;
          ctx.beginPath();
          ctx.arc(sx, sy, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = ink;
          ctx.fillText('DEPOT', sx + 11, sy - 9);
        } else {
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(sx, sy, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          if (s.label && !isMini) {
            ctx.fillStyle = ink3;
            ctx.fillText(s.label, sx + 8, sy + 3);
          }
        }
      });

      pulseT += 0.016;
      return true;
    }

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = Math.min(0.95, Math.max(0.05, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(0.92, Math.max(0.08, (e.clientY - rect.top) / rect.height));
      let removed = false;
      for (let i = 1; i < stops.length; i++) {
        if (Math.hypot((stops[i].x - nx) * rect.width, (stops[i].y - ny) * rect.height) < 16) {
          stops.splice(i, 1);
          removed = true;
          break;
        }
      }
      if (!removed && stops.length < 28) {
        stops.push({ x: nx, y: ny });
      }
      solve();
    });

    loadPreset('bengaluru');
    loop = createCanvasLoop(canvas, ctx, render);

    return {
      setAlgo(a) { algo = a; solve(); },
      setVehicles(v) { vehicles = v; solve(); },
      setPreset(p) { loadPreset(p); },
      rerun() { solve(); }
    };
  }

  /* ------------------------------------------------------------------------
     3. CASE STUDY ANIMATED VISUAL STAGES
     ------------------------------------------------------------------------ */
  function initCaseStages() {
    const monoFont = () => getComputedStyle(document.documentElement).getPropertyValue('--mono-font').trim() || '"IBM Plex Mono", monospace';

    // 01: Smart Logistics: Route Topology & Demand Signal (calm hairline figure)
    const c1 = document.getElementById('stageLogistics');
    if (c1) {
      const ctx = c1.getContext('2d');
      let t = 0;
      const nodes = [
        { x: 0.14, y: 0.56, id: 'D0' }, { x: 0.28, y: 0.28, id: 'N1' },
        { x: 0.43, y: 0.62, id: 'N2' }, { x: 0.57, y: 0.26, id: 'N3' },
        { x: 0.72, y: 0.54, id: 'N4' }, { x: 0.86, y: 0.32, id: 'N5' }
      ];
      createCanvasLoop(c1, ctx, (w, h) => {
        ctx.clearRect(0, 0, w, h);
        const { accent, accent2, accent3, ink3, line, bg } = palette;

        // Subtle horizontal drafting rules
        ctx.strokeStyle = line;
        ctx.lineWidth = 1;
        ctx.beginPath();
        [0.25, 0.5, 0.75].forEach(r => { ctx.moveTo(28, h * r); ctx.lineTo(w - 28, h * r); });
        ctx.stroke();

        // LSTM demand baseline wave (restrained accent2)
        ctx.beginPath();
        for (let x = 28; x <= w - 28; x += 6) {
          const xn = (x - 28) / Math.max(1, w - 56);
          const y = h * 0.76 - Math.sin(xn * 9.2 - t * 1.1) * 10 - Math.cos(xn * 4.4 + t * 0.45) * 6;
          if (x === 28) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = accent2;
        ctx.globalAlpha = 0.48;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Optimal route polyline
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        nodes.forEach((n, i) => i === 0 ? ctx.moveTo(n.x * w, n.y * h) : ctx.lineTo(n.x * w, n.y * h));
        ctx.stroke();

        // Active vehicle marker (clean solid square, no glowing halo)
        const p = (t * 0.22) % 1;
        const sf = p * (nodes.length - 1);
        const si = Math.floor(sf), lt = sf - si;
        const a = nodes[si], b = nodes[si + 1];
        if (a && b) {
          const px = (a.x + (b.x - a.x) * lt) * w;
          const py = (a.y + (b.y - a.y) * lt) * h;
          ctx.fillStyle = accent3;
          ctx.fillRect(px - 3.5, py - 3.5, 7, 7);
        }

        // Clean technical vertices + labels
        ctx.font = `500 9.5px ${monoFont()}`;
        nodes.forEach((n, i) => {
          const nx = n.x * w, ny = n.y * h;
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(nx, ny, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = i === 0 ? accent3 : accent;
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.fillStyle = ink3;
          ctx.fillText(n.id, nx - 6, ny + (ny < h * 0.45 ? -10 : 16));
        });

        ctx.fillStyle = ink3;
        ctx.fillText('DEMAND ENVELOPE · ROUTE GRAPH', 28, h - 14);
        t += 0.016;
        return true;
      });
    }

    // 02: Agriculture ML: Random Forest Feature Importance (flat journal bar chart)
    const c2 = document.getElementById('stageAgri');
    if (c2) {
      const ctx = c2.getContext('2d');
      const features = [
        { k: 'Rainfall (mm)', v: 0.34 },
        { k: 'Soil N-P-K', v: 0.24 },
        { k: 'Temperature', v: 0.19 },
        { k: 'Humidity %', v: 0.13 },
        { k: 'Crop Area', v: 0.10 }
      ];
      createCanvasLoop(c2, ctx, (w, h) => {
        ctx.clearRect(0, 0, w, h);
        const { accent, accent2, ink3, ink, line, line2 } = palette;
        const padX = Math.max(28, w * 0.09);
        const labelW = 104;
        const bx = padX + labelW;
        const barMaxW = Math.min(w - bx - padX - 48, 440);
        const topY = 44;
        const rowGap = 27;

        ctx.font = `500 10px ${monoFont()}`;
        ctx.fillStyle = ink3;
        ctx.fillText('NORMALIZED FEATURE IMPORTANCE (Σ = 1.00)', padX, 24);

        // Baseline axis
        ctx.strokeStyle = line2;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx, topY - 6);
        ctx.lineTo(bx, topY + features.length * rowGap - 10);
        ctx.stroke();

        features.forEach((f, i) => {
          const y = topY + i * rowGap;
          ctx.fillStyle = ink3;
          ctx.fillText(f.k, padX, y + 10);

          ctx.fillStyle = line;
          ctx.fillRect(bx, y + 2, barMaxW, 9);

          ctx.fillStyle = i === 0 ? accent : accent2;
          ctx.fillRect(bx, y + 2, barMaxW * (f.v / 0.38), 9);

          ctx.fillStyle = ink;
          ctx.fillText(f.v.toFixed(2), bx + barMaxW + 10, y + 10);
        });

        return false;
      });
    }

    // 03: Skin Cancer AI: Labeled ROC Curve + Spatial Patch Matrix (publication figure)
    const c3 = document.getElementById('stageCancer');
    if (c3) {
      const ctx = c3.getContext('2d');
      createCanvasLoop(c3, ctx, (w, h) => {
        ctx.clearRect(0, 0, w, h);
        const { accent, accent2, accentSoft, ink, ink3, line, line2 } = palette;

        const totalW = Math.min(w - 56, 520);
        const startX = (w - totalW) / 2;

        // Left: 8x8 dermoscopic ROI patch matrix (clean architectural spacing)
        const cell = 13, gap = 2, cols = 8, rows = 8;
        const gridW = cols * (cell + gap) - gap;
        const gx = startX + 12;
        const gy = (h - gridW) / 2;
        ctx.font = `500 9.5px ${monoFont()}`;
        ctx.fillStyle = ink3;
        ctx.fillText('ROI PATCH · 8×8', gx, gy - 10);

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const d = Math.hypot(c - 3.5, r - 3.5);
            if (d < 1.9) {
              ctx.fillStyle = accent;
              ctx.globalAlpha = 0.72;
            } else if (d < 3.1) {
              ctx.fillStyle = accent2;
              ctx.globalAlpha = 0.42;
            } else {
              ctx.fillStyle = line;
              ctx.globalAlpha = 1;
            }
            ctx.fillRect(gx + c * (cell + gap), gy + r * (cell + gap), cell, cell);
          }
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = line2;
        ctx.lineWidth = 1;
        ctx.strokeRect(gx - 4, gy - 4, gridW + 8, gridW + 8);

        // Right: Publication-grade ROC curve with labeled axes
        const sz = Math.min(132, totalW - gridW - 96);
        if (sz > 76) {
          const rx = startX + totalW - sz - 12;
          const ry = (h - sz) / 2;

          ctx.fillStyle = ink3;
          ctx.fillText('ROC · TPR vs FPR', rx, ry - 10);

          // Axes
          ctx.strokeStyle = line2;
          ctx.lineWidth = 1;
          ctx.strokeRect(rx, ry, sz, sz);

          // Diagonal random baseline
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(rx, ry + sz);
          ctx.lineTo(rx + sz, ry);
          ctx.stroke();
          ctx.setLineDash([]);

          // Area under curve
          ctx.beginPath();
          ctx.moveTo(rx, ry + sz);
          for (let i = 0; i <= 32; i++) {
            const fpr = i / 32;
            const tpr = 1 - Math.pow(1 - fpr, 4.4);
            ctx.lineTo(rx + fpr * sz, ry + (1 - tpr) * sz);
          }
          ctx.lineTo(rx + sz, ry + sz);
          ctx.closePath();
          ctx.fillStyle = accent + '1c';
          ctx.fill();

          // ROC curve line
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= 32; i++) {
            const fpr = i / 32;
            const tpr = 1 - Math.pow(1 - fpr, 4.4);
            const px = rx + fpr * sz;
            const py = ry + (1 - tpr) * sz;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();

          ctx.fillStyle = ink3;
          ctx.fillText('0.0', rx - 4, ry + sz + 13);
          ctx.fillText('1.0 FPR', rx + sz - 38, ry + sz + 13);
          ctx.fillText('1.0', rx - 24, ry + 7);
          ctx.fillStyle = ink;
          ctx.fillText('AUC ~0.81', rx + sz - 58, ry + sz - 12);
        }

        return false;
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. 16×16 NEURAL SKETCHPAD, 8×8 TENSOR HEATMAP & PATTERN WALL
     ------------------------------------------------------------------------ */
  function initNeuralLab() {
    const padCanvas = document.getElementById('pixelPadCanvas');
    const heatmapEl = document.getElementById('tensorHeatmap');
    const probsEl = document.getElementById('probBars');
    const symEl = document.getElementById('statSymmetry');
    const entEl = document.getElementById('statEntropy');
    const actEl = document.getElementById('statActive');
    const wallEl = document.getElementById('patternWall');
    if (!padCanvas) return;

    const N = 16;
    const ctx = padCanvas.getContext('2d');
    let grid = new Array(N * N).fill(null);
    let history = [];
    let currentColor = '#4ea8de';
    let mirror = false;
    let isDrawing = false;

    const swatches = [
      { color: '#4ea8de', name: 'Signal Cobalt' },
      { color: '#e08a5a', name: 'Terracotta' },
      { color: '#58b5a7', name: 'Mineral Teal' },
      { color: '#e0a93e', name: 'Signal Amber' },
      { color: '#d96b78', name: 'Muted Rose' },
      { color: '#eef1f6', name: 'Chalk' },
      { color: null, name: 'Eraser' }
    ];

    const protos = [
      { name: 'Ring / 0', fn: (x, y) => Math.abs(Math.hypot(x - 7.5, y - 7.5) - 5.1) < 1.55 },
      { name: 'Cross / +', fn: (x, y) => (Math.abs(x - 7.5) < 1.3 && y >= 2 && y <= 13) || (Math.abs(y - 7.5) < 1.3 && x >= 2 && x <= 13) },
      { name: 'Slash /', fn: (x, y) => Math.abs((15 - x) - y) < 1.7 && x >= 1 && x <= 14 },
      { name: 'Wave / ~', fn: (x, y) => Math.abs(y - (7.5 + Math.sin(x * 0.52) * 3.8)) < 1.5 },
      { name: 'Arrow / →', fn: (x, y) => (Math.abs(y - 7.5) < 1.2 && x >= 2 && x <= 13) || (x >= 8 && Math.abs(Math.abs(y - 7.5) - (13 - x)) < 1.3) },
      { name: 'Node / □', fn: (x, y) => ((x === 3 || x === 12) && y >= 3 && y <= 12) || ((y === 3 || y === 12) && x >= 3 && x <= 12) }
    ].map(p => {
      const vec = new Array(N * N).fill(0);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) vec[y * N + x] = p.fn(x, y) ? 1 : 0;
      return { name: p.name, vec };
    });

    const hCells = [];
    if (heatmapEl) {
      heatmapEl.innerHTML = '';
      for (let i = 0; i < 64; i++) {
        const div = document.createElement('div');
        div.className = 't-cell';
        heatmapEl.appendChild(div);
        hCells.push(div);
      }
    }

    const swatchRow = document.getElementById('swatchRow');
    if (swatchRow) {
      swatches.forEach((sw, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swatch' + (i === 0 ? ' active' : '') + (sw.color === null ? ' eraser' : '');
        if (sw.color) btn.style.background = sw.color;
        btn.title = sw.name;
        btn.setAttribute('aria-label', sw.name);
        btn.addEventListener('click', () => {
          currentColor = sw.color;
          swatchRow.querySelectorAll('.swatch').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        });
        swatchRow.appendChild(btn);
      });
    }

    function drawPad() {
      const px = padCanvas.width / N;
      ctx.clearRect(0, 0, padCanvas.width, padCanvas.height);

      ctx.strokeStyle = palette.line;
      ctx.lineWidth = 1;
      for (let i = 0; i <= N; i++) {
        ctx.beginPath();
        ctx.moveTo(i * px, 0); ctx.lineTo(i * px, padCanvas.height);
        ctx.moveTo(0, i * px); ctx.lineTo(padCanvas.width, i * px);
        ctx.stroke();
      }

      if (mirror) {
        ctx.strokeStyle = palette.accent + '66';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(padCanvas.width / 2, 0);
        ctx.lineTo(padCanvas.width / 2, padCanvas.height);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const col = grid[y * N + x];
          if (col) {
            ctx.fillStyle = col;
            ctx.fillRect(x * px + 1, y * px + 1, px - 2, px - 2);
          }
        }
      }
      updateInspector();
    }

    function updateInspector() {
      let activeCount = 0;
      let symMatches = 0;
      let symPairs = 0;

      for (let hy = 0; hy < 8; hy++) {
        for (let hx = 0; hx < 8; hx++) {
          let sum = 0;
          for (let dy = 0; dy < 2; dy++) {
            for (let dx = 0; dx < 2; dx++) {
              const v = grid[(hy * 2 + dy) * N + (hx * 2 + dx)] ? 1 : 0;
              sum += v;
            }
          }
          const avg = sum / 4;
          const cell = hCells[hy * 8 + hx];
          if (cell) {
            cell.style.background = avg > 0
              ? `rgba(56, 189, 248, ${0.15 + avg * 0.85})`
              : palette.surface2;
          }
        }
      }

      const bin = grid.map(v => v ? 1 : 0);
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          if (bin[y * N + x]) activeCount++;
          if (x < N / 2) {
            symPairs++;
            if (bin[y * N + x] === bin[y * N + (N - 1 - x)]) symMatches++;
          }
        }
      }

      const pOn = activeCount / (N * N);
      const entropy = (pOn === 0 || pOn === 1) ? 0 : -(pOn * Math.log2(pOn) + (1 - pOn) * Math.log2(1 - pOn));
      const symPct = symPairs > 0 ? Math.round((symMatches / symPairs) * 100) : 100;

      if (actEl) actEl.textContent = `${activeCount}/256`;
      if (symEl) symEl.textContent = `${symPct}%`;
      if (entEl) entEl.textContent = `${entropy.toFixed(2)} b`;

      const normA = Math.sqrt(activeCount) || 1;
      const sims = protos.map(p => {
        let dot = 0, normB2 = 0;
        for (let i = 0; i < N * N; i++) {
          dot += bin[i] * p.vec[i];
          normB2 += p.vec[i];
        }
        const cos = activeCount === 0 ? 0 : dot / (normA * Math.sqrt(normB2));
        return { name: p.name, cos };
      });

      const temp = 6.5;
      const exps = sims.map(s => Math.exp(s.cos * temp));
      const sumExp = exps.reduce((a, b) => a + b, 0) || 1;
      const ranked = sims.map((s, i) => ({
        name: s.name,
        prob: activeCount === 0 ? (100 / sims.length) : (exps[i] / sumExp) * 100
      })).sort((a, b) => b.prob - a.prob);

      if (probsEl) {
        probsEl.innerHTML = ranked.map((r, i) => `
          <div class="prob-row ${i === 0 && activeCount > 0 ? 'top' : ''}">
            <span>${r.name}</span>
            <div class="prob-track"><div class="prob-fill" style="width:${r.prob.toFixed(1)}%"></div></div>
            <span style="text-align:right">${r.prob.toFixed(0)}%</span>
          </div>
        `).join('');
      }
    }

    function paintAt(e) {
      const rect = padCanvas.getBoundingClientRect();
      const x = Math.floor(((e.clientX - rect.left) / rect.width) * N);
      const y = Math.floor(((e.clientY - rect.top) / rect.height) * N);
      if (x < 0 || x >= N || y < 0 || y >= N) return;
      grid[y * N + x] = currentColor;
      if (mirror) {
        grid[y * N + (N - 1 - x)] = currentColor;
      }
      drawPad();
    }

    padCanvas.addEventListener('pointerdown', (e) => {
      history.push(grid.slice());
      if (history.length > 20) history.shift();
      isDrawing = true;
      padCanvas.setPointerCapture(e.pointerId);
      paintAt(e);
    });
    padCanvas.addEventListener('pointermove', (e) => { if (isDrawing) paintAt(e); });
    padCanvas.addEventListener('pointerup', () => { isDrawing = false; });

    function loadSample(idx) {
      history.push(grid.slice());
      const p = protos[idx % protos.length];
      const colors = ['#4ea8de', '#e08a5a', '#58b5a7', '#e0a93e', '#d96b78', '#4ea8de'];
      const col = colors[idx % colors.length];
      grid = p.vec.map(v => v ? col : null);
      drawPad();
    }

    let sampleIdx = 0;
    document.getElementById('padSampleBtn')?.addEventListener('click', () => {
      loadSample(sampleIdx++);
    });
    document.getElementById('padUndoBtn')?.addEventListener('click', () => {
      if (history.length > 0) { grid = history.pop(); drawPad(); }
    });
    document.getElementById('padClearBtn')?.addEventListener('click', () => {
      history.push(grid.slice());
      grid = new Array(N * N).fill(null);
      drawPad();
    });
    const mirrorBtn = document.getElementById('padMirrorBtn');
    mirrorBtn?.addEventListener('click', () => {
      mirror = !mirror;
      mirrorBtn.classList.toggle('active', mirror);
      mirrorBtn.textContent = mirror ? 'Symmetry: ON' : 'Symmetry: OFF';
      drawPad();
    });

    const WALL_KEY = 'ag_pattern_wall_v1';
    const curatedWall = [
      { name: 'Kolam Node', author: 'Preset', grid: protos[1].vec.map((v, i) => (v || protos[5].vec[i]) ? '#4ea8de' : null) },
      { name: 'Sine Wave', author: 'Preset', grid: protos[3].vec.map(v => v ? '#58b5a7' : null) },
      { name: 'LSTM Ring', author: 'Preset', grid: protos[0].vec.map(v => v ? '#e08a5a' : null) },
      { name: 'Vector →', author: 'Preset', grid: protos[4].vec.map(v => v ? '#e0a93e' : null) }
    ];

    function getWall() {
      try {
        const saved = JSON.parse(localStorage.getItem(WALL_KEY) || '[]');
        if (Array.isArray(saved) && saved.length > 0) return [...saved, ...curatedWall];
      } catch (_) {}
      return curatedWall;
    }

    function renderWall() {
      if (!wallEl) return;
      wallEl.innerHTML = '';
      getWall().slice(0, 8).forEach(item => {
        const tile = document.createElement('div');
        tile.className = 'pattern-tile';
        tile.title = 'Click to load into sketchpad';
        const c = document.createElement('canvas');
        c.width = 64; c.height = 64;
        const cctx = c.getContext('2d');
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const col = item.grid[y * N + x];
            if (col) {
              cctx.fillStyle = col;
              cctx.fillRect(x * 4, y * 4, 4, 4);
            }
          }
        }
        const meta = document.createElement('div');
        meta.className = 'pattern-tile-meta';
        meta.innerHTML = `<span>${item.name}</span><span style="color:var(--accent)">↗</span>`;
        tile.appendChild(c);
        tile.appendChild(meta);
        tile.addEventListener('click', () => {
          history.push(grid.slice());
          grid = item.grid.slice();
          drawPad();
          window.agToast?.(`Loaded "${item.name}" into tensor sketchpad`);
        });
        wallEl.appendChild(tile);
      });
    }

    document.getElementById('padPinBtn')?.addEventListener('click', () => {
      if (!grid.some(Boolean)) {
        window.agToast?.('Draw a pattern before pinning it!');
        return;
      }
      const nameInput = document.getElementById('padPatternName');
      const label = (nameInput?.value || '').trim().slice(0, 18) || `Glyph #${Math.floor(Math.random() * 90 + 10)}`;
      try {
        const existing = JSON.parse(localStorage.getItem(WALL_KEY) || '[]');
        existing.unshift({ name: label, author: 'You', grid: grid.slice() });
        localStorage.setItem(WALL_KEY, JSON.stringify(existing.slice(0, 8)));
        if (nameInput) nameInput.value = '';
        renderWall();
        window.agToast?.(`Pinned "${label}" to local pattern wall`);
      } catch (_) {}
    });

    onThemeChange(drawPad);
    loadSample(0);
    renderWall();
  }

  /* ------------------------------------------------------------------------
     5. TECHNICAL FIGURES & RESEARCH SCHEMATICS (No generative AI clichés)
     ------------------------------------------------------------------------ */
  function initArtifactCanvas() {
    const canvas = document.getElementById('artifactCanvas');
    const labelEl = document.getElementById('artifactLabel');
    const regenBtn = document.getElementById('artifactShuffleBtn');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const monoFont = () => getComputedStyle(document.documentElement).getPropertyValue('--mono-font').trim() || '"IBM Plex Mono", monospace';

    let mode = 'tour';
    let seed = 14;

    const rand = (n) => {
      const x = Math.sin(seed * 73.13 + n * 19.37) * 43758.5453;
      return x - Math.floor(x);
    };

    function buildTourData() {
      const n = 14;
      const pts = Array.from({ length: n }, (_, i) => ({
        x: 0.08 + rand(i * 2 + 1) * 0.84,
        y: 0.14 + rand(i * 2 + 2) * 0.72,
        id: i
      }));
      // Nearest neighbor + 2-opt
      const used = new Array(n).fill(false);
      const tour = [0];
      used[0] = true;
      for (let s = 1; s < n; s++) {
        const last = pts[tour[tour.length - 1]];
        let best = -1, bestD = Infinity;
        for (let j = 0; j < n; j++) {
          if (used[j]) continue;
          const d = Math.hypot(pts[j].x - last.x, pts[j].y - last.y);
          if (d < bestD) { bestD = d; best = j; }
        }
        used[best] = true;
        tour.push(best);
      }
      const dist = (i, j) => Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      const lenOf = (arr) => arr.reduce((sum, v, i) => sum + dist(v, arr[(i + 1) % arr.length]), 0);
      const nnLen = lenOf(tour);
      let improved = true;
      while (improved) {
        improved = false;
        for (let i = 1; i < n - 1; i++) {
          for (let j = i + 1; j < n; j++) {
            const gain = (dist(tour[i - 1], tour[j]) + dist(tour[i], tour[(j + 1) % n]))
                       - (dist(tour[i - 1], tour[i]) + dist(tour[j], tour[(j + 1) % n]));
            if (gain < -1e-6) {
              const rev = tour.slice(i, j + 1).reverse();
              tour.splice(i, j - i + 1, ...rev);
              improved = true;
            }
          }
        }
      }
      // Convex hull (Andrew monotone chain)
      const sorted = pts.slice().sort((a, b) => a.x === b.x ? a.y - b.y : a.x - b.x);
      const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
      const lower = [];
      for (const p of sorted) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
      const upper = [];
      for (let i = sorted.length - 1; i >= 0; i--) { const p = sorted[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
      const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
      return { pts, tour, hull, optLen: lenOf(tour), nnLen };
    }

    function draw(w, h) {
      ctx.clearRect(0, 0, w, h);
      const { accent, accent2, accent3, ink, ink3, line, line2, bg } = palette;
      const font = monoFont();

      if (mode === 'tour') {
        const data = buildTourData();
        const padL = 44, padR = 28, padT = 26, padB = 34;
        const pw = w - padL - padR, ph = h - padT - padB;
        const tx = (x) => padL + x * pw;
        const ty = (y) => padT + y * ph;

        // Coordinate gridlines
        ctx.strokeStyle = line;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= 4; i++) {
          const gx = padL + (pw / 4) * i;
          const gy = padT + (ph / 4) * i;
          ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + ph);
          ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy);
        }
        ctx.stroke();

        // Outer frame
        ctx.strokeStyle = line2;
        ctx.strokeRect(padL, padT, pw, ph);

        // Convex hull (dashed neutral)
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = accent2;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        data.hull.forEach((p, i) => i === 0 ? ctx.moveTo(tx(p.x), ty(p.y)) : ctx.lineTo(tx(p.x), ty(p.y)));
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);

        // Optimal 2-opt tour
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        data.tour.forEach((idx, i) => {
          const p = data.pts[idx];
          if (i === 0) ctx.moveTo(tx(p.x), ty(p.y)); else ctx.lineTo(tx(p.x), ty(p.y));
        });
        ctx.closePath();
        ctx.stroke();

        // Numbered vertices
        ctx.font = `500 9px ${font}`;
        data.pts.forEach((p, i) => {
          const px = tx(p.x), py = ty(p.y);
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = i === 0 ? accent3 : ink;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.fillStyle = ink3;
          ctx.fillText(String(i).padStart(2, '0'), px + 6, py - 5);
        });

        // Axis ticks & delta summary
        ctx.fillStyle = ink3;
        ctx.fillText('0.0', padL, h - 14);
        ctx.fillText('1.0 (X)', w - padR - 42, h - 14);
        ctx.fillText('Y', 18, padT + 8);
        const savedPct = ((data.nnLen - data.optLen) / Math.max(0.01, data.nnLen)) * 100;
        ctx.fillStyle = ink;
        ctx.fillText(`2-opt tour = ${data.optLen.toFixed(2)} units  (-${savedPct.toFixed(1)}% vs nearest neighbor)`, padL + 8, padT - 9);
      } else if (mode === 'curve') {
        const padL = 56, padR = 32, padT = 30, padB = 38;
        const pw = w - padL - padR, ph = h - padT - padB;

        // Horizontal ticks
        ctx.strokeStyle = line;
        ctx.lineWidth = 1;
        ctx.font = `500 9.5px ${font}`;
        ctx.beginPath();
        for (let i = 0; i <= 4; i++) {
          const gy = padT + (ph / 4) * i;
          ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy);
        }
        ctx.stroke();

        ctx.strokeStyle = line2;
        ctx.strokeRect(padL, padT, pw, ph);

        // Step-down heuristic convergence series
        const steps = 40;
        const base = 1.0;
        const nn = [0.68, 0.68, 0.68];
        const pts2opt = [];
        const ptsSa = [];
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const v2 = 0.43 + 0.25 * Math.exp(-u * 6.5) + (i < 16 ? Math.sin(i * 1.4 + seed) * 0.008 : 0);
          const vs = 0.37 + 0.29 * Math.exp(-u * 4.2) + Math.max(0, 0.045 * Math.exp(-u * 3.1) * Math.sin(i * 2.1 + seed));
          pts2opt.push(v2);
          ptsSa.push(vs);
        }
        const mapY = (val) => padT + (1 - (val - 0.30) / 0.78) * ph;
        const mapX = (i) => padL + (i / steps) * pw;

        // Naive dashed reference
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = ink3;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padL, mapY(base));
        ctx.lineTo(padL + pw, mapY(base));
        ctx.stroke();
        ctx.setLineDash([]);

        // 2-Opt curve
        ctx.strokeStyle = accent2;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        pts2opt.forEach((v, i) => i === 0 ? ctx.moveTo(mapX(i), mapY(v)) : ctx.lineTo(mapX(i), mapY(v)));
        ctx.stroke();

        // Simulated annealing curve
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ptsSa.forEach((v, i) => i === 0 ? ctx.moveTo(mapX(i), mapY(v)) : ctx.lineTo(mapX(i), mapY(v)));
        ctx.stroke();

        // Labels
        ctx.fillStyle = ink3;
        [1.0, 0.8, 0.6, 0.4].forEach((v, idx) => ctx.fillText(v.toFixed(1), 22, mapY(v) + 3));
        ctx.fillText('0', padL, h - 16);
        ctx.fillText('iteration →', w - padR - 68, h - 16);
        ctx.fillStyle = ink3;
        ctx.fillText('Naive baseline (1.00)', padL + 8, mapY(base) + 12);
        ctx.fillStyle = accent2;
        ctx.fillText('2-Opt', padL + pw - 96, mapY(pts2opt[steps]) - 6);
        ctx.fillStyle = accent;
        ctx.fillText('Simulated Annealing', padL + pw - 132, mapY(ptsSa[steps]) + 14);
        ctx.fillStyle = ink;
        ctx.fillText('NORMALIZED TOUR COST (ILLUSTRATIVE)', padL + 8, padT - 10);
      } else if (mode === 'lstm') {
        // Minimal textbook LSTM cell schematic
        const boxW = Math.min(w - 110, 560);
        const boxH = 148;
        const bx = (w - boxW) / 2;
        const by = (h - boxH) / 2 + 4;
        const cyTop = by + 32;
        const cyBot = by + boxH - 34;

        // Cell boundary
        ctx.strokeStyle = line2;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(bx, by, boxW, boxH);

        // Cell state highway C_{t-1} -> C_t (single accent color)
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx - 34, cyTop);
        ctx.lineTo(bx + boxW + 34, cyTop);
        ctx.stroke();

        // Hidden state rail h_{t-1} -> gates -> h_t
        ctx.strokeStyle = accent2;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(bx - 34, cyBot);
        ctx.lineTo(bx + boxW + 34, cyBot);
        ctx.stroke();

        // Four gates cleanly spaced
        const gates = [
          { label: 'σ  forget (f_t)', short: 'f_t', frac: 0.17 },
          { label: 'σ  input (i_t)',  short: 'i_t', frac: 0.40 },
          { label: 'tanh  cand (C̃)',  short: 'C̃_t', frac: 0.61 },
          { label: 'σ  output (o_t)', short: 'o_t', frac: 0.83 }
        ];
        ctx.font = `500 10px ${font}`;

        gates.forEach((g, idx) => {
          const gx = bx + boxW * g.frac;
          const gw = 50, gh = 28;
          const gy = cyBot - 52;

          // Vertical connector from h_t to gate
          ctx.strokeStyle = accent2;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(gx, cyBot);
          ctx.lineTo(gx, gy + gh);
          ctx.stroke();

          // Gate to C_t highway
          ctx.strokeStyle = idx === 3 ? accent3 : accent;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx, cyTop);
          ctx.stroke();

          // Gate rect
          ctx.fillStyle = bg;
          ctx.fillRect(gx - gw / 2, gy, gw, gh);
          ctx.strokeStyle = idx === 0 ? accent : line2;
          ctx.lineWidth = 1.2;
          ctx.strokeRect(gx - gw / 2, gy, gw, gh);
          ctx.fillStyle = ink;
          ctx.textAlign = 'center';
          ctx.fillText(g.short, gx, gy + 17);
        });

        // Highway operators (pointwise x / +)
        [0.17, 0.50, 0.83].forEach((f, i) => {
          const ox = bx + boxW * f;
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(ox, cyTop, 9, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = accent;
          ctx.fillText(i === 1 ? '+' : '×', ox, cyTop + 3.5);
        });

        // Labels
        ctx.textAlign = 'left';
        ctx.fillStyle = ink3;
        ctx.fillText('C_{t-1}', bx - 40, cyTop - 8);
        ctx.fillText('h_{t-1}', bx - 40, cyBot - 8);
        ctx.textAlign = 'right';
        ctx.fillText('C_t', bx + boxW + 34, cyTop - 8);
        ctx.fillText('h_t → ŷ', bx + boxW + 38, cyBot - 8);
        ctx.textAlign = 'center';
        ctx.fillText('x_t (order demand + lag features)', bx + boxW / 2, by + boxH + 18);
        ctx.textAlign = 'left';
        ctx.fillStyle = ink;
        ctx.fillText('LSTM RECURRENT UNIT SCHEMATIC', bx, by - 10);
      }

      return false;
    }

    const captions = {
      tour: 'Fig. 01: 2-Opt closed tour and convex hull over 14 planar coordinates (computed live in browser).',
      curve: 'Fig. 02: Illustrative step-down cost comparison across naive baseline, 2-Opt, and Simulated Annealing.',
      lstm: 'Fig. 03: LSTM cell-state highway (f_t, i_t, C̃_t, o_t) used for multi-horizon logistics demand forecasting.'
    };

    const syncLabel = () => {
      if (labelEl) labelEl.textContent = captions[mode] || '';
      if (regenBtn) regenBtn.style.visibility = mode === 'lstm' ? 'hidden' : 'visible';
    };

    const loop = createCanvasLoop(canvas, ctx, draw);

    document.querySelectorAll('[data-artifact]').forEach(btn => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.artifact;
        document.querySelectorAll('[data-artifact]').forEach(b => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        syncLabel();
        loop.kick();
      });
    });

    regenBtn?.addEventListener('click', () => {
      seed = Math.floor(Math.random() * 900) + 10;
      loop.kick();
    });

    syncLabel();
  }

  /* ------------------------------------------------------------------------
     INITIALIZE & EXPOSE
     ------------------------------------------------------------------------ */
  window.AGSolvers = {
    init() {
      initThemeObserver();
      initSgdLab();
      const vrp = createVrpOptimizer('vrpCanvas');
      if (vrp) {
        window.agVrp = vrp;
        document.querySelectorAll('[data-vrp-algo]').forEach(btn => {
          btn.addEventListener('click', () => {
            document.querySelectorAll('[data-vrp-algo]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            vrp.setAlgo(btn.dataset.vrpAlgo);
          });
        });
        document.querySelectorAll('[data-vrp-fleet]').forEach(btn => {
          btn.addEventListener('click', () => {
            document.querySelectorAll('[data-vrp-fleet]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            vrp.setVehicles(parseInt(btn.dataset.vrpFleet, 10));
          });
        });
        document.querySelectorAll('[data-vrp-preset]').forEach(btn => {
          btn.addEventListener('click', () => {
            document.querySelectorAll('[data-vrp-preset]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            vrp.setPreset(btn.dataset.vrpPreset);
          });
        });
        document.getElementById('vrpSolveBtn')?.addEventListener('click', () => vrp.rerun());
        document.getElementById('vrpRandBtn')?.addEventListener('click', () => vrp.setPreset('random'));
      }
      createVrpOptimizer('csVrpCanvas');
      initCaseStages();
      initNeuralLab();
      initArtifactCanvas();
    }
  };
})();
