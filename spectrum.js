// Home page: the visible spectrum of sunlight and four gases. Wavelengths are in nanometres; brightness is approximate.
{
  const $ = id => document.getElementById(id), canvas = $('lines');
  const FROM = 385, SPAN = 340;
  const gases = {
    Sunlight: [null, 'Every colour, crossed by dark lines where cooler gases above the surface absorb the light. The one at 687 nm comes from oxygen in our own air.'],
    Hydrogen: [[[656.3, 1], [486.1, .8], [434.0, .55], [410.2, .4]], 'Four visible lines. Each one is an electron dropping to the second energy level.'],
    Helium: [[[706.5, .5], [667.8, .8], [587.6, 1], [501.6, .7], [492.2, .4], [471.3, .35], [447.1, .7]], 'Helium was found in the Sun, from its yellow line, before it was found on Earth.'],
    Neon: [[[540.1, .4], [585.2, .9], [588.2, .5], [603, .5], [607.4, .6], [614.3, .8], [621.7, .5], [626.6, .6], [633.4, .7], [640.2, 1], [650.7, .8], [667.8, .5], [692.9, .5], [703.2, .7]], 'A crowd of red and orange lines, which is why neon signs glow the way they do.'],
    Mercury: [[[404.7, .5], [435.8, .9], [546.1, 1], [577, .7], [579.1, .7]], 'Violet, blue, green and yellow lines, easy to see in a fluorescent tube with a simple grating.']
  };
  // absorption lines in sunlight: [wavelength, width]
  const dark = [[430.8, 1.6], [434, .8], [486.1, 1.5], [516.7, .8], [517.3, .8], [518.4, .9], [527, .7], [589, 1], [589.6, 1], [627.7, .8], [656.3, 1.6], [686.7, 2.4]];
  let gas = 'Sunlight';

  const colour = nm => {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    const f = nm < 420 ? .35 + .65 * (nm - 385) / 35 : nm > 690 ? .35 + .65 * (725 - nm) / 35 : 1;
    return [r, g, b].map(v => Math.round(255 * Math.pow(Math.max(0, v * f), .8)));
  };

  const draw = () => {
    if (!canvas.clientWidth) return;
    const k = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * k; canvas.height = h * k;
    const g = canvas.getContext('2d'); g.scale(k, k);
    const base = h - 30, X = nm => (nm - FROM) / SPAN * w;
    if (gas === 'Sunlight') {
      for (let x = 0; x < w; x++) { g.fillStyle = `rgb(${colour(FROM + x / w * SPAN)})`; g.fillRect(x, 0, 1.5, base); }
      g.fillStyle = '#0a0a0be0';
      for (const [nm, wide] of dark) g.fillRect(X(nm) - wide * w / 1400, 0, Math.max(1, wide * w / 700), base);
    } else for (const [nm, bright] of gases[gas][0]) {
      const c = colour(nm), x = X(nm), s = w / 60, glow = g.createLinearGradient(x - s, 0, x + s, 0);
      glow.addColorStop(0, `rgba(${c},0)`); glow.addColorStop(.5, `rgba(${c},${.55 * bright})`); glow.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = glow; g.fillRect(x - s, 0, 2 * s, base);
      g.fillStyle = `rgba(${c},${.45 + .55 * bright})`; g.fillRect(x - w / 640, 0, Math.max(2, w / 320), base);
    }
    g.fillStyle = '#fff'; g.font = '600 13px "Instrument Sans", sans-serif'; g.textAlign = 'center';
    for (let nm = 400; nm <= 700; nm += w < 600 ? 100 : 50) {
      g.fillRect(X(nm), base, 1, 7);
      g.fillText(nm + ' nm', Math.min(w - 26, Math.max(26, X(nm))), base + 23);
    }
  };
  $('gases').innerHTML = Object.keys(gases).map(k => `<button type="button" data-g="${k}">${k}</button>`).join('');
  const choose = k => {
    gas = k;
    $('gases').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === k));
    $('about-gas').textContent = gases[k][1];
    draw();
  };
  $('gases').addEventListener('click', e => { if (e.target.dataset.g) choose(e.target.dataset.g); });
  const watch = new ResizeObserver(draw);
  watch.observe(canvas);
  choose(gas);
  document.fonts.ready.then(draw);
}
