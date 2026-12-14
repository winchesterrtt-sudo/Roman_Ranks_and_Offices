/* Roman Offices, Ranks and Priesthoods: search page. Reads data/offices.json (built by scripts/build_site_data.py). */
(() => {
  const $ = id => document.getElementById(id);
  const PAGE = 100;
  const FIELDS = ['q', 'holder', 'unit', 'text', 'auth', 'cursus', 'year', 'sort'];
  let C = {}, ROWS = [], HAY = [], found = [], shown = 0;

  const fold = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/j/g, 'i').replace(/v/g, 'u');
  const words = s => fold(s).match(/[a-z0-9]+/g) || [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const match = (hay, q) => words(q).every(w => hay.includes(' ' + w));
  const yearIn = s => { s = (s || '').trim().toUpperCase(); if (!s) return null; const n = parseInt(s.replace(/[^0-9-]/g, ''), 10); if (isNaN(n)) return null; return /BC/.test(s) ? -Math.abs(n) : n; };
  const yearOut = n => n < 0 ? (-n) + ' BCE' : n + ' CE';
  const spanOut = r => { const a = r[C.sy], b = r[C.ey]; if (a == null && b == null) return 'no dates'; if (a == null) return 'to ' + yearOut(b); if (b == null) return 'from ' + yearOut(a); return a === b ? yearOut(a) : yearOut(a) + ' – ' + yearOut(b); };
  const parts = s => String(s || '').split(' / ').map(x => x.trim()).filter(Boolean);
  const nHold = r => r[C.holders] ? parts(r[C.holders]).length : 0;

  async function init() {
    $('state').textContent = 'Loading data...';
    const res = await fetch(new URL('data/offices.json', location.href));
    if (!res.ok) throw new Error('data file not found');
    const d = await res.json();
    d.cols.forEach((k, i) => C[k] = i); ROWS = d.rows;
    const h = (r, ks) => ' ' + words(ks.map(k => r[C[k]]).join(' ')).join(' ');
    HAY = ROWS.map(r => ({ name: h(r, ['name', 'ns']), holder: h(r, ['holders']), unit: h(r, ['units']), text: h(r, ['notes', 'status', 'deity', 'name']) }));
    $('auth').insertAdjacentHTML('beforeend', [...new Set(ROWS.map(r => r[C.auth]).filter(Boolean))].sort().map(v => `<option>${esc(v)}</option>`).join(''));
    const p = new URLSearchParams(location.search);
    FIELDS.forEach(f => { if (p.get(f)) $(f).value = p.get(f); });
    $('go').disabled = false;
    $('state').textContent = `Ready: ${ROWS.length} offices loaded. Type an office, person or unit, choose a filter, then press Search (or press Search to list everything).`;
    if (FIELDS.some(f => f !== 'sort' && p.get(f))) search();
  }

  function search() {
    const v = id => $(id).value;
    const yr = yearIn(v('year')); found = [];
    ROWS.forEach((r, i) => {
      const h = HAY[i];
      if (v('q') && !match(h.name, v('q'))) return;
      if (v('holder') && !match(h.holder, v('holder'))) return;
      if (v('unit') && !match(h.unit, v('unit'))) return;
      if (v('text') && !match(h.text, v('text'))) return;
      if (v('auth') && r[C.auth] !== v('auth')) return;
      if (v('cursus') && r[C.cursus] !== v('cursus')) return;
      if (yr !== null) { const s = r[C.sy], e = r[C.ey]; if (s == null && e == null) return; if (s != null && yr < s) return; if (e != null && yr > e) return; }
      found.push(i);
    });
    const key = { name: i => fold(ROWS[i][C.name]), sy: i => ROWS[i][C.sy] == null ? 99999 : ROWS[i][C.sy], nh: i => -nHold(ROWS[i]), file: i => i }[v('sort')] || (i => fold(ROWS[i][C.name]));
    found.sort((a, b) => { const x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : a - b; });
    $('rows').innerHTML = ''; shown = 0; render();
    $('state').textContent = found.length ? `${found.length} ${found.length === 1 ? 'office' : 'offices'} found` : 'No matches. Try fewer letters or remove a filter.';
    const p = new URLSearchParams();
    FIELDS.forEach(f => { if ($(f).value && !(f === 'sort' && $(f).value === 'name')) p.set(f, $(f).value); });
    history.replaceState(null, '', p.toString() ? '?' + p.toString() : location.pathname);
  }

  function render() {
    const part = found.slice(shown, shown + PAGE);
    $('rows').insertAdjacentHTML('beforeend', part.map(i => rowHtml(ROWS[i], i)).join(''));
    shown += part.length; $('more').hidden = shown >= found.length;
    $('more').textContent = `Show more (${found.length - shown} left)`;
  }

  const para = (label, s) => s ? `<p><b>${label}:</b> ${esc(s)}</p>` : '';
  const ul = a => a.length ? `<div class="scroll"><ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';

  function rowHtml(r, i) {
    const g = k => r[C[k]], n = nHold(r), capped = /more; full list/.test(g('holders') || '');
    const hold = g('holders') ? `<p><b>Known holders (${n.toLocaleString()}${capped ? ' shown' : ''}):</b></p>${ul(parts(g('holders')))}${capped ? '<p class="sub">This office has more holders than fit here; only the first part of the list is shown.</p>' : ''}` : '';
    const units = g('units') ? `<p><b>Units where the rank is attested:</b></p>${ul(parts(g('units')))}` : '';
    return `<tr class="hit" tabindex="0"><td><b>${esc(g('name'))}</b></td><td>${esc(g('auth'))}</td>
<td>${esc(g('status'))}${g('deity') ? `<div class="sub">God: ${esc(g('deity'))}</div>` : ''}</td>
<td class="yr">${esc(spanOut(r))}<div class="sub">${g('cursus') === 'Yes' ? 'Cursus honorum' : ''}</div></td><td class="src">${n ? n.toLocaleString() : '-'}</td></tr>
<tr class="det" hidden><td colspan="5">${para('What the title means', g('meaning'))}${para('What it was', g('notes'))}${para('Deity', g('deity'))}${para('Also written', g('ns'))}${hold}${units}${g('src') ? `<p class="sub">Sources: ${esc(g('src'))}</p>` : ''}${g('msrc') ? `<p class="sub">Meaning of the title: ${esc(g('msrc'))}</p>` : ''}${g('upd') ? `<p class="sub">Last updated: ${esc(g('upd'))}</p>` : ''}</td></tr>`;
  }

  document.addEventListener('click', e => {
    const r = e.target.closest('tr.hit'); if (!r || e.target.closest('a')) return;
    const d = r.nextElementSibling; d.hidden = !d.hidden; r.classList.toggle('open', !d.hidden);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('tr.hit')) e.target.click(); });
  $('form').addEventListener('submit', e => { e.preventDefault(); search(); });
  $('more').addEventListener('click', render);
  $('clear').addEventListener('click', () => { $('form').reset(); $('rows').innerHTML = ''; $('more').hidden = true; found = []; shown = 0; history.replaceState(null, '', location.pathname); $('state').textContent = 'Ready.'; });
  init().catch(e => { $('state').textContent = 'Could not load the data: ' + e.message; });
})();
