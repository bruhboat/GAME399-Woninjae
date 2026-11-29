'use strict';
// 투어 에디터 (?edit). 로컬 서버(server.py)의 /api 로 저장한다.
(async () => {
const A = window.__tour, { T, V, ed, ICONS } = A;
const AUDIO_EXT = '.mp3,.m4a,.wav,.ogg', PHOTO_EXT = '.jpg,.jpeg,.png,.webp';
const r1 = v => Math.round(v * 10) / 10;
const clone = o => JSON.parse(JSON.stringify(o));

// ── 에디터 글자 ────────────────────────────────────────
// 에디터의 글자는 작업 공간을 따른다: KOR 작업 공간은 한국어, ENG 작업 공간은 영어
let ws = 'ko';
const E = (ko, en) => ws === 'en' ? en : ko;
const ICON_EN = { audio: 'Audio', photo: 'Photo', text: 'Text', mix: '2 or more' };
const iname = k => ws === 'en' ? ICON_EN[k] || ICONS[k].name : ICONS[k].name;
// 서버(server.py)의 오류 글을 ENG 작업 공간에서 영어로 보여 준다
const SERVER_EN = [
  [/^투어 내용이 올바르지 않습니다\.$/, 'The tour data is not valid.'],
  [/^시작 장소가 없습니다\.$/, 'The start place is missing.'],
  [/^장소 정보가 올바르지 않습니다\.$/, 'Place data is not valid.'],
  [/^이동 화살표 정보가 올바르지 않습니다\.$/, 'Arrow data is not valid.'],
  [/^해설 지점 정보가 올바르지 않습니다\.$/, 'Point data is not valid.'],
  [/^그 사이 tour\.js가 다른 곳에서 바뀌었습니다\.$/, 'tour.js was changed elsewhere in the meantime.'],
  [/^(.+) 파일만 넣을 수 있습니다\.$/, 'Only $1 files can be added.'],
  [/^빈 파일입니다\.$/, 'The file is empty.'],
  [/^설명 글이 비어 있습니다\.$/, 'The text is empty.'],
  [/^글로 음성 만들기는 Windows에서만 됩니다\.$/, 'Text to speech only works on Windows.'],
  [/^음성을 만드는 데 시간이 너무 오래 걸립니다\.$/, 'Generating the speech is taking too long.'],
  [/^이 컴퓨터에서 한국어 음성을 만들 수 없습니다\.$/, 'This computer cannot generate Korean speech.'],
  [/^이 컴퓨터에서 영어 음성을 만들 수 없습니다\.$/, 'This computer cannot generate English speech.'],
  [/^구간이나 메모를 넣어 주세요\.$/, 'Add a time range or a memo.'],
  [/^요청 내용이 올바르지 않습니다\.$/, 'The request is not valid.'],
  [/^허용되지 않은 요청입니다\.$/, 'This request is not allowed.'],
  [/^길이를 알 수 없는 요청입니다\.$/, 'The request length is unknown.'],
  [/^파일이 너무 큽니다\. (\d+)MB까지 넣을 수 있습니다\.$/, 'The file is too large. The limit is $1 MB.'],
  [/^전송이 중간에 끊겼습니다\.$/, 'The upload was interrupted.'],
  [/^파일을 쓸 수 없습니다: (.*)$/, 'Cannot write the file: $1'],
  [/^없는 기능입니다\.$/, 'Unknown function.']
];
const serverMsg = m => { if (ws !== 'en' || !m) return m; const r = SERVER_EN.find(([re]) => re.test(m)); return r ? m.replace(r[0], r[1]) : m; };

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
  } catch (_) { throw new Error(E('서버에 연결할 수 없습니다. edit.bat 창이 열려 있는지 확인해 주세요.', 'Cannot connect to the server. Check that the edit.bat window is open.')); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(serverMsg(j.error) || E('저장 서버가 응답하지 않습니다. edit.bat으로 다시 열어 주세요.', 'The save server is not responding. Reopen the editor with edit.bat.')); e.status = r.status; throw e; }
  return j;
}
let toastT;
function toast(text, bad) { toastEl.textContent = text; toastEl.className = bad ? 'bad' : ''; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, bad ? 7000 : 2600); }
const guard = fn => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message, true); } };

// ── 틀 ─────────────────────────────────────────────────
document.head.append(h('link', { rel: 'stylesheet', href: 'css/editor.css' }));
const toastEl = h('div', { id: 'eToast', hidden: true, role: 'status' });
const body = h('div', { id: 'eBody' });
const saveBtn = btn('', () => save(), 'primary');
const undoBtn = btn('', () => step(-1)), redoBtn = btn('', () => step(1)), previewBtn = btn('', () => setPreview(true), 'push');
const stateEl = h('span', { id: 'eState' });
const wsBtns = { ko: btn('KOR', () => setWs('ko')), en: btn('ENG', () => setWs('en')) };
const wsGroup = h('div', { className: 'ws', role: 'group' }, wsBtns.ko, wsBtns.en);
const dock = h('aside', { id: 'editor' },
  h('header', {}, wsGroup, h('div', { className: 'row' }, saveBtn, undoBtn, redoBtn, previewBtn), stateEl),
  body);
const langBtn = btn('', () => { A.setLang(A.lang === 'en' ? 'ko' : 'en'); showLang(); });
const showLang = () => { langBtn.textContent = A.lang === 'en' ? E('KOR로 보기', 'View in KOR') : E('ENG로 보기', 'View in ENG'); };
const editBtn = btn('', () => setPreview(false), 'primary');
const backBtn = h('div', { id: 'eBack', hidden: true }, langBtn, editBtn);
// 작업 공간이 바뀔 때 틀의 글자를 바꾼다
function frame() {
  dock.lang = ws; backBtn.lang = ws;
  dock.setAttribute('aria-label', E('편집', 'Editor')); wsGroup.setAttribute('aria-label', E('작업 공간', 'Workspace'));
  saveBtn.textContent = E('저장', 'Save'); undoBtn.textContent = E('되돌리기', 'Undo'); redoBtn.textContent = E('다시 하기', 'Redo');
  previewBtn.textContent = E('미리보기', 'Preview'); editBtn.textContent = E('편집으로 돌아가기', 'Back to editing');
  showLang();
}
frame();
document.body.append(dock, backBtn, toastEl);
document.body.classList.add('editing');

let st;
try { st = await api('/api/state'); } catch (e) { body.append(h('p', { className: 'err' }, e.message)); saveBtn.disabled = undoBtn.disabled = redoBtn.disabled = wsBtns.ko.disabled = wsBtns.en.disabled = true; return; }
let rev = st.rev, requests = st.requests, clips = st.clips;

// ── 작업 공간 ──────────────────────────────────────────
// 글·음성·사진·유형은 언어마다 따로, 지점과 화살표의 위치·추가·삭제와 장소·영상은 두 언어가 함께 쓴다.
// ENG 음성(audioEn)·사진(photosEn)·유형(iconEn)은 ENG에서 처음 고칠 때 생기고, 그 전에는 KOR 것을 쓴다.
const lacks = (o, ...keys) => keys.filter(k => (o[k] || '').trim() && !(o[k + 'En'] || '').trim()).length;
const lacksPoint = p => lacks(p, 'label', 'text') + (p.photosEn || p.photos || []).reduce((n, f) => n + lacks(f, 'caption'), 0);
const N = (o, k) => ws === 'en' && (o[k + 'En'] || '').trim() || o[k] || '';   // 지금 작업 공간의 글
const lacksSpot = s => lacks(s, 'name') + s.links.reduce((n, l) => n + lacks(l, 'label'), 0) + s.points.reduce((n, p) => n + lacksPoint(p), 0);
const lacksQuiz = q => lacks(q, 'text', 'why') + (q.choices || []).reduce((n, c) => n + lacks(c, 'text'), 0);
const lacksAll = () => lacks(T, 'title', 'subtitle') + (T.quiz ? lacks(T.quiz, 'label') + (T.quiz.items || []).reduce((n, q) => n + lacksQuiz(q), 0) : 0) + Object.values(T.spots).reduce((n, s) => n + lacksSpot(s), 0);
const missing = n => E(`빠진 번역 ${n}`, `${n} missing`);
function showWs() {
  const n = lacksAll();
  wsBtns.en.textContent = n ? `ENG · ${missing(n)}` : 'ENG';
  for (const k of ['ko', 'en']) wsBtns[k].setAttribute('aria-pressed', String(ws === k));
}
function setWs(w) {
  if (w === ws) return;
  if (rec) return toast(E('녹음을 먼저 끝내 주세요', 'Stop the recording first'), true);
  if (arriving) return toast(E('도착해서 볼 방향을 먼저 정해 주세요', 'Set the arrival view first'), true);
  commit(); ws = w; frame();
  A.setLang(w); render(); body.scrollTop = 0; status();
}
// KOR: 한국어 칸. ENG: 한국어 원문을 보여 주고 그 아래에 영어를 쓴다
function textField(label, o, key, opt = {}) {
  if (ws === 'ko') return field(label, o, key, opt);
  const ko = (o[key] || '').trim();
  return h('div', { className: 'pair' }, label && !opt.quiet ? h('div', { className: 'plabel' }, label) : null,
    ko || !opt.quiet ? h('p', { className: 'ko' + (ko ? '' : ' none') }, ko || 'No Korean text') : null,
    field(opt.quiet ? `${label || ''} ENG`.trim() : 'ENG', o, key + 'En', opt));
}
// ENG 작업 공간에서만 보이는 안내
const shared = text => ws === 'en' ? h('p', { className: 'sub shared' }, text) : null;
const K = key => ws === 'en' ? key + 'En' : key;
// ENG에서: KOR 것을 함께 쓰는지, 따로 쓰는지 알려 주고 되돌릴 수 있게 한다 (what: 영어 이름)
function follow(p, key, what) {
  if (ws !== 'en') return null;
  if (p[key + 'En'] === undefined) return h('p', { className: 'sub' }, `Currently uses the KOR ${what}. Changes made here apply to ENG only.`);
  return h('div', { className: 'row' }, h('span', { className: 'sub' }, 'Set separately for ENG.'), btn('Same as KOR', () => { delete p[key + 'En']; changed(true); render(); }, 'sm'));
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
  stateEl.textContent = text || (saving ? E('저장하는 중', 'Saving') : d ? E('저장하지 않은 변경이 있습니다', 'Unsaved changes') : E('모두 저장되었습니다', 'All changes saved'));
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
    rev = r.rev; saved = snap; toast(E('저장했습니다', 'Saved'));
  } catch (e) {
    if (e.status === 409) conflict(); else toast(e.message, true);
  } finally { saving = false; status(); }
}
function conflict() {
  const d = h('dialog', { className: 'eDialog', lang: ws },
    h('h2', {}, E('다른 곳에서 먼저 고쳤습니다', 'Changed somewhere else first')),
    h('p', {}, E('에디터를 연 뒤에 tour.js가 바뀌었습니다. 예를 들어 Claude Code가 고쳤을 수 있습니다.', 'tour.js changed after the editor was opened. For example, Claude Code may have edited it.')),
    h('div', { className: 'row' },
      btn(E('새로 불러오기', 'Reload'), () => { saved = JSON.stringify(T); location.reload(); }, 'primary', { title: E('여기서 저장하지 않은 변경은 사라집니다', 'Unsaved changes here will be lost') }),
      btn(E('내 것으로 저장', 'Save mine'), guard(async () => { rev = (await api('/api/state')).rev; d.close(); await save(); }), '', { title: E('먼저 바뀐 내용은 backup 폴더에 남습니다', 'The other changes are kept in the backup folder') }),
      btn(E('닫기', 'Close'), () => d.close())),
    h('p', { className: 'sub' }, E('새로 불러오면 여기서 저장하지 않은 변경이 사라집니다. 내 것으로 저장하면 먼저 바뀐 내용은 backup 폴더에 남습니다.', 'Reloading discards the unsaved changes here. Saving yours keeps the other changes in the backup folder.')));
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
  if (on && rec) return toast(E('녹음을 먼저 끝내 주세요', 'Stop the recording first'), true);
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
  if (file.size > max * 1048576) throw new Error(E(`파일이 너무 큽니다. ${max}MB까지 넣을 수 있습니다.`, `The file is too large. The limit is ${max} MB.`));
  return (await api(`/api/upload?kind=${kind}&name=${encodeURIComponent(name || file.name)}`, file, true)).path;
}

// ── 화면: 장소 ─────────────────────────────────────────
function render() {
  if (rec) stopRec();   // 화면을 옮기면 그때까지의 녹음을 넣는다
  body.replaceChildren();
  const cv = A.src[A.spot] && A.src[A.spot].video; if (cv && cv.paused && tab !== 'video') cv.play().catch(() => {});
  if (arriving) return renderArrive();
  const tabs = [['spot', E('장소', 'Place')], ['video', E('영상 수정 요청', 'Video requests')], ['quiz', E('퀴즈', 'Quiz')], ['tour', E('투어 정보', 'Tour info')]];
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
  const left = (n, ok) => ws === 'en' && n ? [missing(n), true] : ok;
  body.append(
    h('p', { className: 'sub' }, E('다른 장소는 왼쪽 아래 이름을 눌러 이동하세요. 화면의 표식은 눌러서 고르고, 끌어서 옮깁니다.', 'To go to another place, click its name at the bottom left. Click a marker on screen to select it, and drag it to move it.')),
    ...[shared('Adding, deleting and positioning points and arrows is shared with KOR, so changes here also change KOR.')].filter(Boolean),
    textField(E('장소 이름', 'Place name'), s, 'name'),
    h('div', { className: 'f' }, E('처음 보는 방향', 'Starting view'), btn(E('지금 보는 방향으로 정하기', 'Use the current view'), () => { s.startYaw = r1(V.cam.yaw); s.startPitch = r1(V.cam.pitch); changed(true); toast(E('처음 보는 방향을 바꿨습니다', 'Starting view updated')); })),
    h('h3', {}, E('해설 지점', 'Points')),
    list('point', s.points, p => [N(p, 'label') || E('이름 없음', 'Untitled'), ...left(lacksPoint(p), [describe(p), !!typeWarn(p)]), A.iconOf(p, ws)]),
    btn(E('해설 지점 추가', 'Add point'), addPoint),
    h('h3', {}, E('이동 화살표', 'Arrows')),
    list('link', s.links, l => [N(l, 'label') || N(T.spots[l.to], 'name'), ...left(lacks(l, 'label'), [E(`${N(T.spots[l.to], 'name')} 방향`, `To ${N(T.spots[l.to], 'name')}`), false])]),
    Object.keys(T.spots).length > 1 ? btn(E('이동 화살표 추가', 'Add arrow'), addLink) : null);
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
function remove() { const name = N(selected(), 'label') || E('화살표', 'Arrow'); listOf(sel.type).splice(sel.i, 1); sel = null; changed(true); render(); toast(E(`KOR와 ENG에서 지웠습니다: ${name}. 되돌리기로 되살릴 수 있습니다.`, `Deleted from KOR and ENG: ${name}. Use Undo to bring it back.`)); }
const back = () => btn(E('‹ 목록으로', '‹ Back to list'), () => { sel = null; render(); }, 'link');
function position(o, link) {
  return h('details', {}, h('summary', {}, E('위치', 'Position')),
    h('p', { className: 'sub' }, E('화면에서 표식을 끌어 옮기는 것이 가장 쉽습니다.', 'Dragging the marker on screen is the easiest way. The position is shared with KOR.')),
    btn(E('지금 보는 화면 가운데로 옮기기', 'Move to the center of the current view'), () => { o.yaw = r1(V.cam.yaw); o.pitch = link ? Math.max(-60, Math.min(-8, r1(V.cam.pitch))) : r1(V.cam.pitch); changed(true); render(); }),
    h('div', { className: 'two' }, numField(E('좌우 각도', 'Horizontal angle'), o, 'yaw', -180, 180), link ? numField(E('상하 각도', 'Vertical angle'), o, 'pitch', -60, -8, -17) : numField(E('상하 각도', 'Vertical angle'), o, 'pitch', -80, 80)));
}

// 업로드처럼 시간이 걸리는 일이 끝났을 때, 그사이 다른 화면을 열었거나 되돌리기를 했어도 시작한 지점에 넣는다
function apply(p, fn) {
  const cur = [...Object.values(T.spots).flatMap(x => x.points), ...(T.quiz && T.quiz.items || [])].find(x => x === p || p.id && x.id === p.id);
  if (!cur) throw new Error(E('파일은 올렸지만 넣을 곳이 지워져 연결하지 못했습니다.', 'The file was uploaded, but where it was going has been deleted, so it could not be attached.'));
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
const describe = p => { const k = A.partsOf(p, ws), n = A.photosOf(p, ws).length; return k.length ? k.map(x => x === 'photo' && n > 1 ? E(`사진 ${n}장`, `${n} photos`) : iname(x)).join(', ') : E('내용 없음', 'No content'); };
// 고른 유형과 실제 내용이 다르면 알려 준다
function typeWarn(p) {
  const k = A.partsOf(p, ws), c = A.own(p, 'icon', ws);
  if (!k.length) return E('아직 음성, 사진, 글이 없습니다.', 'No audio, photos or text yet.');
  if (c && A.iconOf(p, ws) === c && c !== A.autoIcon(p, ws)) return E(`고른 유형은 "${iname(c)}"이고, 실제로 들어 있는 내용은 ${describe(p)}입니다.`, `The chosen type is "${iname(c)}", but the actual content is ${describe(p)}.`);
  return '';
}
let syncType = () => {};
function typeBox(p) {
  const note = h('p', { className: 'sub' }), tail = h('div', {}), group = h('div', { className: 'types', role: 'radiogroup', 'aria-label': E('유형', 'Type') });
  const opt = (k, label) => {
    const b = h('button', { type: 'button', role: 'radio', onclick: () => { if (ws === 'en') p.iconEn = k; else if (k) p.icon = k; else delete p.icon; changed(true); show(); } });
    b.dataset.k = k; b.append(h('span', { className: 'ring' }), h('span', {}, label)); return b;
  };
  group.append(opt('', E('자동', 'Auto')), ...Object.keys(ICONS).map(k => opt(k, iname(k))));
  const show = () => {
    const cur = A.iconOf(p, ws), chosen = A.own(p, 'icon', ws) === cur ? cur : '';
    for (const b of group.children) {
      const k = b.dataset.k; b.setAttribute('aria-checked', String(k === chosen)); b.firstChild.replaceChildren(icon(k || A.autoIcon(p, ws)));
    }
    const w = typeWarn(p);
    note.textContent = w || (chosen ? E(`"${iname(chosen)}" 아이콘으로 고정했습니다.`, `The icon is fixed to "${iname(chosen)}".`) : E(`들어 있는 내용(${describe(p)})에 맞춰 아이콘이 바뀝니다.`, `The icon follows the content (${describe(p)}).`));
    note.classList.toggle('err', !!w);
    tail.replaceChildren(...[follow(p, 'icon', 'type')].filter(Boolean));
  };
  syncType = () => { if (group.isConnected) show(); };
  show();
  return h('div', { className: 'f' }, group, note, tail);
}
// ── 화면: 해설 지점 ────────────────────────────────────
function renderPoint(p) {
  p.photos = p.photos || [];
  body.append(back(), h('h3', {}, E('해설 지점', 'Point')), textField(E('이름', 'Name'), p, 'label'),
    h('h3', {}, E('유형', 'Type')), typeBox(p),
    h('h3', {}, E('음성', 'Audio')), audioBox(p), h('h3', {}, E('사진', 'Photos')), photoBox(p),
    h('h3', {}, E('설명문', 'Description')), textBox(p), h('h3', {}, E('배치', 'Placement')), position(p),
    btn(E('이 해설 지점 지우기', 'Delete this point'), remove, 'danger'), ...[shared('Deleting it also removes it from KOR.')].filter(Boolean));
}
function textBox(p) {
  const tip = h('p', { className: 'sub' }, E('음성, 사진, 설명문이 모두 있으면 설명문은 두 줄만 보이고 "더보기"로 펼쳐집니다.', 'When audio, photos and a description are all present, only two lines of the description show, and "Read more" expands it.'));
  return h('div', { className: 'f' }, textField('', p, 'text', { rows: ws === 'en' ? 9 : 6, after: () => syncType(), aria: E('설명문', 'Description') }), tip);
}
// textKey: 글로 음성을 만들 때 읽을 글 (해설 지점은 설명문, 퀴즈는 문제·해설). textName: [한국어, 영어] 이름
// aKey: 음성을 넣을 칸(audio, 퀴즈 문제는 askAudio). tag: 만들거나 녹음한 파일 이름에 붙일 말
function audioBox(p, textKey = 'text', textName = ['설명문', 'description'], aKey = 'audio', tag = '') {
  const box = h('div', { className: 'box' });
  const key = K(aKey), w = ws, cur = A.own(p, aKey, ws) || '';      // 시작한 작업 공간에 넣는다
  const set = path => apply(p, o => { o[key] = path; });
  const ttsLabel = E('글로 음성 만들기', 'Text to speech');
  if (cur) {
    const a = h('audio', { controls: true, preload: 'metadata', src: cur }), name = h('p', { className: 'sub path' }, cur);
    a.onerror = () => { name.textContent = E(`재생할 수 없는 파일입니다: ${cur}`, `This file cannot be played: ${cur}`); name.classList.add('err'); };
    box.append(a, name);
  } else box.append(h('p', { className: 'sub' }, E('아직 음성이 없습니다.', 'No audio yet.')));
  const fol = follow(p, aKey, 'audio'); if (fol) box.append(fol);
  const status = h('p', { className: 'sub', hidden: true });
  const tts = btn(ttsLabel, guard(async () => {
    const text = (w === 'en' ? p[textKey + 'En'] : p[textKey]) || '';
    if (!text.trim()) throw new Error(w === 'en' ? `Write the English ${textName[1]} first.` : `${textName[0]}을 먼저 써 주세요.`);
    if (w === 'en' && !(await api('/api/state')).tts) throw new Error('To generate English speech, close the edit.bat window and open it again.');
    tts.disabled = true; tts.textContent = E('만드는 중', 'Generating');
    try { const r = await api('/api/tts', { text, lang: w, name: `${p.id}${tag}${w === 'en' ? '-en' : ''}` }); set(r.path); toast(E('글로 음성을 만들었습니다', 'Speech generated from the text')); }
    finally { tts.disabled = false; tts.textContent = ttsLabel; }
  }));
  const recBtn = btn(E('녹음하기', 'Record'), guard(() => rec ? stopRec() : startRec(`${p.id || 'voice'}${tag}${w === 'en' ? '-en' : ''}`, recBtn, status, set)));
  box.append(status, h('div', { className: 'row' },
    btn(E('파일 고르기', 'Choose file'), guard(async () => { const [f] = await pickFiles(AUDIO_EXT); if (f) { set(await send('audio', f)); toast(E('음성을 바꿨습니다', 'Audio replaced')); } })),
    navigator.mediaDevices && window.MediaRecorder ? recBtn : null, tts,
    cur ? btn(E('빼기', 'Remove'), () => set('')) : null));
  dropTarget(box, /^audio\//, guard(async ([f]) => { set(await send('audio', f)); toast(E('음성을 바꿨습니다', 'Audio replaced')); }));
  return box;
}
// 녹음: 어느 기기에서나 재생되도록 WAV 로 바꿔 올린다
let rec = null;
async function startRec(id, button, status, set) {
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { throw new Error(e.name === 'NotFoundError' ? E('연결된 마이크가 없습니다.', 'No microphone is connected.') : E('마이크를 쓸 수 없습니다. 브라우저에서 마이크를 허용해 주세요.', 'The microphone cannot be used. Allow microphone access in the browser.')); }
  if (!button.isConnected) { stream.getTracks().forEach(t => t.stop()); return; }
  body.querySelectorAll('audio').forEach(a => a.pause());
  const m = new MediaRecorder(stream), chunks = [], t0 = Date.now();
  const recText = s => E(`녹음 중 ${s}초`, `Recording ${s}s`);
  const tick = setInterval(() => { status.textContent = recText(Math.floor((Date.now() - t0) / 1000)); }, 250);
  rec = { m };
  status.hidden = false; status.textContent = recText(0); button.textContent = E('녹음 끝내기', 'Stop recording'); button.classList.add('rec');
  m.ondataavailable = e => chunks.push(e.data);
  m.onstop = guard(async () => {
    if (rec && rec.m === m) rec = null;
    clearInterval(tick); stream.getTracks().forEach(t => t.stop());
    button.textContent = E('녹음하기', 'Record'); button.classList.remove('rec'); status.hidden = true;
    const path = await send('audio', await toWav(new Blob(chunks, { type: m.mimeType })), `${id}-rec.wav`);
    set(path);
    toast(E('녹음을 넣었습니다', 'Recording added'));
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
  const add = async files => { for (const f of files) { const src = await send('photo', f); apply(p, o => { mine(o).push({ src, caption: '' }); }); } toast(E(`사진 ${files.length}장을 넣었습니다`, `Added ${files.length} photo${files.length === 1 ? '' : 's'}`)); };
  const fol = follow(p, 'photos', 'photos'); if (fol) box.append(fol);
  list.forEach((f, i) => {
    const move = d => { const a = mine(p); a.splice(i + d, 0, a.splice(i, 1)[0]); changed(true); render(); };
    const img = h('img', { src: f.src, alt: '' });
    img.onerror = () => img.replaceWith(h('div', { className: 'noimg' }, E('사진 없음', 'No photo')));
    box.append(h('div', { className: 'photo' }, img,
      h('div', {}, textField(E('사진 설명', 'Caption'), f, 'caption', { quiet: true }),
        h('div', { className: 'row' },
          btn('↑', () => move(-1), 'sm', { disabled: i === 0, title: E('앞으로', 'Move up'), 'aria-label': E('앞으로', 'Move up') }),
          btn('↓', () => move(1), 'sm', { disabled: i === list.length - 1, title: E('뒤로', 'Move down'), 'aria-label': E('뒤로', 'Move down') }),
          btn(E('바꾸기', 'Replace'), guard(async () => { const [n] = await pickFiles(PHOTO_EXT); if (n) { const old = f.src, src = await send('photo', n); apply(p, o => { const x = mine(o).find(y => y.src === old); if (x) x.src = src; }); } }), 'sm'),
          btn(E('빼기', 'Remove'), () => { mine(p).splice(i, 1); changed(true); render(); }, 'sm')))));
  });
  if (!list.length) box.append(h('p', { className: 'sub' }, E('아직 사진이 없습니다.', 'No photos yet.')));
  box.append(btn(E('사진 추가', 'Add photos'), guard(async () => { const fs = await pickFiles(PHOTO_EXT, true); if (fs.length) await add(fs); })));
  dropTarget(box, /^image\//, guard(add));
  return box;
}
function dropTarget(box, type, fn) {
  box.ondragover = e => { e.preventDefault(); box.classList.add('over'); };
  box.ondragleave = e => { if (!box.contains(e.relatedTarget)) box.classList.remove('over'); };
  box.ondrop = e => { e.preventDefault(); e.stopPropagation(); box.classList.remove('over'); const fs = [...e.dataTransfer.files].filter(f => type.test(f.type)); if (fs.length) fn(fs); else toast(E('넣을 수 없는 파일입니다', 'This file type cannot be added'), true); };
}
for (const ev of ['dragover', 'drop']) addEventListener(ev, e => e.preventDefault());   // 엉뚱한 곳에 놓아 화면이 바뀌는 것 방지

// ── 화면: 이동 화살표 ──────────────────────────────────
function renderLink(l) {
  const s = h('select', {}, Object.entries(T.spots).filter(([k]) => k !== A.spot).map(([k, v]) => h('option', { value: k }, N(v, 'name'))));
  s.value = l.to;
  s.onchange = () => { l.to = s.value; l.arriveYaw = T.spots[l.to].startYaw || 0; changed(true); render(); };
  body.append(back(), h('h3', {}, E('이동 화살표', 'Arrow')),
    h('label', { className: 'f' }, E('이동할 장소', 'Destination'), s), textField(E('이름표', 'Label'), l, 'label'),
    h('div', { className: 'f' }, E('도착해서 볼 방향', 'Arrival view'), btn(E('가서 정하기', 'Go there and set it'), async () => { const here = A.spot, i = sel.i; arriving = { from: here, i }; await A.go(l.to, l); if (A.spot !== l.to) arriving = null; render(); })),
    h('h3', {}, E('배치', 'Placement')), position(l, true), btn(E('이 화살표 지우기', 'Delete this arrow'), remove, 'danger'), ...[shared('The destination, arrival view and position are shared with KOR. Deleting it also removes it from KOR.')].filter(Boolean));
}
function renderArrive() {
  const { from, i } = arriving, l = T.spots[from].links[i];
  const done = async keep => {
    if (A.busy) return;
    if (keep) { l.arriveYaw = r1(V.cam.yaw); commit(); }
    await A.go(from);
    arriving = null; sel = { type: 'link', i }; render(); status(); look(l.yaw, -6);
    if (keep) toast(E('도착해서 볼 방향을 바꿨습니다', 'Arrival view updated'));
  };
  const from_ = N(T.spots[from], 'name');
  body.append(h('h3', {}, E('도착해서 볼 방향', 'Arrival view')), h('p', {}, E(`"${from_}"에서 왔을 때 처음 보일 방향으로 화면을 돌린 뒤 눌러 주세요.`, `Turn the view to where visitors arriving from "${from_}" should first look, then click below.`)),
    h('div', { className: 'row' }, btn(E('이 방향으로 정하기', 'Use this direction'), () => done(true), 'primary'), btn(E('그만두기', 'Cancel'), () => done(false))));
}

// ── 화면: 투어 정보 ────────────────────────────────────
function renderTour() {
  const s = h('select', {}, Object.entries(T.spots).map(([k, v]) => h('option', { value: k }, N(v, 'name'))));
  s.value = T.start; s.onchange = () => { T.start = s.value; changed(true); };
  body.append(textField(E('제목', 'Title'), T, 'title'), textField(E('첫 화면 안내 글', 'Start screen text'), T, 'subtitle'), h('label', { className: 'f' }, E('시작 장소', 'Start place'), s),
    h('p', { className: 'sub' }, E('새 장소를 추가하려면 360 영상을 변환해야 합니다. "영상 수정 요청"에 적어 두고 Claude Code에 맡겨 주세요.', 'Adding a new place requires converting a 360° video. Write it down under "Video requests" and leave it to Claude Code.')));
}

// ── 화면: 퀴즈 ─────────────────────────────────────────
function renderQuiz() {
  const z = T.quiz, items = z && (z.items = z.items || []);
  if (!z) {
    body.append(h('p', { className: 'sub' }, E('아직 퀴즈가 없습니다.', 'No quiz yet.')), btn(E('퀴즈 만들기', 'Create quiz'), () => { T.quiz = { label: '퀴즈', labelEn: 'Quiz', spot: A.spot, yaw: r1(V.cam.yaw), pitch: r1(V.cam.pitch), items: [] }; changed(true); render(); }, 'primary'));
    return;
  }
  if (qi !== null && !items[qi]) qi = null;
  if (qi !== null) return renderQuestion(items[qi], items);
  const ready = new Set(A.quizItems());
  const add = () => { let n = items.length + 1; while (items.some(q => q.id === `quiz-${n}`)) n++; items.push({ id: `quiz-${n}`, text: '', choices: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }], answer: 0, why: '', audio: '', askAudio: '' }); qi = items.length - 1; changed(true); render(); body.scrollTop = 0; };
  const s = h('select', {}, Object.entries(T.spots).map(([k, v]) => h('option', { value: k }, N(v, 'name')))); s.value = z.spot;
  s.onchange = () => { z.spot = s.value; changed(true); };
  body.append(
    h('p', { className: 'sub' }, E('방문자가 모든 장소를 둘러본 뒤, 아래에서 정한 장소에 퀴즈 버튼이 나타납니다. 에디터와 미리보기에서는 늘 보입니다.', 'After visitors have seen every place, the quiz button appears at the place chosen below. In the editor and preview it is always visible.')),
    textField(E('이름', 'Name'), z, 'label'),
    h('h3', {}, E('문항', 'Questions')),
    h('ul', { className: 'items' }, items.map((q, i) => {
      const n = ws === 'en' ? lacksQuiz(q) : 0, ok = ready.has(q);
      return h('li', {}, h('button', { type: 'button', className: 'item', onclick: () => { qi = i; render(); body.scrollTop = 0; } },
        h('b', {}, `${i + 1}. ${N(q, 'text') || E('문제 없음', 'No question')}`), h('span', { className: !ok || n ? 'warn' : '' }, !ok ? E('덜 채움', 'Incomplete') : n ? missing(n) : '')));
    })),
    btn(E('문항 추가', 'Add question'), add),
    h('h3', {}, E('버튼 위치', 'Button position')),
    h('label', { className: 'f' }, E('버튼이 나타날 장소', 'Place where the button appears'), s),
    btn(E('지금 보는 화면 가운데에 놓기', 'Place at the center of the current view'), () => { z.spot = A.spot; z.yaw = r1(V.cam.yaw); z.pitch = r1(V.cam.pitch); changed(true); render(); }),
    h('p', { className: 'sub' }, E('화면의 퀴즈 버튼을 끌어서도 옮길 수 있습니다.', 'You can also drag the quiz button on screen to move it.')));
  const sh = shared('Adding, deleting and ordering questions, the correct answers and the button position are shared with KOR.'); if (sh) body.append(sh);
}
function renderQuestion(q, items) {
  q.choices = q.choices || [];
  const i = qi, move = d => { items.splice(i + d, 0, items.splice(i, 1)[0]); qi = i + d; changed(true); render(); };
  const list = h('div', { className: 'box', role: 'radiogroup', 'aria-label': E('정답', 'Correct answer') });
  q.choices.forEach((c, n) => {
    const r = h('input', { type: 'radio', name: 'qans', checked: q.answer === n }); r.onchange = () => { q.answer = n; changed(true); };
    list.append(h('div', { className: 'choice' }, textField(E(`보기 ${n + 1}`, `Choice ${n + 1}`), c, 'text'),
      h('div', { className: 'row' }, h('label', { className: 'ans' }, r, E('정답', 'Correct')),
        q.choices.length > 2 ? btn(E('빼기', 'Remove'), () => { q.choices.splice(n, 1); if (q.answer === n) { q.answer = -1; toast(E('정답을 다시 골라 주세요', 'Choose the correct answer again'), true); } else if (q.answer > n) q.answer--; changed(true); render(); }, 'sm push') : null)));
  });
  if (q.choices.length < 6) list.append(btn(E('보기 추가', 'Add choice'), () => { q.choices.push({ text: '' }); changed(true); render(); }));
  body.append(btn(E('‹ 목록으로', '‹ Back to list'), () => { qi = null; render(); }, 'link'), h('h3', {}, E(`문항 ${i + 1}`, `Question ${i + 1}`)),
    textField(E('문제', 'Question'), q, 'text', { rows: 3 }),
    h('h3', {}, E('문제 음성', 'Question audio')), h('p', { className: 'sub' }, E('문항이 나오면 재생됩니다. 답을 고르면 멈춥니다.', 'Plays when the question appears and stops once an answer is chosen.')), audioBox(q, 'text', ['문제', 'question'], 'askAudio', '-ask'),
    h('h3', {}, E('보기', 'Choices')), list,
    textField(E('해설 (답을 고른 뒤에 나옵니다)', 'Explanation (shown after answering)'), q, 'why', { rows: 3 }),
    h('h3', {}, E('해설 음성', 'Explanation audio')), h('p', { className: 'sub' }, E('정답을 고르면 재생됩니다. 틀리면 재생되지 않습니다.', 'Plays when the correct answer is chosen. It does not play after a wrong answer.')), audioBox(q, 'why', ['해설', 'explanation']),
    h('div', { className: 'row' }, btn(E('↑ 앞으로', '↑ Move up'), () => move(-1), 'sm', { disabled: i === 0 }), btn(E('↓ 뒤로', '↓ Move down'), () => move(1), 'sm', { disabled: i === items.length - 1 })),
    btn(E('이 문항 지우기', 'Delete this question'), () => { items.splice(i, 1); qi = null; changed(true); render(); toast(E('문항을 지웠습니다. 되돌리기로 되살릴 수 있습니다.', 'Question deleted. Use Undo to bring it back.')); }, 'danger'));
  const sh = shared('The correct answer, order, adding and deleting are shared with KOR.'); if (sh) body.append(sh);
}

// ── 화면: 영상 수정 요청 ───────────────────────────────
const openCount = () => requests.filter(r => r.status !== 'done').length;
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
let vTimer, draft = {};
function renderVideo() {
  clearInterval(vTimer);
  const id = A.spot, v = A.src[id].video, d = draft[id] = draft[id] || { from: null, to: null, memo: '' };
  const range = h('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': E('재생 위치', 'Playback position') }), time = h('span', { className: 'time' });
  const pp = btn('', () => { if (v.paused) v.play().catch(() => {}); else v.pause(); tick(); });
  const tick = () => {
    if (!range.isConnected) { clearInterval(vTimer); return; }
    if (v.duration && document.activeElement !== range) range.value = v.currentTime / v.duration * 1000;
    time.textContent = `${fmt(v.currentTime)} / ${v.duration ? fmt(v.duration) : '-'}`;
    pp.textContent = v.paused ? E('재생', 'Play') : E('멈춤', 'Pause');
  };
  range.oninput = () => { if (v.duration) { v.pause(); v.currentTime = range.value / 1000 * v.duration; tick(); } };
  range.onchange = () => range.blur();
  const mark = (key, label) => {
    const out = h('b', { className: 'time' }), x = btn(E('지우기', 'Clear'), () => { d[key] = null; show(); }, 'sm');
    const show = () => { out.textContent = d[key] === null ? E('정하지 않음', 'Not set') : fmt(d[key]); x.hidden = d[key] === null; };
    show();
    return h('div', { className: 'mark' }, btn(label, () => {
      const t = Math.round(v.currentTime * 100) / 100, n = { ...d, [key]: t };
      if (n.from !== null && n.to !== null && n.from >= n.to) return toast(E('시작이 끝보다 앞이어야 합니다', 'The start must come before the end'), true);
      d[key] = t; show();
    }), out, x);
  };
  const memo = h('textarea', { rows: 4, value: d.memo, placeholder: E('예: 앞부분에 사람이 지나가니 그 뒤부터 써 주세요', 'e.g. Someone walks past at the beginning, so please start after that') });
  memo.oninput = () => { d.memo = memo.value; };
  body.append(
    h('p', { className: 'sub' }, E('영상 자르기는 여기에 적어 두고 Claude Code에 "영상 수정 요청 처리해 줘"라고 말하면 됩니다. 요청은 바로 저장됩니다.', 'Note video trims here, then tell Claude Code "process the video requests". Requests are saved right away.')),
    h('h3', {}, E(`${N(spot(), 'name')} 영상`, `${N(spot(), 'name')} video`)),
    h('div', { className: 'box' }, range, h('div', { className: 'row' }, pp, btn(E('−0.5초', '−0.5s'), () => { v.pause(); v.currentTime = Math.max(0, v.currentTime - .5); }, 'sm'), btn(E('+0.5초', '+0.5s'), () => { v.pause(); v.currentTime = Math.min(v.duration || 0, v.currentTime + .5); }, 'sm'), time),
      mark('from', E('여기부터 쓰기', 'Start here')), mark('to', E('여기까지 쓰기', 'End here'))),
    h('label', { className: 'f' }, E('메모', 'Memo'), memo),
    btn(E('요청 남기기', 'Submit request'), guard(async () => {
      const r = await api('/api/requests', { add: { spot: id, memo: d.memo, from: d.from, to: d.to } });
      requests = r.requests; delete draft[id]; render(); toast(E('요청을 남겼습니다', 'Request submitted'));
    }), 'primary'),
    h('h3', {}, E('남긴 요청', 'Submitted requests')),
    requests.length ? h('ul', { className: 'reqs' }, [...requests].reverse().map(r => {
      const a = r.from !== undefined ? fmt(r.from) : E('처음', 'the start'), b = r.to !== undefined ? fmt(r.to) : E('끝', 'the end');
      return h('li', { className: r.status === 'done' ? 'done' : '' },
        h('div', {}, h('b', {}, N(T.spots[r.spot] || {}, 'name') || r.spot || E('전체', 'All')), ' ', r.status === 'done' ? E('처리됨', 'Done') : E('기다리는 중', 'Pending')),
        r.from !== undefined || r.to !== undefined ? h('div', { className: 'time' }, E(`${a}부터 ${b}까지 쓰기`, `Use ${a} to ${b}`)) : null,
        r.memo ? h('div', {}, r.memo) : null, r.reply ? h('div', { className: 'sub' }, r.reply) : null,
        btn(E('지우기', 'Delete'), guard(async () => { requests = (await api('/api/requests', { remove: r.id })).requests; render(); }), 'sm'));
    })) : h('p', { className: 'sub' }, E('남긴 요청이 없습니다.', 'No requests yet.')));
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
