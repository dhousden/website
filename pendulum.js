// Pendulum wave: pendulum n makes 24 + n swings in a minute, so its length goes as 1 / (24 + n) squared.
{
  const $ = id => document.getElementById(id), canvas = $('swing'), time = $('time');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colours = ['#0a0a0b', '#1746d1', '#e8321f', '#fff'], COUNT = 15;
  let t = still ? 0 : 3, wait = 0, dragging = false, last = 0;

  const draw = () => {
    if (!canvas.clientWidth) return;
    const k = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
    const g = canvas.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    const narrow = innerWidth <= 640, x0 = narrow ? w / 2 : w * .68, reach = narrow ? w * .4 : Math.min(w * .27, 420), full = h * .93;
    const swing = Math.asin(Math.min(.95, reach / full)), bobs = [];
    for (let n = 0; n < COUNT; n++) {
      const L = full * (24 / (24 + n)) ** 2, a = swing * Math.cos(2 * Math.PI * (24 + n) * t / 60);
      bobs.push([x0 + L * Math.sin(a), L * Math.cos(a) - 10, n]);
    }
    g.strokeStyle = '#0a0a0b66'; g.lineWidth = 1.3;
    for (const [x, y] of bobs) { g.beginPath(); g.moveTo(x0, 4); g.lineTo(x, y); g.stroke(); }
    g.fillStyle = '#0a0a0b'; g.fillRect(x0 - 60, 0, 120, 8);
    for (const [x, y, n] of bobs.reverse()) { g.fillStyle = colours[n % 4]; g.beginPath(); g.arc(x, y, (narrow ? 11 : 15) + (14 - n) * .55, 0, 7); g.fill(); }
    if (!dragging) time.value = t;
    $('clock').textContent = Math.floor(t) + ' s';
  };

  time.addEventListener('pointerdown', () => { dragging = true; });
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { dragging = false; });
  time.addEventListener('input', () => { t = +time.value; wait = .8; draw(); });
  document.querySelectorAll('[data-to]').forEach(b => b.addEventListener('click', () => {
    const to = +b.dataset.to;                       // start just before the pattern forms, so you see it arrive
    t = still || !to ? to : to - 1.2; wait = to ? 0 : .6; draw();
  }));
  const watch = new ResizeObserver(draw);
  watch.observe(canvas);
  const tick = ms => {
    const d = Math.min(.05, (ms - last) / 1000); last = ms;
    if (!dragging) { if (wait > 0) wait -= d; else { t = (t + d) % 60; if (canvas.getBoundingClientRect().bottom > 0) draw(); } }
    requestAnimationFrame(tick);
  };
  if (!still) requestAnimationFrame(tick);
}
