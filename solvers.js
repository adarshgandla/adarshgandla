/* ==========================================================================
   SOLVERS.JS — Pure Client-Side Algorithmic Engines & Interactive Labs
   1. Sidebar SGD Loss Landscape Visualizer
   2. Interactive TSP / Multi-Vehicle VRP Route Optimizer (NN, 2-Opt, SA)
   3. Case Study Animated Canvas Stages (Routes+LSTM, Agri RF, Lesion ROC)
   4. 16×16 Neural Sketchpad, 8×8 Tensor Downsampler & Cosine Classifier
   5. Generative Footer Topology Canvas (TSP, Neural Net, Attractor, Kolam)
   ========================================================================== */

(function () {
  'use strict';

  const cssVar = (name, fallback) => {
    const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return val || fallback;
  };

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
    if (runsEl) runsEl.textContent = `⚡ ${runs} runs`;

    let points = [];
    let particles = [];
    let targetLen = 58;
    let cursor = 0;
    let seed = Math.random() * 100;
    let rafId = null;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function generateCurve() {
      points = [];
      let base = 0.88 + Math.random() * 0.1;
      for (let i = 0; i < targetLen; i++) {
        const t = i / (targetLen - 1);
        const decay = Math.exp(-3.4 * t);
        const ripple = Math.sin(i * 0.65 + seed) * 0.05 * (1 - t * 0.82);
        const noise = (Math.random() - 0.5) * 0.045 * (1 - t * 0.78);
        const val = Math.max(0.012, base * decay + ripple + noise + 0.012);
        points.push(Math.min(0.98, val));
      }
      cursor = 2;
      spawnBurst(canvas.getBoundingClientRect().width * 0.25, 34);
    }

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
          color: i % 3 === 0 ? cssVar('--accent-3', '#34d399') : cssVar('--accent', '#38bdf8')
        });
      }
    }

    function draw() {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w === 0 || h === 0) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      ctx.clearRect(0, 0, w, h);

      const padX = 14, padY = 14;
      const plotW = w - padX * 2;
      const plotH = h - padY * 2;

      const accent = cssVar('--accent', '#38bdf8');
      const accent2 = cssVar('--accent-2', '#818cf8');
      const accent3 = cssVar('--accent-3', '#34d399');
      const lineCol = cssVar('--line-2', 'rgba(255,255,255,0.16)');

      // Baseline axis
      ctx.strokeStyle = lineCol;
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

      rafId = requestAnimationFrame(draw);
    }

    resize();
    generateCurve();
    draw();
    window.addEventListener('resize', resize);

    widget.addEventListener('click', () => {
      runs++;
      localStorage.setItem(STORAGE_KEY, String(runs));
      if (runsEl) runsEl.textContent = `⚡ ${runs} runs`;
      seed = Math.random() * 100;
      generateCurve();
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
    const fleetColors = () => [
      cssVar('--accent', '#38bdf8'),
      cssVar('--accent-2', '#818cf8'),
      cssVar('--accent-3', '#34d399')
    ];

    let stops = [];
    let routes = [];
    let algo = '2opt';
    let vehicles = isMini ? 2 : 1;
    let baselineDist = 0;
    let iterations = 0;
    let solveMs = 0;
    let pulseT = 0;
    let animTimer = null;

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
        // Show quick intermediate NN -> 2-Opt polish
        routes = buckets.map(b => nearestNeighbor(b));
        animTimer = setTimeout(() => {
          routes = buckets.map(b => twoOpt(nearestNeighbor(b)));
          solveMs = Math.max(0.4, performance.now() - t0);
          updateTelemetry();
        }, 160);
      } else {
        routes = buckets.map(b => simulatedAnnealing(b));
      }
      solveMs = Math.max(0.3, performance.now() - t0);
      updateTelemetry();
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

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function render() {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);

        // Background dot grid
        const gridCol = cssVar('--grid', 'rgba(148,163,184,0.12)');
        ctx.fillStyle = gridCol;
        for (let gx = 16; gx < w; gx += 22) {
          for (let gy = 16; gy < h; gy += 22) {
            ctx.fillRect(gx, gy, 1.4, 1.4);
          }
        }

        // Faint naive order underlay
        ctx.strokeStyle = cssVar('--line', 'rgba(255,255,255,0.08)');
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
        const ink = cssVar('--ink', '#f3f2ed');
        const bg = cssVar('--bg', '#08090c');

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
        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        stops.forEach((s, i) => {
          const sx = s.x * w;
          const sy = s.y * h;
          if (s.depot) {
            ctx.fillStyle = cssVar('--accent-3', '#34d399');
            ctx.beginPath();
            ctx.arc(sx, sy, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = ink;
            ctx.fillText('DEPOT', sx + 11, sy + 3);
          } else {
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(sx, sy, 5.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1.6;
            ctx.stroke();
            if (s.label && !isMini) {
              ctx.fillStyle = cssVar('--ink-3', '#83889a');
              ctx.fillText(s.label, sx + 8, sy + 3);
            }
          }
        });
      }
      pulseT += 0.016;
      requestAnimationFrame(render);
    }

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = Math.min(0.95, Math.max(0.05, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(0.92, Math.max(0.08, (e.clientY - rect.top) / rect.height));
      // Remove nearby non-depot stop if clicking directly on it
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

    resize();
    loadPreset('bengaluru');
    render();
    window.addEventListener('resize', resize);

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
    // 01: Smart Logistics — Route Network + LSTM Demand Curve
    const c1 = document.getElementById('stageLogistics');
    if (c1) {
      const ctx = c1.getContext('2d');
      let t = 0;
      const nodes = [
        { x: 0.16, y: 0.52 }, { x: 0.30, y: 0.28 }, { x: 0.44, y: 0.66 },
        { x: 0.56, y: 0.32 }, { x: 0.72, y: 0.58 }, { x: 0.85, y: 0.34 }
      ];
      function draw1() {
        const r = c1.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (c1.width !== Math.floor(r.width * dpr)) {
          c1.width = Math.floor(r.width * dpr);
          c1.height = Math.floor(r.height * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const w = r.width, h = r.height;
        ctx.clearRect(0, 0, w, h);

        const accent = cssVar('--accent', '#38bdf8');
        const accent2 = cssVar('--accent-2', '#818cf8');
        const accent3 = cssVar('--accent-3', '#34d399');

        // Dot matrix
        ctx.fillStyle = cssVar('--grid-accent', 'rgba(56,189,248,0.16)');
        for (let x = 14; x < w; x += 20) for (let y = 14; y < h; y += 20) ctx.fillRect(x, y, 1.3, 1.3);

        // LSTM Demand Sine Forecast across bottom
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const xn = x / w;
          const y = h * 0.78 - Math.sin(xn * 9 - t * 1.4) * 14 - Math.cos(xn * 4.5 + t * 0.6) * 8;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = accent2 + '80';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Route edges
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        nodes.forEach((n, i) => i === 0 ? ctx.moveTo(n.x * w, n.y * h) : ctx.lineTo(n.x * w, n.y * h));
        ctx.stroke();

        // Moving packet
        const p = (t * 0.28) % 1;
        const sf = p * (nodes.length - 1);
        const si = Math.floor(sf), lt = sf - si;
        const a = nodes[si], b = nodes[si + 1];
        if (a && b) {
          const px = (a.x + (b.x - a.x) * lt) * w;
          const py = (a.y + (b.y - a.y) * lt) * h;
          ctx.fillStyle = accent3;
          ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = accent3 + '38';
          ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
        }

        nodes.forEach((n, i) => {
          ctx.fillStyle = cssVar('--bg', '#08090c');
          ctx.beginPath(); ctx.arc(n.x * w, n.y * h, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = i === 0 ? accent3 : accent;
          ctx.lineWidth = 2;
          ctx.stroke();
        });

        t += 0.016;
        requestAnimationFrame(draw1);
      }
      draw1();
    }

    // 02: Agriculture ML — Random Forest Feature Importance & Yield Bars
    const c2 = document.getElementById('stageAgri');
    if (c2) {
      const ctx = c2.getContext('2d');
      const features = [
        { k: 'Rainfall (mm)', v: 0.86 },
        { k: 'Soil N-P-K', v: 0.72 },
        { k: 'Temperature', v: 0.64 },
        { k: 'Humidity %', v: 0.52 },
        { k: 'Crop Area', v: 0.41 }
      ];
      let t = 0;
      function draw2() {
        const r = c2.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (c2.width !== Math.floor(r.width * dpr)) {
          c2.width = Math.floor(r.width * dpr);
          c2.height = Math.floor(r.height * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const w = r.width, h = r.height;
        ctx.clearRect(0, 0, w, h);

        ctx.fillStyle = cssVar('--grid', 'rgba(148,163,184,0.1)');
        for (let x = 14; x < w; x += 22) for (let y = 14; y < h; y += 22) ctx.fillRect(x, y, 1.2, 1.2);

        const startX = Math.max(24, w * 0.1);
        const barMaxW = Math.min(w * 0.58, 460);
        const startY = 66;
        const rowGap = 27;
        ctx.font = '500 10.5px "JetBrains Mono", monospace';

        const accent3 = cssVar('--accent-3', '#34d399');
        const accent = cssVar('--accent', '#38bdf8');
        const ink3 = cssVar('--ink-3', '#83889a');
        const line = cssVar('--line', 'rgba(255,255,255,0.08)');

        features.forEach((f, i) => {
          const y = startY + i * rowGap;
          const pulse = f.v + Math.sin(t * 1.6 + i * 0.9) * 0.025;
          ctx.fillStyle = ink3;
          ctx.fillText(f.k, startX, y + 10);

          const bx = startX + 106;
          ctx.fillStyle = line;
          ctx.fillRect(bx, y + 1, barMaxW, 10);

          const grad = ctx.createLinearGradient(bx, 0, bx + barMaxW, 0);
          grad.addColorStop(0, accent3);
          grad.addColorStop(1, accent);
          ctx.fillStyle = grad;
          ctx.fillRect(bx, y + 1, barMaxW * Math.min(1, pulse), 10);

          ctx.fillStyle = cssVar('--ink', '#f3f2ed');
          ctx.fillText((pulse).toFixed(2), bx + barMaxW + 10, y + 10);
        });

        t += 0.016;
        requestAnimationFrame(draw2);
      }
      draw2();
    }

    // 03: Skin Cancer AI — ROC Curve & Classification Scan Grid
    const c3 = document.getElementById('stageCancer');
    if (c3) {
      const ctx = c3.getContext('2d');
      let t = 0;
      function draw3() {
        const r = c3.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (c3.width !== Math.floor(r.width * dpr)) {
          c3.width = Math.floor(r.width * dpr);
          c3.height = Math.floor(r.height * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const w = r.width, h = r.height;
        ctx.clearRect(0, 0, w, h);

        const accent2 = cssVar('--accent-2', '#818cf8');
        const accent = cssVar('--accent', '#38bdf8');
        const accent3 = cssVar('--accent-3', '#34d399');
        const ink3 = cssVar('--ink-3', '#83889a');

        // Left: scanning patch matrix
        const cell = 14, cols = 10, rows = 8;
        const ox = Math.max(24, w * 0.1), oy = 70;
        const scanRow = (t * 2.2) % rows;
        for (let ry = 0; ry < rows; ry++) {
          for (let rx = 0; rx < cols; rx++) {
            const distC = Math.hypot(rx - 4.5, ry - 3.6);
            const active = distC < 3.1;
            const nearScan = Math.abs(ry - scanRow) < 0.85;
            ctx.fillStyle = nearScan
              ? accent + '88'
              : active ? accent2 + '55' : cssVar('--line', 'rgba(255,255,255,0.08)');
            ctx.fillRect(ox + rx * (cell + 3), oy + ry * (cell + 3), cell, cell);
          }
        }

        // Right: ROC curve
        const rx = Math.max(ox + 210, w * 0.56);
        const ry = 66;
        const sz = Math.min(136, w - rx - 30);
        if (sz > 60) {
          ctx.strokeStyle = cssVar('--line-2', 'rgba(255,255,255,0.16)');
          ctx.lineWidth = 1;
          ctx.strokeRect(rx, ry, sz, sz);

          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(rx, ry + sz);
          ctx.lineTo(rx + sz, ry);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = accent3;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let i = 0; i <= 30; i++) {
            const fpr = i / 30;
            const tpr = 1 - Math.pow(1 - fpr, 4.6);
            const px = rx + fpr * sz;
            const py = ry + (1 - tpr) * sz;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();

          ctx.font = '500 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = ink3;
          ctx.fillText('TPR vs FPR · ROC', rx, ry + sz + 15);
        }

        t += 0.016;
        requestAnimationFrame(draw3);
      }
      draw3();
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
    let currentColor = '#38bdf8';
    let mirror = false;
    let isDrawing = false;

    const swatches = [
      { color: '#38bdf8', name: 'Signal Cyan' },
      { color: '#818cf8', name: 'Indigo' },
      { color: '#34d399', name: 'Emerald' },
      { color: '#fbbf24', name: 'Amber' },
      { color: '#fb7185', name: 'Rose' },
      { color: '#f3f2ed', name: 'Chalk' },
      { color: null, name: 'Eraser' }
    ];

    // Prototype generators (16×16 binary patterns for cosine similarity)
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

    // Build 8×8 heatmap cells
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

    // Swatches UI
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

      // Grid lines
      ctx.strokeStyle = cssVar('--line', 'rgba(255,255,255,0.08)');
      ctx.lineWidth = 1;
      for (let i = 0; i <= N; i++) {
        ctx.beginPath();
        ctx.moveTo(i * px, 0); ctx.lineTo(i * px, padCanvas.height);
        ctx.moveTo(0, i * px); ctx.lineTo(padCanvas.width, i * px);
        ctx.stroke();
      }

      if (mirror) {
        ctx.strokeStyle = cssVar('--accent', '#38bdf8') + '66';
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

      // 8x8 average pool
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
              : cssVar('--surface-2', '#151924');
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

      // Cosine similarity + temperature softmax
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
      const colors = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#fb7185', '#38bdf8'];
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

    // Pattern Wall (Local persisted + 8 curated algorithmic glyphs)
    const WALL_KEY = 'ag_pattern_wall_v1';
    const curatedWall = [
      { name: 'Kolam Node', author: 'Preset', grid: protos[1].vec.map((v, i) => (v || protos[5].vec[i]) ? '#38bdf8' : null) },
      { name: 'Sine Wave', author: 'Preset', grid: protos[3].vec.map(v => v ? '#34d399' : null) },
      { name: 'LSTM Ring', author: 'Preset', grid: protos[0].vec.map(v => v ? '#818cf8' : null) },
      { name: 'Vector →', author: 'Preset', grid: protos[4].vec.map(v => v ? '#fbbf24' : null) }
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

    // Seed with Kolam/Ring mashup on first load so inspector looks alive instantly
    loadSample(0);
    renderWall();
  }

  /* ------------------------------------------------------------------------
     5. GENERATIVE TOPOLOGY FOOTER CANVAS
     ------------------------------------------------------------------------ */
  function initArtifactCanvas() {
    const canvas = document.getElementById('artifactCanvas');
    const labelEl = document.getElementById('artifactLabel');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let mode = 'kolam';
    let seed = 13;
    let t = 0;

    function seeded(n) {
      const x = Math.sin(seed * 91.7 + n * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    }

    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(r.width * dpr));
      canvas.height = Math.max(1, Math.floor(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const r = canvas.getBoundingClientRect();
      const w = r.width, h = r.height;
      if (w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2;
        const a1 = cssVar('--accent', '#38bdf8');
        const a2 = cssVar('--accent-2', '#818cf8');
        const a3 = cssVar('--accent-3', '#34d399');

        if (mode === 'kolam') {
          // Nodal Eulerian symmetry graph — subtle Bengaluru/South Indian tribute
          const petals = 4 + Math.floor(seeded(1) * 5) * 2;
          const rings = 3;
          ctx.lineWidth = 1.6;
          for (let ri = 1; ri <= rings; ri++) {
            const rad = 28 + ri * 25;
            ctx.beginPath();
            for (let i = 0; i <= 180; i++) {
              const th = (i / 180) * Math.PI * 2;
              const mod = Math.cos(petals * th + t * 0.45 * (ri % 2 === 0 ? 1 : -1)) * (11 + ri * 4);
              const px = cx + Math.cos(th) * (rad + mod);
              const py = cy + Math.sin(th) * (rad + mod) * 0.88;
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.strokeStyle = ri === 1 ? a3 : ri === 2 ? a1 : a2;
            ctx.stroke();
          }
          // Dot lattice
          ctx.fillStyle = a1;
          for (let gx = -2; gx <= 2; gx++) {
            for (let gy = -2; gy <= 2; gy++) {
              if (Math.abs(gx) + Math.abs(gy) <= 3) {
                ctx.beginPath();
                ctx.arc(cx + gx * 26, cy + gy * 24, 2.5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        } else if (mode === 'attractor') {
          // Clifford Strange Attractor trajectory
          const a = -1.4 + (seeded(2) - 0.5) * 0.9;
          const b = 1.6 + (seeded(3) - 0.5) * 0.8;
          const c = 1.0 + (seeded(4) - 0.5) * 0.8;
          const d = 0.7 + (seeded(5) - 0.5) * 0.8;
          let x = 0.1, y = 0.1;
          ctx.fillStyle = a1;
          for (let i = 0; i < 1800; i++) {
            const nx = Math.sin(a * y) + c * Math.cos(a * x);
            const ny = Math.sin(b * x) + d * Math.cos(b * y);
            x = nx; y = ny;
            const px = cx + x * 52 + Math.sin(t * 0.5) * 4;
            const py = cy + y * 48;
            ctx.globalAlpha = 0.35 + (i % 3) * 0.16;
            ctx.fillStyle = i % 3 === 0 ? a1 : i % 3 === 1 ? a2 : a3;
            ctx.fillRect(px, py, 1.8, 1.8);
          }
          ctx.globalAlpha = 1;
        } else if (mode === 'nn') {
          // Forward-pass Neural Net topology
          const layers = [4, 6, 5, 3];
          const pos = [];
          layers.forEach((cnt, li) => {
            const lx = 58 + (li / (layers.length - 1)) * (w - 116);
            const arr = [];
            for (let ni = 0; ni < cnt; ni++) {
              const ly = cy + (ni - (cnt - 1) / 2) * 32;
              arr.push({ x: lx, y: ly });
            }
            pos.push(arr);
          });
          for (let l = 0; l < pos.length - 1; l++) {
            pos[l].forEach((p1, i) => {
              pos[l + 1].forEach((p2, j) => {
                const wgt = Math.abs(Math.sin(t * 1.4 + i * 1.1 + j * 0.7 + seed));
                ctx.strokeStyle = wgt > 0.72 ? a3 + 'aa' : cssVar('--line-2', 'rgba(255,255,255,0.12)');
                ctx.lineWidth = wgt > 0.72 ? 1.5 : 0.7;
                ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
              });
            });
          }
          pos.forEach((layer, li) => {
            layer.forEach((p, ni) => {
              const act = 0.5 + 0.5 * Math.sin(t * 2 - li * 0.9 + ni);
              ctx.fillStyle = act > 0.6 ? a1 : a2;
              ctx.beginPath(); ctx.arc(p.x, p.y, 4.5 + act * 1.6, 0, Math.PI * 2); ctx.fill();
            });
          });
        } else if (mode === 'tsp') {
          // Procedural radial optimal loop
          const pts = [];
          const count = 16;
          for (let i = 0; i < count; i++) {
            const ang = (i / count) * Math.PI * 2;
            const rad = 54 + seeded(i + 10) * 52;
            pts.push({ x: cx + Math.cos(ang + t * 0.14) * rad, y: cy + Math.sin(ang + t * 0.14) * rad * 0.85 });
          }
          ctx.strokeStyle = a1;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
          ctx.closePath();
          ctx.stroke();

          ctx.strokeStyle = a3 + '55';
          ctx.lineWidth = 1;
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i], q = pts[(i + 5) % pts.length];
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }

          pts.forEach((p, i) => {
            ctx.fillStyle = i === 0 ? a3 : cssVar('--ink', '#f3f2ed');
            ctx.beginPath(); ctx.arc(p.x, p.y, i === 0 ? 5 : 3.2, 0, Math.PI * 2); ctx.fill();
          });
        }
      }
      t += 0.016;
      requestAnimationFrame(draw);
    }

    const labels = {
      kolam: 'Eulerian Kolam Graph · seed #',
      nn: 'Forward-Pass Neural Net · seed #',
      attractor: 'Clifford Strange Attractor · seed #',
      tsp: 'Euclidean TSP Topology · seed #'
    };

    const syncLabel = () => {
      if (labelEl) labelEl.textContent = `${labels[mode]}${seed}`;
    };

    document.querySelectorAll('[data-artifact]').forEach(btn => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.artifact;
        document.querySelectorAll('[data-artifact]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        syncLabel();
      });
    });

    document.getElementById('artifactShuffleBtn')?.addEventListener('click', () => {
      seed = Math.floor(Math.random() * 999);
      syncLabel();
    });

    resize();
    syncLabel();
    draw();
    window.addEventListener('resize', resize);
  }

  /* ------------------------------------------------------------------------
     INITIALIZE & EXPOSE
     ------------------------------------------------------------------------ */
  window.AGSolvers = {
    init() {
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
