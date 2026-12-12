const $ = s => document.querySelector(s);
const NEWTAB = new URL('newtab.html', location.href).href;
const tabs = []; let active = null, uid = 0;
const hasApi = !!window.ember;

function normalize(v) {
  v = v.trim(); if (!v) return NEWTAB;
  if (/^(https?|file):\/\//i.test(v)) return v;
  if (/^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(v) && !/\s/.test(v)) return 'https://' + v;
  if (/^localhost(:\d+)?/.test(v)) return 'http://' + v;
  return 'https://duckduckgo.com/?q=' + encodeURIComponent(v);
}
function addTab(url = NEWTAB) {
  const id = ++uid;
  const wv = document.createElement('webview');
  wv.setAttribute('src', url); wv.setAttribute('allowpopups', '');
  const li = document.createElement('li');
  li.className = 'tab'; li.innerHTML = '<span class="fav"></span><span class="t">নতুন ট্যাব</span><button class="x" aria-label="ট্যাব বন্ধ">✕</button>';
  const tab = { id, wv, li, url };
  li.onclick = e => e.target.classList.contains('x') ? closeTab(tab) : select(tab);
  wv.addEventListener('page-title-updated', e => { li.querySelector('.t').textContent = e.title || 'নতুন ট্যাব'; });
  wv.addEventListener('page-favicon-updated', e => { if (e.favicons[0]) { const f = li.querySelector('.fav'); const im = new Image(); im.src = e.favicons[0]; im.onload = () => { im.className = 'fav'; f.replaceWith(im); }; } });
  wv.addEventListener('did-start-loading', () => li.classList.add('loading'));
  wv.addEventListener('did-stop-loading', () => li.classList.remove('loading'));
  const nav = e => { if (e.isMainFrame === false) return; tab.url = e.url; if (active === tab) syncOmni(); };
  wv.addEventListener('did-navigate', nav); wv.addEventListener('did-navigate-in-page', nav);
  tabs.push(tab); $('#tabs').append(li); $('#views').append(wv); select(tab);
}
function select(tab) {
  active = tab;
  tabs.forEach(t => { t.li.classList.toggle('active', t === tab); t.wv.classList.toggle('active', t === tab); });
  syncOmni();
}
function closeTab(tab) {
  const i = tabs.indexOf(tab); tabs.splice(i, 1); tab.li.remove(); tab.wv.remove();
  if (!tabs.length) return addTab();
  if (active === tab) select(tabs[Math.max(0, i - 1)]);
}
function syncOmni() {
  const u = active?.url || ''; const isNew = u === NEWTAB || u.startsWith('file:');
  $('#omni').value = isNew ? '' : u; $('#lock').textContent = u.startsWith('https') ? '◐' : isNew ? '✦' : '◌';
}
const go = () => { const u = normalize($('#omni').value); active.url = u; active.wv.loadURL(u); active.wv.focus(); };
$('#omniForm').onsubmit = e => { e.preventDefault(); go(); };
$('#newTab').onclick = () => addTab();
$('#back').onclick = () => active.wv.canGoBack() && active.wv.goBack();
$('#fwd').onclick = () => active.wv.canGoForward() && active.wv.goForward();
$('#reload').onclick = () => active.wv.reload();
$('#panelBtn').onclick = () => { const p = $('#panel'); p.hidden = !p.hidden; $('#app').classList.toggle('with-panel', !p.hidden); };
document.addEventListener('keydown', e => {
  const m = e.ctrlKey || e.metaKey; if (!m) return;
  if (e.key === 't') { e.preventDefault(); addTab(); }
  if (e.key === 'w') { e.preventDefault(); closeTab(active); }
  if (e.key === 'l') { e.preventDefault(); $('#omni').focus(); $('#omni').select(); }
  if (e.key === 'r') { e.preventDefault(); active.wv.reload(); }
});

// Shield
function setCount(n) { $('#blockedCount').textContent = n; $('#ringNum').textContent = n; $('#ringFg').style.strokeDashoffset = 314 - 314 * Math.min(1, n / 100); }
if (hasApi) {
  window.ember.platform().then(p => document.body.classList.add(p === 'darwin' ? 'mac' : 'other'));
  window.ember.shieldGet().then(s => setCount(s.total));
  window.ember.onBlocked(d => { setCount(d.total); const l = $('#blockLog'); if (l.firstChild?.classList?.contains('muted')) l.innerHTML = ''; const li = document.createElement('li'); li.textContent = d.host; l.prepend(li); while (l.children.length > 12) l.lastChild.remove(); });
  window.ember.onOpenTab(url => addTab(url));
  const setShield = on => { $('#shieldToggle').checked = on; $('#shieldBtn').classList.toggle('on', on); window.ember.shieldSet(on); };
  $('#shieldToggle').onchange = e => setShield(e.target.checked);
  $('#shieldBtn').onclick = () => setShield(!$('#shieldBtn').classList.contains('on'));
}
addTab();
