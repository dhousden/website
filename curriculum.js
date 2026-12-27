// Chart and table. May 2026 scores: Table 1 of the benchmarking paper (doi.org/10.5281/zenodo.21757098).
// October 2026 score: the rerun shown in the Senior Physics briefing, November 2026.
{
  const $ = id => document.getElementById(id), svg = $('plot'), tip = $('tip');
  const RED = '#d92211', INK = '#0a0a0b', GREY = '#77777d';
  // name, content load, support for depth, note, AQA range
  const data = [
    ['New Zealand, October 2026', 28.5, 6, 'Up from 3.5 in the May draft.'],
    ['New Zealand, May 2026 draft', 28.5, 3.5, 'The first draft, now replaced.'],
    ['AQA A-level, England', 28.5, 5.5, 'The load runs from 27.5 to 30, depending on the option.', [27.5, 30]],
    ['Singapore H2', 25, 7, 'Less content, with strong assessment.'],
    ['IB Higher Level', 29, 7.5, 'Broad, with 240 recommended hours.'],
    ['Queensland', 26, 9, 'Four 55-hour units in a set order.']
  ];

  $('rows').innerHTML = data.map(([n, load, d, , range], i) => `<tr${i ? '' : ' class="nz"'}><th scope="row">${n}</th><td>${load}${range ? ` (${range[0]} to ${range[1]})` : ''}</td><td>${d}</td></tr>`).join('');

  const draw = () => {
    const w = svg.clientWidth, h = svg.clientHeight, L = 34, B = 52, T = 34, R = 12;
    if (!w) return;
    const X = v => L + (v - 24) / 7 * (w - L - R), Y = v => T + (1 - v / 10) * (h - T - B);
    const label = (x, y, text, anchor = 'start', style = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" ${style}>${text}</text>`;
    let s = '';
    for (const v of [0, 2, 4, 6, 8, 10]) s += `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${INK}" stroke-opacity="${v ? .14 : .7}"/>` + label(L - 10, Y(v) + 5, v, 'end');
    for (const v of [24, 26, 28, 30]) s += label(X(v), Y(0) + 22, v, 'middle');
    s += label(0, 14, 'Support for depth, out of 10', 'start', 'font-weight="600"') + label(w - R, h - 6, 'Compulsory content load', 'end', 'font-weight="600"');

    // the move from May to October, curving left so it clears the AQA point
    const x = X(28.5), a = Y(3.5) - 12, b = Y(6) + 6, bend = x - 62;
    s += `<path d="M${x - 10} ${a + 4}C${bend} ${a - 26} ${bend} ${b + 26} ${x - 21} ${b + 3}" fill="none" stroke="${RED}" stroke-width="3"/><path d="M${x - 13} ${b - 1}l-15 -2 8 13z" fill="${RED}"/>`;
    // AQA's range of options
    s += `<path d="M${X(27.5)} ${Y(5.5)}H${X(30)}M${X(27.5)} ${Y(5.5) - 5}v10M${X(30)} ${Y(5.5) - 5}v10" stroke="${INK}" stroke-width="2"/>`;
    data.forEach(([n, load, d], i) => {
      const cx = X(load), cy = Y(d);
      s += `<circle cx="${cx}" cy="${cy}" r="${i ? 7 : 11}" fill="${i === 1 ? '#fff' : i ? INK : RED}" stroke="${i === 1 ? GREY : '#fff'}" stroke-width="${i === 1 ? 3 : 2}"/>`;
    });
    s += label(x + 17, Y(6) - 5, w < 480 ? 'October' : 'October 2026', 'start', 'font-weight="700" font-size="18"') +
      label(x + 16, Y(3.5) + 5, 'May draft', 'start', `fill="${GREY}" font-weight="600"`) +
      label(X(30), Y(5.5) + 22, 'AQA A-level', 'end') + label(X(25) + 14, Y(7) + 5, 'Singapore H2') +
      label(X(29), Y(7.5) - 15, 'IB Higher Level', 'middle') + label(X(26) + 14, Y(9) + 5, 'Queensland');
    data.forEach(([n, load, d], i) => {
      s += `<circle cx="${X(load)}" cy="${Y(d) + (i === 0 ? -8 : i === 2 ? 8 : 0)}" r="${i === 0 || i === 2 ? 15 : 22}" fill="transparent" data-i="${i}" tabindex="0" role="img" aria-label="${n}: content load ${load}, support for depth ${d} out of 10"/>`;
    });
    svg.innerHTML = s;
  };
  const show = e => {
    const i = e.target.dataset && e.target.dataset.i;
    if (i === undefined) { tip.hidden = true; return; }
    const [n, load, d, note] = data[i], x = +e.target.getAttribute('cx'), y = +e.target.getAttribute('cy');
    tip.innerHTML = `<b>${n}</b>Content load ${load}<br>Support for depth ${d}<br>${note}`;
    tip.hidden = false;
    tip.style.left = Math.max(0, Math.min(svg.clientWidth - 230, x - 115)) + 'px';
    tip.style.top = (y > 170 ? y - tip.offsetHeight - 24 : y + 24) + 'px';
  };
  for (const k of ['pointerover', 'focusin', 'click']) svg.addEventListener(k, show);
  for (const k of ['pointerleave', 'focusout']) svg.addEventListener(k, () => { tip.hidden = true; });
  const watch = new ResizeObserver(draw);
  watch.observe(svg);
}
