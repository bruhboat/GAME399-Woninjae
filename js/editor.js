'use strict';
// 투어 에디터 (?edit). 로컬 서버(server.py)의 /api 로 저장한다.
(async () => {
const A = window.__tour, { T, V, ed, ICONS } = A;
const AUDIO_EXT = '.mp3,.m4a,.wav,.ogg', PHOTO_EXT = '.jpg,.jpeg,.png,.webp';
const r1 = v => Math.round(v * 10) / 10;
const clone = o => JSON.parse(JSON.stringify(o));

// ── 작은 도구들 ────────────────────────────────────────
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith('on')) e[k] = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return e;
}
const btn = (label, onclick, cls = '', more = {}) => h('button', { type: 'button', className: cls, onclick, ...more }, label);
async function api(path, body, raw) {
  let r;
  try {
    r = await fetch(path, body === undefined ? { headers: { 'X-Editor': '1' } }
      : { method: 'POST', headers: { 'X-Editor': '1', 'Content-Type': raw ? 'application/octet-stream' : 'application/json' }, body: raw ? body : JSON.stringify(body) });
  } catch (_) { throw new Error('서버에 연결할 수 없습니다. edit.bat 창이 열려 있는지 확인해 주세요.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || '저장 서버가 응답하지 않습니다. edit.bat으로 다시 열어 주세요.'); e.status = r.status; throw e; }
  return j;
}
let toastT;
function toast(text, bad) { toastEl.textContent = text; toastEl.className = bad ? 'bad' : ''; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, bad ? 7000 : 2600); }
const guard = fn => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message, true); } };

// ── 틀 ─────────────────────────────────────────────────
document.head.append(h('link', { rel: 'stylesheet', href: 'css/editor.css' }));
const toastEl = h('div', { id: 'eToast', hidden: true, role: 'status' });
const body = h('div', { id: 'eBody' });
const saveBtn = btn('저장', () => save(), 'primary');
const undoBtn = btn('되돌리기', () => step(-1)), redoBtn = btn('다시 하기', () => step(1));
const stateEl = h('span', { id: 'eState' });
const wsBtns = { ko: btn('KOR', () => setWs('ko')), en: btn('ENG', () => setWs('en')) };
const dock = h('aside', { id: 'editor', lang: 'ko', 'aria-label': '편집' },
  h('header', {}, h('div', { className: 'ws', role: 'group', 'aria-label': '작업 공간' }, wsBtns.ko, wsBtns.en), h('div', { className: 'row' }, saveBtn, undoBtn, redoBtn, btn('미리보기', () => setPreview(true), 'push')), stateEl),
  body);
const langBtn = btn('', () => { A.setLang(A.lang === 'en' ? 'ko' : 'en'); showLang(); });
const showLang = () => { langBtn.textContent = A.lang === 'en' ? 'KOR로 보기' : 'ENG로 보기'; };
const backBtn = h('div', { id: 'eBack', hidden: true }, langBtn, btn('편집으로 돌아가기', () => setPreview(false), 'primary'));
document.body.append(dock, backBtn, toastEl);
document.body.classList.add('editing');

let st;
try { st = await api('/api/state'); } catch (e) { body.append(h('p', { className: 'err' }, e.message)); saveBtn.disabled = undoBtn.disabled = redoBtn.disabled = wsBtns.ko.disabled = wsBtns.en.disabled = true; return; }
let rev = st.rev, requests = st.requests, clips = st.clips;

// ── 작업 공간 ──────────────────────────────────────────
// 글·음성·사진·유형은 언어마다 따로, 지점과 화살표의 위치·추가·삭제와 장소·영상은 두 언어가 함께 쓴다.
// ENG 음성(audioEn)·사진(photosEn)·유형(iconEn)은 ENG에서 처음 고칠 때 생기고, 그 전에는 KOR 것을 쓴다.
let ws = 'ko';
const lacks = (o, ...keys) => keys.filter(k => (o[k] || '').trim() && !(o[k + 'En'] || '').trim()).length;
const lacksPoint = p => lacks(p, 'label', 'text') + (p.photosEn || p.photos || []).reduce((n, f) => n + lacks(f, 'caption'), 0);
const N = (o, k) => ws === 'en' && (o[k + 'En'] || '').trim() || o[k] || '';   // 지금 작업 공간의 글
const lacksSpot = s => lacks(s, 'name') + s.links.reduce((n, l) => n + lacks(l, 'label'), 0) + s.points.reduce((n, p) => n + lacksPoint(p), 0);
const lacksQuiz = q => lacks(q, 'text', 'why') + (q.choices || []).reduce((n, c) => n + lacks(c, 'text'), 0);
const lacksAll = () => lacks(T, 'title', 'subtitle') + (T.quiz ? lacks(T.quiz, 'label') + (T.quiz.items || []).reduce((n, q) => n + lacksQuiz(q), 0) : 0) + Object.values(T.spots).reduce((n, s) => n + lacksSpot(s), 0);
function showWs() {
  const n = lacksAll();
  wsBtns.en.textContent = n ? `ENG · 빠진 번역 ${n}` : 'ENG';
  for (const k of ['ko', 'en']) wsBtns[k].setAttribute('aria-pressed', String(ws === k));
}
function setWs(w) {
  if (w === ws) return;
  if (rec) return toast('녹음을 먼저 끝내 주세요', true);
  if (arriving) return toast('도착해서 볼 방향을 먼저 정해 주세요', true);
  commit(); ws = w;
  A.setLang(w); render(); body.scrollTop = 0; status();
}
// KOR: 한국어 칸. ENG: 한국어 원문을 보여 주고 그 아래에 영어를 쓴다
function textField(label, o, key, opt = {}) {
  if (ws === 'ko') return field(label, o, key, opt);
  const ko = (o[key] || '').trim();
  return h('div', { className: 'pair' }, label && !opt.quiet ? h('div', { className: 'plabel' }, label) : null,
    ko || !opt.quiet ? h('p', { className: 'ko' + (ko ? '' : ' none') }, ko || '한국어 없음') : null,
    field(opt.quiet ? `${label || ''} ENG`.trim() : 'ENG', o, key + 'En', opt));
}
const shared = text => ws === 'en' ? h('p', { className: 'sub shared' }, text) : null;
const K = key => ws === 'en' ? key + 'En' : key;
// ENG에서: KOR 것을 함께 쓰는지, 따로 쓰는지 알려 주고 되돌릴 수 있게 한다
function follow(p, key, what) {
  if (ws !== 'en') return null;
  if (p[key + 'En'] === undefined) return h('p', { className: 'sub' }, `지금은 KOR ${what} 함께 씁니다. 여기서 바꾸면 ENG에만 적용됩니다.`);
  return h('div', { className: 'row' }, h('span', { className: 'sub' }, 'ENG에 따로 정했습니다.'), btn('KOR와 같게', () => { delete p[key + 'En']; changed(true); render(); }, 'sm'));
}

// ── 변경 기록 ──────────────────────────────────────────
let hist = [JSON.stringify(T)], at = 0, saved = hist[0], timer = null, saving = false;
function commit() { clearTimeout(timer); timer = null; const s = JSON.stringify(T); if (s !== hist[at]) { hist = hist.slice(Math.max(0, at - 99), at + 1); hist.push(s); at = hist.length - 1; } status(); }
function changed(now) {          // 데이터가 바뀌었을 때
  clearTimeout(timer);
  if (now) { A.refresh(); commit(); } else timer = setTimeout(() => { A.refresh(); commit(); }, 350);
  status();
}
const dirty = () => JSON.stringify(T) !== saved;
function status(text) {
  const d = dirty();
  stateEl.textContent = text || (saving ? '저장하는 중' : d ? '저장하지 않은 변경이 있습니다' : '모두 저장되었습니다');
  stateEl.classList.toggle('dirty', d);
  showWs();
  saveBtn.disabled = !d || saving; undoBtn.disabled = at <= 0; redoBtn.disabled = at >= hist.length - 1;
}
function load(json) {
  const o = JSON.parse(json);
  for (const k of Object.keys(T)) delete T[k];
  Object.assign(T, o);
  fixSel(); A.refresh(); render();
}
function step(d) { commit(); const n = at + d; if (n < 0 || n >= hist.length) return; at = n; load(hist[at]); status(); }
async function save() {
  commit();
  if (!dirty() || saving) return;
  const snap = JSON.stringify(T); saving = true; status();
  try {
    const r = await api('/api/save', { rev, tour: JSON.parse(snap) });
    rev = r.rev; saved = snap; toast('저장했습니다');
  } catch (e) {
    if (e.status === 409) conflict(); else toast(e.message, true);
  } finally { saving = false; status(); }
}
function conflict() {
  const d = h('dialog', { className: 'eDialog' },
    h('h2', {}, '다른 곳에서 먼저 고쳤습니다'),
    h('p', {}, '에디터를 연 뒤에 tour.js가 바뀌었습니다. 예를 들어 Claude Code가 고쳤을 수 있습니다.'),
    h('div', { className: 'row' },
      btn('새로 불러오기', () => { saved = JSON.stringify(T); location.reload(); }, 'primary', { title: '여기서 저장하지 않은 변경은 사라집니다' }),
      btn('내 것으로 저장', guard(async () => { rev = (await api('/api/state')).rev; d.close(); await save(); }), '', { title: '먼저 바뀐 내용은 backup 폴더에 남습니다' }),
      btn('닫기', () => d.close())),
    h('p', { className: 'sub' }, '새로 불러오면 여기서 저장하지 않은 변경이 사라집니다. 내 것으로 저장하면 먼저 바뀐 내용은 backup 폴더에 남습니다.'));
  d.onclose = () => d.remove();
  document.body.append(d); d.showModal();
}
addEventListener('beforeunload', e => { if (dirty()) e.preventDefault(); });
addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey)) return;
  const k = e.key.toLowerCase(), typing = e.target.closest && e.target.closest('input,textarea');
  if (k === 's') { e.preventDefault(); save(); }
  else if (!typing && k === 'z') { e.preventDefault(); step(e.shiftKey ? 1 : -1); }
  else if (!typing && k === 'y') { e.preventDefault(); step(1); }
});

// ── 선택 ───────────────────────────────────────────────
let tab = 'spot', sel = null;       // sel: {type:'point'|'link', i}
const spot = () => T.spots[A.spot];
const listOf = type => type === 'point' ? spot().points : spot().links;
const selected = () => sel && spot() ? listOf(sel.type)[sel.i] : null;
function fixSel() { if (!selected()) sel = null; }
let qi = null;                      // 고치는 퀴즈 문항
ed.isSelected = ref => !!ref && (ref === T.quiz ? tab === 'quiz' : ref === selected());
ed.select = item => { if (item) pickRef(item.type, item.ref); else if (sel) { sel = null; render(); } };
ed.dragEnd = item => { pickRef(item.type, item.ref); changed(true); };
let arriving = null;
ed.spot = () => { if (!arriving) sel = null; render(); };
function pickRef(type, ref) {
  if (type === 'quiz') { tab = 'quiz'; sel = null; qi = null; render(); body.scrollTop = 0; return; }
  const i = listOf(type).indexOf(ref); if (i < 0) return; tab = 'spot'; sel = { type, i }; render(); body.scrollTop = 0;
}
async function look(yaw, pitch) { const c = V.cam, y = c.yaw, p = c.pitch, d = norm180(yaw - y); await A.tween(450, k => { c.yaw = norm180(y + d * k); c.pitch = p + (pitch - p) * k; }); }
function setPreview(on) {
  if (on && rec) return toast('녹음을 먼저 끝내 주세요', true);
  ed.on = !on; document.body.classList.toggle('editing', !on); dock.hidden = on; backBtn.hidden = !on; A.closePoint();
  if (A.lang !== ws) A.setLang(ws); showLang();   // 작업 공간의 언어로 보여 준다
  body.querySelectorAll('audio').forEach(a => a.pause());
}

// ── 입력 칸 ────────────────────────────────────────────
function field(label, obj, key, opt = {}) {
  const el = h(opt.rows ? 'textarea' : 'input', { value: obj[key] ?? '', ...(opt.rows ? { rows: opt.rows } : {}), ...(opt.aria ? { 'aria-label': opt.aria } : {}) });
  el.oninput = () => { obj[key] = el.value; changed(); if (opt.after) opt.after(); };
  el.onchange = commit;
  return h('label', { className: 'f' }, label, el);
}
function numField(label, obj, key, min, max, def = 0) {
  const el = h('input', { type: 'number', step: '0.5', min, max, value: obj[key] ?? def });
  el.onchange = () => { const v = parseFloat(el.value); if (isFinite(v)) { obj[key] = r1(Math.max(min, Math.min(max, v))); changed(true); } el.value = obj[key] ?? def; };
  return h('label', { className: 'f' }, label, el);
}
function pickFiles(accept, multiple) {
  return new Promise(res => { const i = h('input', { type: 'file', accept, multiple }); i.onchange = () => res([...i.files]); i.oncancel = () => res([]); i.click(); });
}
async function send(kind, file, name) {
  const max = kind === 'audio' ? 60 : 40;
  if (file.size > max * 1048576) throw new Error(`파일이 너무 큽니다. ${max}MB까지 넣을 수 있습니다.`);
  return (await api(`/api/upload?kind=${kind}&name=${encodeURIComponent(name || file.name)}`, file, true)).path;
}

// ── 화면: 장소 ─────────────────────────────────────────
function render() {
  if (rec) stopRec();   // 화면을 옮기면 그때까지의 녹음을 넣는다
  body.replaceChildren();
  const cv = A.src[A.spot] && A.src[A.spot].video; if (cv && cv.paused && tab !== 'video') cv.play().catch(() => {});
  if (arriving) return renderArrive();
  const tabs = [['spot', '장소'], ['video', '영상 수정 요청'], ['quiz', '퀴즈'], ['tour', '투어 정보']];
  body.append(h('nav', { className: 'tabs' }, tabs.map(([k, n]) => btn(k === 'video' && openCount() ? `${n} ${openCount()}` : n, () => { tab = k; if (k !== 'spot') sel = null; qi = null; render(); }, '', { 'aria-pressed': String(tab === k) }))));
  if (!spot()) return;
  if (tab === 'tour') return renderTour();
  if (tab === 'video') return renderVideo();
  if (tab === 'quiz') return renderQuiz();
  if (!sel) return renderSpot();
  return sel.type === 'point' ? renderPoint(selected()) : renderLink(selected());
}
function renderSpot() {
  const s = spot();
  const list = (type, arr, text) => h('ul', { className: 'items' }, arr.map((o, i) => {
    const b = btn('', () => { sel = { type, i }; render(); look(o.yaw, type === 'point' ? o.pitch : -6); }, 'item');
    const [name, sub, warn, ic] = text(o);
    if (ic) b.append(icon(ic));
    b.append(h('b', {}, name), h('span', { className: warn ? 'warn' : '' }, sub));
    return h('li', {}, b);
  }));
  const left = (n, ok) => ws === 'en' && n ? [`빠진 번역 ${n}`, true] : ok;
  body.append(
    h('p', { className: 'sub' }, '다른 장소는 왼쪽 아래 이름을 눌러 이동하세요. 화면의 표식은 눌러서 고르고, 끌어서 옮깁니다.'),
    ...[shared('지점과 화살표의 추가, 삭제, 위치는 KOR와 함께 쓰므로 여기서 바꾸면 KOR에서도 바뀝니다.')].filter(Boolean),
    textField('장소 이름', s, 'name'),
    h('div', { className: 'f' }, '처음 보는 방향', btn('지금 보는 방향으로 정하기', () => { s.startYaw = r1(V.cam.yaw); s.startPitch = r1(V.cam.pitch); changed(true); toast('처음 보는 방향을 바꿨습니다'); })),
    h('h3', {}, '해설 지점'),
    list('point', s.points, p => [N(p, 'label') || '이름 없음', ...left(lacksPoint(p), [describe(p), !!typeWarn(p)]), A.iconOf(p, ws)]),
    btn('해설 지점 추가', addPoint),
    h('h3', {}, '이동 화살표'),
    list('link', s.links, l => [N(l, 'label') || N(T.spots[l.to], 'name'), ...left(lacks(l, 'label'), [`${N(T.spots[l.to], 'name')} 방향`, false])]),
    Object.keys(T.spots).length > 1 ? btn('이동 화살표 추가', addLink) : null);
}
function addPoint() {
  const s = spot(), ids = new Set(Object.values(T.spots).flatMap(x => x.points.map(p => p.id)));
  let n = s.points.length + 1; while (ids.has(`${A.spot}-${n}`)) n++;
  s.points.push({ id: `${A.spot}-${n}`, label: '새 해설', ...(ws === 'en' ? { labelEn: 'New point' } : {}), yaw: r1(V.cam.yaw), pitch: r1(V.cam.pitch), text: '', audio: '', photos: [] });
  sel = { type: 'point', i: s.points.length - 1 }; changed(true); render();
}
function addLink() {
  const s = spot(), used = s.links.map(l => l.to), others = Object.keys(T.spots).filter(k => k !== A.spot);
  s.links.push({ to: others.find(k => !used.includes(k)) || others[0], label: '', yaw: r1(V.cam.yaw), pitch: -17, arriveYaw: 0 });
  const l = s.links[s.links.length - 1]; l.arriveYaw = T.spots[l.to].startYaw || 0;
  sel = { type: 'link', i: s.links.length - 1 }; changed(true); render();
}
function remove() { const name = N(selected(), 'label') || '화살표'; listOf(sel.type).splice(sel.i, 1); sel = null; changed(true); render(); toast(`KOR와 ENG에서 지웠습니다: ${name}. 되돌리기로 되살릴 수 있습니다.`); }
const back = () => btn('‹ 목록으로', () => { sel = null; render(); }, 'link');
function position(o, link) {
  return h('details', {}, h('summary', {}, '위치'),
    h('p', { className: 'sub' }, `화면에서 표식을 끌어 옮기는 것이 가장 쉽습니다.${ws === 'en' ? ' 위치는 KOR와 함께 씁니다.' : ''}`),
    btn('지금 보는 화면 가운데로 옮기기', () => { o.yaw = r1(V.cam.yaw); o.pitch = link ? Math.max(-60, Math.min(-8, r1(V.cam.pitch))) : r1(V.cam.pitch); changed(true); render(); }),
    h('div', { className: 'two' }, numField('좌우 각도', o, 'yaw', -180, 180), link ? numField('상하 각도', o, 'pitch', -60, -8, -17) : numField('상하 각도', o, 'pitch', -80, 80)));
}

// 업로드처럼 시간이 걸리는 일이 끝났을 때, 그사이 다른 화면을 열었거나 되돌리기를 했어도 시작한 지점에 넣는다
function apply(p, fn) {
  const cur = [...Object.values(T.spots).flatMap(x => x.points), ...(T.quiz && T.quiz.items || [])].find(x => x === p || p.id && x.id === p.id);
  if (!cur) throw new Error('파일은 올렸지만 넣을 곳이 지워져 연결하지 못했습니다.');
  fn(cur); changed(true);
  if (!arriving && tab === 'spot' && (!sel || selected() === cur) || !arriving && tab === 'quiz' && qi !== null && T.quiz && T.quiz.items[qi] === cur) render();
}
// ── 유형과 아이콘 ──────────────────────────────────────
function icon(k) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'ic'); svg.setAttribute('aria-hidden', 'true');
  for (const [d, cls] of [[ICONS[k].fill, 'fi'], [ICONS[k].line, 'li']]) if (d) { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); e.setAttribute('class', cls); svg.append(e); }
  return svg;
}
const describe = p => { const k = A.partsOf(p, ws), n = A.photosOf(p, ws).length; return k.length ? k.map(x => x === 'photo' && n > 1 ? `사진 ${n}장` : ICONS[x].name).join(', ') : '내용 없음'; };
// 고른 유형과 실제 내용이 다르면 알려 준다
function typeWarn(p) {
  const k = A.partsOf(p, ws), c = A.own(p, 'icon', ws);
  if (!k.length) return '아직 음성, 사진, 글이 없습니다.';
  if (c && A.iconOf(p, ws) === c && c !== A.autoIcon(p, ws)) return `고른 유형은 "${ICONS[c].name}"이고, 실제로 들어 있는 내용은 ${describe(p)}입니다.`;
  return '';
}
let syncType = () => {};
function typeBox(p) {
  const note = h('p', { className: 'sub' }), tail = h('div', {}), group = h('div', { className: 'types', role: 'radiogroup', 'aria-label': '유형' });
  const opt = (k, label) => {
    const b = h('button', { type: 'button', role: 'radio', onclick: () => { if (ws === 'en') p.iconEn = k; else if (k) p.icon = k; else delete p.icon; changed(true); show(); } });
    b.dataset.k = k; b.append(h('span', { className: 'ring' }), h('span', {}, label)); return b;
  };
  group.append(opt('', '자동'), ...Object.entries(ICONS).map(([k, v]) => opt(k, v.name)));
  const show = () => {
    const cur = A.iconOf(p, ws), chosen = A.own(p, 'icon', ws) === cur ? cur : '';
    for (const b of group.children) {
      const k = b.dataset.k; b.setAttribute('aria-checked', String(k === chosen)); b.firstChild.replaceChildren(icon(k || A.autoIcon(p, ws)));
    }
    const w = typeWarn(p);
    note.textContent = w || (chosen ? `"${ICONS[chosen].name}" 아이콘으로 고정했습니다.` : `들어 있는 내용(${describe(p)})에 맞춰 아이콘이 바뀝니다.`);
    note.classList.toggle('err', !!w);
    tail.replaceChildren(...[follow(p, 'icon', '유형을')].filter(Boolean));
  };
  syncType = () => { if (group.isConnected) show(); };
  show();
  return h('div', { className: 'f' }, group, note, tail);
}
// ── 화면: 해설 지점 ────────────────────────────────────
function renderPoint(p) {
  p.photos = p.photos || [];
  body.append(back(), h('h3', {}, '해설 지점'), textField('이름', p, 'label'),
    h('h3', {}, '유형'), typeBox(p),
    h('h3', {}, '음성'), audioBox(p), h('h3', {}, '사진'), photoBox(p),
    h('h3', {}, '설명문'), textBox(p), h('h3', {}, '배치'), position(p),
    btn('이 해설 지점 지우기', remove, 'danger'), ...[shared('지우면 KOR에서도 지워집니다.')].filter(Boolean));
}
function textBox(p) {
  const tip = h('p', { className: 'sub' }, '음성, 사진, 설명문이 모두 있으면 설명문은 두 줄만 보이고 "더보기"로 펼쳐집니다.');
  return h('div', { className: 'f' }, textField('', p, 'text', { rows: ws === 'en' ? 9 : 6, after: () => syncType(), aria: '설명문' }), tip);
}
// textKey: 글로 음성을 만들 때 읽을 글 (해설 지점은 설명문, 퀴즈는 해설)
function audioBox(p, textKey = 'text', textName = '설명문') {
  const box = h('div', { className: 'box' });
  const key = K('audio'), w = ws, cur = A.audioOf(p, ws);      // 시작한 작업 공간에 넣는다
  const set = path => apply(p, o => { o[key] = path; });
  if (cur) {
    const a = h('audio', { controls: true, preload: 'metadata', src: cur }), name = h('p', { className: 'sub path' }, cur);
    a.onerror = () => { name.textContent = `재생할 수 없는 파일입니다: ${cur}`; name.classList.add('err'); };
    box.append(a, name);
  } else box.append(h('p', { className: 'sub' }, '아직 음성이 없습니다.'));
  const fol = follow(p, 'audio', '음성을'); if (fol) box.append(fol);
  const status = h('p', { className: 'sub', hidden: true });
  const tts = btn('글로 음성 만들기', guard(async () => {
    const text = (w === 'en' ? p[textKey + 'En'] : p[textKey]) || '';
    if (!text.trim()) throw new Error(`${w === 'en' ? '영어 ' : ''}${textName}을 먼저 써 주세요.`);
    if (w === 'en' && !(await api('/api/state')).tts) throw new Error('영어 음성을 만들려면 edit.bat 창을 닫고 다시 열어 주세요.');
    tts.disabled = true; tts.textContent = '만드는 중';
    try { const r = await api('/api/tts', { text, lang: w, name: w === 'en' ? `${p.id}-en` : p.id }); set(r.path); toast('글로 음성을 만들었습니다'); }
    finally { tts.disabled = false; tts.textContent = '글로 음성 만들기'; }
  }));
  const recBtn = btn('녹음하기', guard(() => rec ? stopRec() : startRec(`${p.id || 'voice'}${w === 'en' ? '-en' : ''}`, recBtn, status, set)));
  box.append(status, h('div', { className: 'row' },
    btn('파일 고르기', guard(async () => { const [f] = await pickFiles(AUDIO_EXT); if (f) { set(await send('audio', f)); toast('음성을 바꿨습니다'); } })),
    navigator.mediaDevices && window.MediaRecorder ? recBtn : null, tts,
    cur ? btn('빼기', () => set('')) : null));
  dropTarget(box, /^audio\//, guard(async ([f]) => { set(await send('audio', f)); toast('음성을 바꿨습니다'); }));
  return box;
}
// 녹음: 어느 기기에서나 재생되도록 WAV 로 바꿔 올린다
let rec = null;
async function startRec(id, button, status, set) {
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { throw new Error(e.name === 'NotFoundError' ? '연결된 마이크가 없습니다.' : '마이크를 쓸 수 없습니다. 브라우저에서 마이크를 허용해 주세요.'); }
  if (!button.isConnected) { stream.getTracks().forEach(t => t.stop()); return; }
  body.querySelectorAll('audio').forEach(a => a.pause());
  const m = new MediaRecorder(stream), chunks = [], t0 = Date.now();
  const tick = setInterval(() => { status.textContent = `녹음 중 ${Math.floor((Date.now() - t0) / 1000)}초`; }, 250);
  rec = { m };
  status.hidden = false; status.textContent = '녹음 중 0초'; button.textContent = '녹음 끝내기'; button.classList.add('rec');
  m.ondataavailable = e => chunks.push(e.data);
  m.onstop = guard(async () => {
    if (rec && rec.m === m) rec = null;
    clearInterval(tick); stream.getTracks().forEach(t => t.stop());
    button.textContent = '녹음하기'; button.classList.remove('rec'); status.hidden = true;
    const path = await send('audio', await toWav(new Blob(chunks, { type: m.mimeType })), `${id}-rec.wav`);
    set(path);
    toast('녹음을 넣었습니다');
  });
  m.start();
}
function stopRec() { const r = rec; rec = null; if (r && r.m.state !== 'inactive') r.m.stop(); }
async function toWav(blob) {
  const RATE = 24000, ac = new AudioContext(), src = await ac.decodeAudioData(await blob.arrayBuffer()); ac.close();
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(src.duration * RATE)), RATE), n = off.createBufferSource();
  n.buffer = src; n.connect(off.destination); n.start();
  const d = (await off.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + d.length * 2));
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
  return new Blob([v], { type: 'audio/wav' });
}
function photoBox(p) {
  const box = h('div', { className: 'box' });
  const w = ws, list = A.own(p, 'photos', ws) || [];
  // ENG에서 처음 고치면 KOR 사진 목록을 베껴 따로 쓴다
  const mine = o => w === 'en' ? (o.photosEn = o.photosEn || clone(o.photos || [])) : (o.photos = o.photos || []);
  const add = async files => { for (const f of files) { const src = await send('photo', f); apply(p, o => { mine(o).push({ src, caption: '' }); }); } toast(`사진 ${files.length}장을 넣었습니다`); };
  const fol = follow(p, 'photos', '사진을'); if (fol) box.append(fol);
  list.forEach((f, i) => {
    const move = d => { const a = mine(p); a.splice(i + d, 0, a.splice(i, 1)[0]); changed(true); render(); };
    const img = h('img', { src: f.src, alt: '' });
    img.onerror = () => img.replaceWith(h('div', { className: 'noimg' }, '사진 없음'));
    box.append(h('div', { className: 'photo' }, img,
      h('div', {}, textField('사진 설명', f, 'caption', { quiet: true }),
        h('div', { className: 'row' },
          btn('↑', () => move(-1), 'sm', { disabled: i === 0, title: '앞으로', 'aria-label': '앞으로' }),
          btn('↓', () => move(1), 'sm', { disabled: i === list.length - 1, title: '뒤로', 'aria-label': '뒤로' }),
          btn('바꾸기', guard(async () => { const [n] = await pickFiles(PHOTO_EXT); if (n) { const old = f.src, src = await send('photo', n); apply(p, o => { const x = mine(o).find(y => y.src === old); if (x) x.src = src; }); } }), 'sm'),
          btn('빼기', () => { mine(p).splice(i, 1); changed(true); render(); }, 'sm')))));
  });
  if (!list.length) box.append(h('p', { className: 'sub' }, '아직 사진이 없습니다.'));
  box.append(btn('사진 추가', guard(async () => { const fs = await pickFiles(PHOTO_EXT, true); if (fs.length) await add(fs); })));
  dropTarget(box, /^image\//, guard(add));
  return box;
}
function dropTarget(box, type, fn) {
  box.ondragover = e => { e.preventDefault(); box.classList.add('over'); };
  box.ondragleave = e => { if (!box.contains(e.relatedTarget)) box.classList.remove('over'); };
  box.ondrop = e => { e.preventDefault(); e.stopPropagation(); box.classList.remove('over'); const fs = [...e.dataTransfer.files].filter(f => type.test(f.type)); if (fs.length) fn(fs); else toast('넣을 수 없는 파일입니다', true); };
}
for (const ev of ['dragover', 'drop']) addEventListener(ev, e => e.preventDefault());   // 엉뚱한 곳에 놓아 화면이 바뀌는 것 방지

// ── 화면: 이동 화살표 ──────────────────────────────────
function renderLink(l) {
  const s = h('select', {}, Object.entries(T.spots).filter(([k]) => k !== A.spot).map(([k, v]) => h('option', { value: k }, N(v, 'name'))));
  s.value = l.to;
  s.onchange = () => { l.to = s.value; l.arriveYaw = T.spots[l.to].startYaw || 0; changed(true); render(); };
  body.append(back(), h('h3', {}, '이동 화살표'),
    h('label', { className: 'f' }, '이동할 장소', s), textField('이름표', l, 'label'),
    h('div', { className: 'f' }, '도착해서 볼 방향', btn('가서 정하기', async () => { const here = A.spot, i = sel.i; arriving = { from: here, i }; await A.go(l.to, l); if (A.spot !== l.to) arriving = null; render(); })),
    h('h3', {}, '배치'), position(l, true), btn('이 화살표 지우기', remove, 'danger'), ...[shared('이동할 장소, 방향, 위치는 KOR와 함께 씁니다. 지우면 KOR에서도 지워집니다.')].filter(Boolean));
}
function renderArrive() {
  const { from, i } = arriving, l = T.spots[from].links[i];
  const done = async keep => {
    if (A.busy) return;
    if (keep) { l.arriveYaw = r1(V.cam.yaw); commit(); }
    await A.go(from);
    arriving = null; sel = { type: 'link', i }; render(); status(); look(l.yaw, -6);
    if (keep) toast('도착해서 볼 방향을 바꿨습니다');
  };
  body.append(h('h3', {}, '도착해서 볼 방향'), h('p', {}, `"${N(T.spots[from], 'name')}"에서 왔을 때 처음 보일 방향으로 화면을 돌린 뒤 눌러 주세요.`),
    h('div', { className: 'row' }, btn('이 방향으로 정하기', () => done(true), 'primary'), btn('그만두기', () => done(false))));
}

// ── 화면: 투어 정보 ────────────────────────────────────
function renderTour() {
  const s = h('select', {}, Object.entries(T.spots).map(([k, v]) => h('option', { value: k }, N(v, 'name'))));
  s.value = T.start; s.onchange = () => { T.start = s.value; changed(true); };
  body.append(textField('제목', T, 'title'), textField('첫 화면 안내 글', T, 'subtitle'), h('label', { className: 'f' }, '시작 장소', s),
    h('p', { className: 'sub' }, '새 장소를 추가하려면 360 영상을 변환해야 합니다. "영상 수정 요청"에 적어 두고 Claude Code에 맡겨 주세요.'));
}

// ── 화면: 퀴즈 ─────────────────────────────────────────
function renderQuiz() {
  const z = T.quiz, items = z && (z.items = z.items || []);
  if (!z) {
    body.append(h('p', { className: 'sub' }, '아직 퀴즈가 없습니다.'), btn('퀴즈 만들기', () => { T.quiz = { label: '퀴즈', labelEn: 'Quiz', spot: A.spot, yaw: r1(V.cam.yaw), pitch: r1(V.cam.pitch), items: [] }; changed(true); render(); }, 'primary'));
    return;
  }
  if (qi !== null && !items[qi]) qi = null;
  if (qi !== null) return renderQuestion(items[qi], items);
  const ready = new Set(A.quizItems());
  const add = () => { let n = items.length + 1; while (items.some(q => q.id === `quiz-${n}`)) n++; items.push({ id: `quiz-${n}`, text: '', choices: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }], answer: 0, why: '', audio: '' }); qi = items.length - 1; changed(true); render(); body.scrollTop = 0; };
  const s = h('select', {}, Object.entries(T.spots).map(([k, v]) => h('option', { value: k }, N(v, 'name')))); s.value = z.spot;
  s.onchange = () => { z.spot = s.value; changed(true); };
  body.append(
    h('p', { className: 'sub' }, '방문자가 모든 장소를 둘러본 뒤, 아래에서 정한 장소에 퀴즈 버튼이 나타납니다. 에디터와 미리보기에서는 늘 보입니다.'),
    textField('이름', z, 'label'),
    h('h3', {}, '문항'),
    h('ul', { className: 'items' }, items.map((q, i) => {
      const n = ws === 'en' ? lacksQuiz(q) : 0, ok = ready.has(q);
      return h('li', {}, h('button', { type: 'button', className: 'item', onclick: () => { qi = i; render(); body.scrollTop = 0; } },
        h('b', {}, `${i + 1}. ${N(q, 'text') || '문제 없음'}`), h('span', { className: !ok || n ? 'warn' : '' }, !ok ? '덜 채움' : n ? `빠진 번역 ${n}` : '')));
    })),
    btn('문항 추가', add),
    h('h3', {}, '버튼 위치'),
    h('label', { className: 'f' }, '버튼이 나타날 장소', s),
    btn('지금 보는 화면 가운데에 놓기', () => { z.spot = A.spot; z.yaw = r1(V.cam.yaw); z.pitch = r1(V.cam.pitch); changed(true); render(); }),
    h('p', { className: 'sub' }, '화면의 퀴즈 버튼을 끌어서도 옮길 수 있습니다.'));
  const sh = shared('문항의 추가, 삭제, 순서, 정답과 버튼 위치는 KOR와 함께 씁니다.'); if (sh) body.append(sh);
}
function renderQuestion(q, items) {
  q.choices = q.choices || [];
  const i = qi, move = d => { items.splice(i + d, 0, items.splice(i, 1)[0]); qi = i + d; changed(true); render(); };
  const list = h('div', { className: 'box', role: 'radiogroup', 'aria-label': '정답' });
  q.choices.forEach((c, n) => {
    const r = h('input', { type: 'radio', name: 'qans', checked: q.answer === n }); r.onchange = () => { q.answer = n; changed(true); };
    list.append(h('div', { className: 'choice' }, textField(`보기 ${n + 1}`, c, 'text'),
      h('div', { className: 'row' }, h('label', { className: 'ans' }, r, '정답'),
        q.choices.length > 2 ? btn('빼기', () => { q.choices.splice(n, 1); if (q.answer === n) { q.answer = -1; toast('정답을 다시 골라 주세요', true); } else if (q.answer > n) q.answer--; changed(true); render(); }, 'sm push') : null)));
  });
  if (q.choices.length < 6) list.append(btn('보기 추가', () => { q.choices.push({ text: '' }); changed(true); render(); }));
  body.append(btn('‹ 목록으로', () => { qi = null; render(); }, 'link'), h('h3', {}, `문항 ${i + 1}`),
    textField('문제', q, 'text', { rows: 3 }), h('h3', {}, '보기'), list,
    textField('해설 (답을 고른 뒤에 나옵니다)', q, 'why', { rows: 3 }),
    h('h3', {}, '해설 음성'), h('p', { className: 'sub' }, '정답을 고르면 재생됩니다. 틀리면 재생되지 않습니다.'), audioBox(q, 'why', '해설'),
    h('div', { className: 'row' }, btn('↑ 앞으로', () => move(-1), 'sm', { disabled: i === 0 }), btn('↓ 뒤로', () => move(1), 'sm', { disabled: i === items.length - 1 })),
    btn('이 문항 지우기', () => { items.splice(i, 1); qi = null; changed(true); render(); toast('문항을 지웠습니다. 되돌리기로 되살릴 수 있습니다.'); }, 'danger'));
  const sh = shared('정답, 순서, 추가와 삭제는 KOR와 함께 씁니다.'); if (sh) body.append(sh);
}

// ── 화면: 영상 수정 요청 ───────────────────────────────
const openCount = () => requests.filter(r => r.status !== 'done').length;
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
let vTimer, draft = {};
function renderVideo() {
  clearInterval(vTimer);
  const id = A.spot, v = A.src[id].video, d = draft[id] = draft[id] || { from: null, to: null, memo: '' };
  const range = h('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': '재생 위치' }), time = h('span', { className: 'time' });
  const pp = btn('', () => { if (v.paused) v.play().catch(() => {}); else v.pause(); tick(); });
  const tick = () => {
    if (!range.isConnected) { clearInterval(vTimer); return; }
    if (v.duration && document.activeElement !== range) range.value = v.currentTime / v.duration * 1000;
    time.textContent = `${fmt(v.currentTime)} / ${v.duration ? fmt(v.duration) : '-'}`;
    pp.textContent = v.paused ? '재생' : '멈춤';
  };
  range.oninput = () => { if (v.duration) { v.pause(); v.currentTime = range.value / 1000 * v.duration; tick(); } };
  range.onchange = () => range.blur();
  const mark = (key, label) => {
    const out = h('b', { className: 'time' }), x = btn('지우기', () => { d[key] = null; show(); }, 'sm');
    const show = () => { out.textContent = d[key] === null ? '정하지 않음' : fmt(d[key]); x.hidden = d[key] === null; };
    show();
    return h('div', { className: 'mark' }, btn(label, () => {
      const t = Math.round(v.currentTime * 100) / 100, n = { ...d, [key]: t };
      if (n.from !== null && n.to !== null && n.from >= n.to) return toast('시작이 끝보다 앞이어야 합니다', true);
      d[key] = t; show();
    }), out, x);
  };
  const memo = h('textarea', { rows: 4, value: d.memo, placeholder: '예: 앞부분에 사람이 지나가니 그 뒤부터 써 주세요' });
  memo.oninput = () => { d.memo = memo.value; };
  body.append(
    h('p', { className: 'sub' }, '영상 자르기는 여기에 적어 두고 Claude Code에 "영상 수정 요청 처리해 줘"라고 말하면 됩니다. 요청은 바로 저장됩니다.'),
    h('h3', {}, `${N(spot(), 'name')} 영상`),
    h('div', { className: 'box' }, range, h('div', { className: 'row' }, pp, btn('−0.5초', () => { v.pause(); v.currentTime = Math.max(0, v.currentTime - .5); }, 'sm'), btn('+0.5초', () => { v.pause(); v.currentTime = Math.min(v.duration || 0, v.currentTime + .5); }, 'sm'), time),
      mark('from', '여기부터 쓰기'), mark('to', '여기까지 쓰기')),
    h('label', { className: 'f' }, '메모', memo),
    btn('요청 남기기', guard(async () => {
      const r = await api('/api/requests', { add: { spot: id, memo: d.memo, from: d.from, to: d.to } });
      requests = r.requests; delete draft[id]; render(); toast('요청을 남겼습니다');
    }), 'primary'),
    h('h3', {}, '남긴 요청'),
    requests.length ? h('ul', { className: 'reqs' }, [...requests].reverse().map(r => h('li', { className: r.status === 'done' ? 'done' : '' },
      h('div', {}, h('b', {}, N(T.spots[r.spot] || {}, 'name') || r.spot || '전체'), ' ', r.status === 'done' ? '처리됨' : '기다리는 중'),
      r.from !== undefined || r.to !== undefined ? h('div', { className: 'time' }, `${r.from !== undefined ? fmt(r.from) : '처음'}부터 ${r.to !== undefined ? fmt(r.to) : '끝'}까지 쓰기`) : null,
      r.memo ? h('div', {}, r.memo) : null, r.reply ? h('div', { className: 'sub' }, r.reply) : null,
      btn('지우기', guard(async () => { requests = (await api('/api/requests', { remove: r.id })).requests; render(); }), 'sm')))) : h('p', { className: 'sub' }, '남긴 요청이 없습니다.'));
  tick(); vTimer = setInterval(tick, 200);
}
addEventListener('focus', async () => {
  try { const s = await api('/api/state'); if (JSON.stringify(s.requests) !== JSON.stringify(requests)) { requests = s.requests; if (tab === 'video' && !arriving) render(); } } catch (_) {}
});

// ── 시작 ───────────────────────────────────────────────
ed.on = true;
A.begin();
render(); status();
})();
