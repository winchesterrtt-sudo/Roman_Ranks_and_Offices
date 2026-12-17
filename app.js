/* Roman Offices, Ranks and Priesthoods: search page. Reads data/offices.json (built by scripts/build_site_data.py). */
(() => {
  const $ = id => document.getElementById(id);
  const PAGE = 100;
  const FIELDS = ['q', 'holder', 'unit', 'text', 'period', 'culture', 'auth', 'subtype', 'cursus', 'year', 'sort'];
  // subtypes offered for each Authority (same values as SUBTYPES in scripts/office_tidy.py); no Authority chosen = all of them
  const SUBS = {
    Civil: ['Rulers', 'State magistrates and boards', 'Provincial government', 'Town and city government', 'Court, clerks and messengers', 'Finance and tax', 'Food supply and public works', 'Law and order', 'Rank and honours', 'Games, guilds and trades', 'Legal status'],
    Military: ['Commanders and officers', 'Centurions and junior officers', 'Soldiers and specialists', 'Cavalry and auxiliaries', 'Guard and city troops', 'Fleet and frontier'],
    Priesthood: ['Priests and colleges', 'Imperial cult', 'Mystery cults', 'Diviners and temple staff', 'Christian, Jewish and other faiths']
  };
  // main filters, left to right: each one offers only what the choices before it leave (15/12/2026)
  const CHAIN = ['period', 'culture', 'auth', 'subtype'];
  const CULTURES = ['Roman', 'Greek', 'Egyptian', 'Byzantine', 'Gothic', 'Macedonian and Hellenistic', 'Jewish', 'Persian', 'Gallic', 'Italic and Punic'];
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

  const has = (r, k, v) => !v || String(r[C[k]] || '').split('; ').includes(v);

  // want: values to select (from the page address); without it the present choices are kept where they are still available
  function fillFilters(want) {
    const val = {}; CHAIN.forEach(k => val[k] = want ? want(k) || '' : $(k).value);
    let rows = ROWS;
    CHAIN.forEach(k => {
      const all = { culture: CULTURES, auth: Object.keys(SUBS), subtype: SUBS[$('auth').value] || Object.values(SUBS).flat() }[k];
      if (all) $(k).innerHTML = '<option value="">Any</option>' + all.filter(v => rows.some(r => has(r, k, v))).map(v => `<option>${esc(v)}</option>`).join('');
      $(k).value = val[k];
      if ($(k).selectedIndex < 0) $(k).value = '';
      rows = rows.filter(r => has(r, k, $(k).value));
    });
  }

  async function init() {
    $('state').textContent = 'Loading data...';
    const res = await fetch(new URL('data/offices.json', location.href));
    if (!res.ok) throw new Error('data file not found');
    const d = await res.json();
    d.cols.forEach((k, i) => C[k] = i); ROWS = d.rows;
    const h = (r, ks) => ' ' + words(ks.map(k => r[C[k]]).join(' ')).join(' ');
    HAY = ROWS.map(r => ({ name: h(r, ['name', 'ns']), holder: h(r, ['holders']), unit: h(r, ['units']), text: h(r, ['notes', 'status', 'deity', 'name', 'pay']) }));
    const p = new URLSearchParams(location.search);
    FIELDS.forEach(f => { if (p.get(f)) $(f).value = p.get(f); });
    fillFilters(k => p.get(k));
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
      if (['subtype', 'culture', 'period'].some(k => v(k) && !String(r[C[k]] || '').split('; ').includes(v(k)))) return;
      if (v('cursus') && r[C.cursus] !== v('cursus')) return;
      if (yr !== null) { const s = r[C.sy], e = r[C.ey]; if (s == null && e == null) return; if (s != null && yr < s) return; if (e != null && yr > e) return; }
      found.push(i);
    });
    // seniority: Civil, Military, Priesthood in turn, each from 1 (the emperor) down; equal numbers by name
    const ORDER = Object.keys(SUBS), nm = i => fold(ROWS[i][C.name]);
    const key = { sen: i => ORDER.indexOf(ROWS[i][C.auth]) * 1000 + ROWS[i][C.sen], name: i => fold(ROWS[i][C.name]), sy: i => ROWS[i][C.sy] == null ? 99999 : ROWS[i][C.sy], nh: i => -nHold(ROWS[i]), file: i => i }[v('sort')] || (i => fold(ROWS[i][C.name]));
    found.sort((a, b) => { const x = key(a), y = key(b); if (x !== y) return x < y ? -1 : 1; const m = nm(a), n = nm(b); return m < n ? -1 : m > n ? 1 : a - b; });
    $('rows').innerHTML = ''; shown = 0; render();
    $('state').textContent = found.length ? `${found.length} ${found.length === 1 ? 'office' : 'offices'} found` : 'No matches. Try fewer letters or remove a filter.';
    const p = new URLSearchParams();
    FIELDS.forEach(f => { if ($(f).value && !(f === 'sort' && $(f).value === 'sen')) p.set(f, $(f).value); });
    try { history.replaceState(null, '', p.toString() ? '?' + p.toString() : location.pathname); } catch (e) {}
  }

  function render() {
    const part = found.slice(shown, shown + PAGE);
    $('rows').insertAdjacentHTML('beforeend', part.map(i => rowHtml(ROWS[i], i)).join(''));
    shown += part.length; $('more').hidden = shown >= found.length;
    $('more').textContent = `Show more (${found.length - shown} left)`;
  }

  const para = (label, s) => s ? `<p><b>${label}:</b> ${esc(s)}</p>` : '';
  const ul = a => a.length ? `<div class="scroll"><ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';

  // pay: one line for each period, then the evidence
  const payHtml = s => { if (!s) return ''; const [f, e] = s.split('. Evidence: '), a = f.split('; '), up = x => x[0].toUpperCase() + x.slice(1);
    return (a.length > 1 ? `<p><b>Pay:</b></p><ul>${a.map(x => `<li>${esc(up(x))}</li>`).join('')}</ul>` : `<p><b>Pay:</b> ${esc(up(a[0]))}</p>`) + (e ? `<p class="sub">Pay evidence: ${esc(e)}</p>` : ''); };

  function rowHtml(r, i) {
    const g = k => r[C[k]], n = nHold(r), capped = /more; full list/.test(g('holders') || '');
    const hold = g('holders') ? `<p><b>Known holders (${n.toLocaleString()}${capped ? ' shown' : ''}):</b></p>${ul(parts(g('holders')))}${capped ? '<p class="sub">This office has more holders than fit here; only the first part of the list is shown.</p>' : ''}` : '';
    const units = g('units') ? `<p><b>Units where the rank is attested:</b></p>${ul(parts(g('units')))}` : '';
    return `<tr class="hit" tabindex="0"><td><b>${esc(g('name'))}</b></td><td class="au">${esc(g('auth'))}</td><td class="sen">${esc(g('sen'))}</td>
<td>${esc(g('status'))}${g('deity') ? `<div class="sub">God: ${esc(g('deity'))}</div>` : ''}</td>
<td class="yr">${esc(spanOut(r))}<div class="sub">${g('cursus') === 'Yes' ? 'Cursus honorum' : ''}</div></td><td class="src">${n ? n.toLocaleString() : '-'}</td></tr>
<tr class="det" hidden><td colspan="6">${para('What the title means', g('meaning'))}${para('What it was', g('notes'))}${para('From the dictionaries', g('dict'))}${payHtml(g('pay'))}${para('Deity', g('deity'))}${para('Seniority', `${g('sen')} in the ${g('auth')} order (1 is the most senior)`)}${para('Subtype', g('subtype'))}${para('Culture', g('culture'))}${para('Period', g('period'))}${para('Social class', g('cls'))}${para('Also written', g('ns'))}${hold}${units}${g('src') ? `<p class="sub">Sources: ${esc(g('src'))}</p>` : ''}${g('msrc') ? `<p class="sub">Meaning of the title: ${esc(g('msrc'))}</p>` : ''}${g('upd') ? `<p class="sub">Last updated: ${esc(g('upd'))}</p>` : ''}</td></tr>`;
  }

  document.addEventListener('click', e => {
    const r = e.target.closest('tr.hit'); if (!r || e.target.closest('a')) return;
    const d = r.nextElementSibling; d.hidden = !d.hidden; r.classList.toggle('open', !d.hidden);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('tr.hit')) e.target.click(); });
  $('form').addEventListener('submit', e => { e.preventDefault(); search(); });
  CHAIN.forEach(k => $(k).addEventListener('change', () => fillFilters()));
  $('more').addEventListener('click', render);
  $('clear').addEventListener('click', () => { $('form').reset(); fillFilters(); $('rows').innerHTML = ''; $('more').hidden = true; found = []; shown = 0; try { history.replaceState(null, '', location.pathname); } catch (e) {} $('state').textContent = 'Ready.'; });
  init().catch(e => { $('state').textContent = 'Could not load the data: ' + e.message; });
})();
