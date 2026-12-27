// Ripple tank: adds the waves from two in-phase point sources, pixel by pixel.
{
  const $ = id => document.getElementById(id);
  const canvas = $('tank'), ctx = canvas.getContext('2d');
  const wave = $('wavelength'), gap = $('gap'), button = $('pause');
  const LONG = 300;             // pixels calculated along the longer side
  let W, H, image, dist, fade;  // dist and fade are worked out again only when a source moves
  let sources = [], held = -1, phase = 0, last = 0;
  let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const measure = () => {
    dist = sources.map(() => new Float32Array(W * H));
    fade = sources.map(() => new Float32Array(W * H));
    sources.forEach(([sx, sy], s) => {
      for (let y = 0, n = 0; y < H; y++) for (let x = 0; x < W; x++, n++) {
        const r = Math.hypot(x - sx, y - sy);
        dist[s][n] = r;
        fade[s][n] = 1 / (1 + r / 140);
      }
    });
  };

  const paint = () => {
    if (!image) return;
    const k = 2 * Math.PI / wave.value, d = image.data, [r1, r2] = dist, [f1, f2] = fade;
    for (let n = 0, p = 0; n < W * H; n++) {
      const sum = Math.sin(k * r1[n] - phase) * f1[n] + Math.sin(k * r2[n] - phase) * f2[n];
      const m = Math.min(1, Math.max(0, sum / 3.2 + 0.5));
      d[p++] = 8 + 210 * m * m; d[p++] = 14 + 226 * m; d[p++] = 40 + 215 * Math.sqrt(m); d[p++] = 255;
    }
    ctx.putImageData(image, 0, 0);
    ctx.fillStyle = '#ffd93b';
    for (const [x, y] of sources) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
  };

  // Intensity along the bottom edge: |wave 1 + wave 2| squared, beside the sum of the separate intensities (dashed)
  const graph = $('energy');
  const plot = () => {
    if (!image) return;
    const s = Math.min(devicePixelRatio || 1, 2), w = graph.clientWidth, h = graph.clientHeight, g = graph.getContext('2d');
    graph.width = w * s; graph.height = h * s; g.scale(s, s);
    const k = 2 * Math.PI / wave.value, row = (H - 1) * W, both = [], apart = [];
    for (let x = 0; x < W; x++) {
      const n = row + x, a = fade[0][n], b = fade[1][n];
      apart.push(a * a + b * b); both.push(a * a + b * b + 2 * a * b * Math.cos(k * (dist[0][n] - dist[1][n])));
    }
    const top = 2.1 * Math.max(...apart), line = v => { g.beginPath(); v.forEach((e, x) => g.lineTo(x / (W - 1) * w, h - 2 - e / top * (h - 8))); };
    line(both); g.lineTo(w, h); g.lineTo(0, h); g.fillStyle = '#58c1ff'; g.fill();
    line(apart); g.setLineDash([7, 6]); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
  };

  const place = () => {         // level pair, centred in the clear water
    const cx = W / 2, half = Math.min(gap.value / 2, W * 0.42);
    sources = [[cx - half, H * 0.35], [cx + half, H * 0.35]];
    measure(); paint(); plot();
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const s = LONG / Math.max(w, h), nw = Math.round(w * s), nh = Math.round(h * s);
    if (nw === W && nh === H) return;
    W = canvas.width = nw; H = canvas.height = nh;
    image = ctx.createImageData(W, H);
    place();
  };

  const at = e => {
    const b = canvas.getBoundingClientRect();
    return [
      Math.min(W, Math.max(0, (e.clientX - b.left) / b.width * W)),
      Math.min(H, Math.max(0, (e.clientY - b.top) / b.height * H))
    ];
  };
  const move = e => {
    sources[held] = at(e);
    gap.value = Math.hypot(sources[0][0] - sources[1][0], sources[0][1] - sources[1][1]);
    measure(); paint(); plot();
  };
  canvas.addEventListener('pointerdown', e => {
    const [x, y] = at(e), d = sources.map(s => Math.hypot(s[0] - x, s[1] - y));
    if (Math.min(...d) > 24) return;   // only grab when close to a source
    held = d[0] <= d[1] ? 0 : 1;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('held');
  });
  canvas.addEventListener('pointermove', e => { if (held >= 0) move(e); });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { held = -1; canvas.classList.remove('held'); });

  wave.addEventListener('input', () => { paint(); plot(); });
  gap.addEventListener('input', place);
  const label = () => { button.textContent = running ? 'Pause' : 'Play'; };
  button.addEventListener('click', () => { running = !running; label(); });

  const tick = t => {
    if (t - last > 32) {
      const b = canvas.getBoundingClientRect();
      if (running && b.bottom > 0 && b.top < innerHeight) { phase += Math.min(t - last, 60) / 260; paint(); }
      last = t;
    }
    requestAnimationFrame(tick);
  };
  const watch = new ResizeObserver(resize);
  watch.observe(canvas);
  label(); resize(); requestAnimationFrame(tick);
}
