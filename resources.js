// Draws the Resources page from the lists in collection.js
{
  const $ = id => document.getElementById(id);
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TAGS = { a: 'Free account', p: 'Paid options', s: 'School subscription' };

  const HUES = { waves: 'blue', mechanics: 'green', electricity: 'yellow', modern: 'red' };
  $('topicList').innerHTML = TOPICS.map(t => `<article id="${t.id}" style="--c:var(--${HUES[t.id]})"><div><h3>${t.name}</h3><canvas data-art="${t.id}" aria-hidden="true"></canvas></div>` +
    ['Explore', 'Watch', 'Teach'].map(k => `<div><h4>${k}</h4><ul>` +
      t[k].map(r => `<li><a href="${esc(r[1])}">${esc(r[0])}</a> <span>${esc(r[2])}</span></li>`).join('') +
      '</ul></div>').join('') + '</article>').join('');

  const groups = Object.keys(COLLECTION);
  const COLOURS = ['violet', 'indigo', 'teal', 'lime', 'yellow', 'orange', 'red'];
  let group = '';
  $('groups').innerHTML = ['', ...groups].map(g => `<button type="button" data-g="${g}">${g || 'Everything'}</button>`).join('');

  const draw = () => {
    // David's shortcut: searching for "my lessons" lists the resources marked m in collection.js
    const typed = $('search').value.toLowerCase(), mine = /\bmy lessons\b/.test(typed);
    const words = typed.replace(/\b(in )?my lessons\b/, ' ').split(/\s+/).filter(Boolean);
    let count = 0;
    $('list').innerHTML = groups.filter(g => !group || g === group).map(g => {
      const items = COLLECTION[g].filter(r => {
        const text = (g + ' ' + r[0] + ' ' + r[2]).toLowerCase();
        return (!mine || r[3].includes('m')) && words.every(w => text.includes(w));
      });
      count += items.length;
      return items.length ? `<h3 style="--c:var(--${COLOURS[groups.indexOf(g) % COLOURS.length]})">${g}</h3><ul>` + items.map(r =>
        `<li><a href="${esc(r[1])}">${esc(r[0])}</a><p>${esc(r[2])}</p>` +
        [...r[3]].filter(c => TAGS[c]).map(c => `<small class="${c}">${TAGS[c]}</small>`).join('') + '</li>').join('') + '</ul>' : '';
    }).join('');
    $('count').textContent = count ? `${count} ${count === 1 ? 'resource' : 'resources'}` : 'Nothing matches. Try a different word, or choose Everything.';
    document.querySelectorAll('#groups button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === group));
  };
  $('groups').addEventListener('click', e => { if (e.target.dataset.g !== undefined) { group = e.target.dataset.g; draw(); } });
  $('search').addEventListener('input', draw);
  draw();

  // the lists arrive after the page does, so go to the linked topic once they exist
  if (location.hash) $(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
}
