// The four moving topic pictures. Any <canvas data-art="waves|mechanics|electricity|modern"> on the page is drawn.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = 2 * Math.PI, W = '#fff';
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const life = Array.from({ length: 64 }, (_, i) => -Math.log2(1 - ((i * 37 + 11) % 64 + .5) / 64)); // decay times, in half-lives

  const art = {
    waves(g, s, t) {                       // two sources
      g.lineWidth = s / 75;
      for (const [x, c] of [[.32, W], [.68, '#58c1ff']]) {
        g.strokeStyle = c;
        for (let r = (t * .06) % .085; r < .62; r += .085) { g.globalAlpha = Math.max(0, 1 - r / .62); g.beginPath(); g.arc(x * s, .5 * s, r * s, 0, TAU); g.stroke(); }
        g.globalAlpha = 1; dot(g, x * s, .5 * s, s / 40, c);
      }
    },
    mechanics(g, s, t) {                   // an orbit sweeping equal areas in equal times
      const e = .6, A = .42 * s, B = A * Math.sqrt(1 - e * e), c = .5 * s;
      const pos = M => { let E = M; for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return [c + A * Math.cos(E), c + B * Math.sin(E)]; };
      g.fillStyle = '#63e07a'; g.globalAlpha = .32;
      for (const m of [0, 2, 4, 6]) { g.beginPath(); g.moveTo(c + A * e, c); for (let i = 0; i <= 20; i++) g.lineTo(...pos(TAU * (m + i / 20) / 8)); g.fill(); }
      g.globalAlpha = 1; g.strokeStyle = W; g.lineWidth = s / 130; g.beginPath(); g.ellipse(c, c, A, B, 0, 0, TAU); g.stroke();
      dot(g, c + A * e, c, s / 17, '#63e07a'); dot(g, ...pos((t * .9) % TAU), s / 32, W);
    },
    electricity(g, s, t) {                 // field lines between two charges
      const p = [.3 * s, .5 * s], q = [.7 * s, .5 * s]; g.strokeStyle = W; g.lineWidth = s / 150;
      for (let i = 0; i < 14; i++) {
        const an = (i + .5) * TAU / 14; let x = p[0] + s / 18 * Math.cos(an), y = p[1] + s / 18 * Math.sin(an); const pts = [[x, y]];
        for (let n = 0; n < 420; n++) {
          const u = x - p[0], v = y - p[1], m = x - q[0], w = y - q[1], r = Math.hypot(u, v) ** 3, z = Math.hypot(m, w) ** 3;
          const ex = u / r - m / z, ey = v / r - w / z, f = Math.hypot(ex, ey); x += ex / f * s / 110; y += ey / f * s / 110; pts.push([x, y]);
          if (Math.hypot(x - q[0], y - q[1]) < s / 18 || x < -s || x > 2 * s || y < -s || y > 2 * s) break;
        }
        g.beginPath(); pts.forEach(z => g.lineTo(...z)); g.stroke();
        dot(g, ...pts[Math.floor((t * 22 + i * 17) % pts.length)], s / 75, '#ffd93b');
      }
      dot(g, ...p, s / 16, '#ffd93b'); dot(g, ...q, s / 16, W);
      g.font = `700 ${s / 10}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0a0a0b'; g.fillText('+', ...p); g.fillText('−', ...q);
    },
    modern(g, s, t) {                      // 64 nuclei with a half-life of three seconds
      const T = still ? 1 : (t % 16) / 3;
      life.forEach((l, i) => {
        const x = (.08 + .84 * (i % 8) / 7) * s, y = (.08 + .84 * Math.floor(i / 8) / 7) * s, d = T - l;
        if (d < 0) return dot(g, x, y, s / 26, '#ff7a66');
        g.strokeStyle = W; g.globalAlpha = .5; g.lineWidth = s / 200; g.beginPath(); g.arc(x, y, s / 30, 0, TAU); g.stroke();
        if (d < .35) { g.globalAlpha = 1 - d / .35; g.lineWidth = s / 90; g.beginPath(); g.arc(x, y, s / 26 + d * s / 4, 0, TAU); g.stroke(); }
        g.globalAlpha = 1;
      });
    }
  };

  const all = [...document.querySelectorAll('[data-art]')];
  const draw = t => all.forEach(c => {
    const b = c.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth;
    if (!still && (b.bottom < 0 || b.top > innerHeight)) return;   // off screen
    if (c.width !== Math.round(w * k)) c.width = c.height = Math.round(w * k);
    const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, w);
    art[c.dataset.art](g, w, t);
  });
  if (still) { draw(3); addEventListener('resize', () => draw(3)); }
  else { const tick = ms => { draw(ms / 1000); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
}
