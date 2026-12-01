'use strict';
(() => {
const T = window.TOUR, $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EDIT = /[?&]edit\b/.test(location.search);
const ed = { on: false, grab: null, isSelected: () => false, select() {}, dragEnd() {}, spot() {} };   // 에디터가 채운다
let V;
try { V = new Viewer($('view')); } catch (e) { $('iTitle').textContent = e.message; $('iStart').hidden = true; return; }

// ── 언어 ───────────────────────────────────────────────
// 내용은 tour.js 의 같은 이름 + En (labelEn, textEn ...) 을 쓰고, 비어 있으면 한국어를 보여 준다
const UI = {
  start: ['둘러보기 시작', 'Start the tour'],
  hint: ['드래그로 둘러보기 · 휠로 확대 · 바닥 화살표로 이동 · Esc로 일시정지', 'Drag to look around · Scroll to zoom · Follow the floor arrows to move · Esc to pause'],
  pause: ['일시정지', 'Paused'], pauseBtn: ['일시정지', 'Pause'], pauseHint: ['Esc를 누르면 계속합니다.', 'Press Esc to resume.'],
  resume: ['계속하기', 'Resume'], restart: ['처음부터 다시', 'Restart'], settings: ['설정', 'Settings'], on: ['켜짐', 'On'], off: ['꺼짐', 'Off'],
  view: ['360도 화면. 드래그하거나 방향키로 둘러볼 수 있습니다.', '360-degree view. Drag or use the arrow keys to look around.'],
  nav: ['장소와 해설', 'Places and commentary'],
  list: ['해설 목록', 'Points of interest'], music: ['배경 음악', 'Background music'], ambient: ['현장음', 'Ambient sound'], full: ['전체 화면', 'Full screen'], vr: ['VR로 보기', 'View in VR'],
  loading: ['불러오는 중', 'Loading'], close: ['닫기', 'Close'], play: ['재생', 'Play'], pause: ['일시정지', 'Pause'], replay: ['다시 듣기', 'Replay'],
  more: ['더보기', 'Read more'], less: ['접기', 'Show less'],
  photo: ['사진', 'Photo'], zoom: ['사진 크게 보기', 'Enlarge photo'], prevPhoto: ['이전 사진', 'Previous photo'], nextPhoto: ['다음 사진', 'Next photo'], closePhoto: ['사진 닫기', 'Close photo'],
  prevX: ['이전 사진', 'Previous'], nextX: ['다음 사진', 'Next'], prevPage: ['이전 쪽', 'Back'], nextPage: ['다음 쪽', 'Next'],
  quiz: ['퀴즈', 'Quiz'], quizNext: ['다음 문제', 'Next question'], quizEnd: ['결과 보기', 'See results'], quizAgain: ['다시 풀기', 'Try again'],
  right: ['정답입니다', 'Correct'], wrong: ['아쉽지만 틀렸습니다', 'Not quite'], ok: ['정답', 'Answer'], mine: ['내가 고른 답', 'Your choice'],
  quizHere: ['모든 장소를 둘러보셨습니다. 노란 퀴즈 버튼을 눌러 보세요.', 'You have visited every place. Press the yellow quiz button.'],
  quizThere: ['모든 장소를 둘러보셨습니다. 퀴즈가 열린 곳', 'You have visited every place. The quiz is open at'],
  rite: ['제사상 차리기', 'Set the Ritual Table'], riteNpc: ['원인재를 찾은 후손', 'A descendant visiting Woninjae'],
  riteIntro: ['잠깐만요! 저는 이곳에 모신 집안의 후손이에요. 저희 조상님 한 분이 제대로 모셔지지 못해서 아직 편히 잠들지 못하고 계세요. 퀴즈를 풀기 전에 조상님께 올릴 제사상을 함께 차려 주시겠어요?', "Wait! I'm a descendant of the family honored here. One of my ancestors was never properly laid to rest and still cannot find peace. Before the quiz, would you help me set the ritual table for them?"],
  riteStart: ['상 차리기', 'Set the table'], riteToQuiz: ['퀴즈 풀기', 'Start the quiz'],
  riteAlmost: ['음식은 맞아요! 빛나는 자리에 놓아 주세요.', 'Right food! Now place it on the glowing spot.'],
  ritePickFirst: ['아래 음식 상자에서 놓을 음식을 먼저 골라 주세요.', 'First choose a food from the inventory below.'],
  riteDone: ['상이 모두 차려졌어요. 정성껏 도와주신 덕분에 이제 조상님께서 편히 잠드실 수 있겠어요. 정말 고맙습니다!', 'The table is complete. Thanks to your help, my ancestor can finally rest in peace. Thank you so much!'],
  riteRest: ['조상님을 함께 모셔 주셔서 고마워요. 이제 퀴즈를 풀어 볼까요?', 'Thank you for helping me honor my ancestor. Ready for the quiz?'],
  riteFoods: ['음식 상자', 'Food inventory'], riteFront: ['앞 · 절하는 쪽', 'Front · offering side'],
  riteSpot: ['놓을 자리', 'Empty spot'], ritePlace: ['여기에 놓기', 'Place here'],
  riteNote: ['일반적인 전통 상차림입니다. 집안과 지역에 따라 다르며, 원인재의 실제 진설과 다를 수 있습니다.', 'General traditional arrangement. It varies by family and region and may differ from the actual arrangement at Woninjae.'],
  noVideo: ['영상을 열 수 없습니다', 'Cannot open the video'], noAudio: ['음성 파일을 재생할 수 없습니다', 'Cannot play the audio file'], noMusic: ['배경 음악을 재생할 수 없습니다', 'Cannot play the background music'], noPhoto: ['사진을 찾을 수 없습니다', 'Photo not found'], noVR: ['VR을 시작할 수 없습니다', 'Cannot start VR']
};
let lang = 'ko';
const tr = k => UI[k][lang === 'en' ? 1 : 0];
const L = (o, k, l = lang) => (l === 'en' && (o[k + 'En'] || '').trim()) || o[k] || '';
// 음성·사진·아이콘: ENG 것이 따로 있으면(빈 값 = 없음) 그것을, 없으면 KOR 것을 쓴다
const own = (o, k, l = lang) => l === 'en' && o[k + 'En'] !== undefined ? o[k + 'En'] : o[k];
const audioOf = (p, l = lang) => own(p, 'audio', l) || '';
const askOf = (q, l = lang) => own(q, 'askAudio', l) || '';     // 퀴즈 문제를 읽어 주는 음성
const photosOf = (p, l = lang) => (p && own(p, 'photos', l) || []).filter(f => f.src);
// 문제와 보기가 갖춰진 문항만 낸다
const quizItems = () => ((T.quiz || {}).items || []).filter(q => (q.text || '').trim() && (q.choices || []).filter(c => (c.text || '').trim()).length > 1 && q.choices[q.answer] && q.choices[q.answer].text.trim());
// 퀴즈는 정해진 장소(안마당)에서, 모든 장소를 둘러본 뒤에만 보인다. 에디터에서는 늘 보인다
const quizAt = id => !!T.quiz && T.quiz.spot === id && (EDIT ? quizItems().length > 0 || ed.on : quizItems().length > 0 && Object.keys(T.spots).every(k => visited.has(k)));
function applyLang() {
  document.documentElement.lang = lang;
  document.title = $('iTitle').textContent = L(T, 'title'); $('iSub').textContent = L(T, 'subtitle');
  for (const [id, k] of [['iStart', 'start'], ['iHint', 'hint'], ['btnList', 'list'], ['btnMusic', 'music'], ['btnAmbient', 'ambient'], ['btnFull', 'full'], ['btnVR', 'vr'], ['btnPause', 'pauseBtn'], ['pMore', 'more']]) $(id).textContent = tr(k);
  for (const [id, k] of [['view', 'view'], ['bar', 'nav'], ['pClose', 'close'], ['pZoom', 'zoom'], ['pPrev', 'prevPhoto'], ['pNext', 'nextPhoto'], ['photo', 'photo'], ['phPrev', 'prevPhoto'], ['phNext', 'nextPhoto'], ['phClose', 'closePhoto']]) $(id).setAttribute('aria-label', tr(k));
  $('qClose').setAttribute('aria-label', tr('close'));
  for (const id of ['btnMusic', 'btnAmbient', 'btnFull']) { $(id).dataset.on = tr('on'); $(id).dataset.off = tr('off'); }
  $('stTitle').textContent = tr('settings'); $('btnSettings').setAttribute('aria-label', tr('settings')); $('btnSettings').title = tr('settings'); $('stClose').setAttribute('aria-label', tr('close'));
  for (const b of $('iLang').children) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
}
function setLang(l) {
  closePoint(); lang = l; applyLang();
  if (spotId) { setItems(spotId); $('plank').textContent = L(T.spots[spotId], 'name'); renderNav(); }
}
applyLang();
if (location.protocol === 'file:') { $('iSub').textContent = 'index.html을 바로 열면 영상을 재생할 수 없습니다. start.bat을 실행해 주세요.'; $('iStart').hidden = true; return; }

// ── 표식 그림 ──────────────────────────────────────────
const GOLD = '#e8c766', INK = '#1b1713', PAPER = '#f3ece0';
const FONT = '"Pretendard","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

// 표식 아이콘 (24x24). fill: 채움, line: 선
const ICONS = {
  audio: { name: '음성', fill: 'M3.5 9.2v5.6h3.6l5 4.2V5L7.1 9.2z', line: 'M15.3 8.8a4.4 4.4 0 0 1 0 6.4M18 6.1a8.3 8.3 0 0 1 0 11.8' },
  photo: { name: '사진', fill: 'M14.6 9.4a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0z', line: 'M3.5 5.5h17v13h-17zM3.8 16.6l5.2-5.4 4.3 4.4 2.4-2.3 4.5 4.3' },
  text: { name: '글', fill: '', line: 'M5 6h14M5 10h14M5 14h14M5 18h8' },
  mix: { name: '2가지 이상', fill: 'M10.2 5.2a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z', line: 'M9 10.6h3.2v8M8.6 18.8h7' }
};
// 들어 있는 내용
const partsOf = (p, l = lang) => [audioOf(p, l) && 'audio', photosOf(p, l).length && 'photo', L(p, 'text', l).trim() && 'text'].filter(Boolean);
const autoIcon = (p, l = lang) => { const k = partsOf(p, l); return k.length === 1 ? k[0] : 'mix'; };
// 에디터에서 고른 유형이 있으면 그것을, 없으면 내용으로 판별한다
const iconOf = (p, l = lang) => { const c = own(p, 'icon', l) || ''; return Object.hasOwn(ICONS, c) ? c : autoIcon(p, l); };

function pointItem(p) {
  const [, m] = canvas(1, 1); m.font = `700 44px ${FONT}`;
  const tw = Math.ceil(m.measureText(L(p, 'label')).width), W = Math.max(tw + 64, 140), H = 224, [c, g] = canvas(W, H), x = W / 2;
  // 원형 표식 + 유형 아이콘
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14;
  g.fillStyle = INK; g.beginPath(); g.arc(x, 66, 50, 0, 7); g.fill(); g.shadowBlur = 0;
  g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke();
  const ic = ICONS[iconOf(p)], z = 2.55;
  g.save(); g.translate(x - 12 * z, 66 - 12 * z); g.scale(z, z);
  g.fillStyle = GOLD; g.lineWidth = 2.1; g.lineCap = g.lineJoin = 'round';
  if (ic.fill) g.fill(new Path2D(ic.fill));
  g.stroke(new Path2D(ic.line)); g.restore();
  // 이름표
  g.fillStyle = 'rgba(27,23,19,.88)'; rr(g, x - tw / 2 - 26, 140, tw + 52, 72, 8); g.fill();
  g.fillStyle = PAPER; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L(p, 'label'), x, 177);
  const k = .0017;
  return { kind: 'point', yaw: p.yaw, pitch: p.pitch, tex: V.canvasTexture(c), w: W * k, h: H * k, hover: 0, ref: p, type: 'point', act: () => openPoint(p) };
}
function quizItem(z) {
  const text = L(z, 'label') || tr('quiz'), [, m] = canvas(1, 1); m.font = `700 44px ${FONT}`;
  const tw = Math.ceil(m.measureText(text).width), W = Math.max(tw + 64, 140), H = 224, [c, g] = canvas(W, H), x = W / 2;
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14;
  g.fillStyle = GOLD; g.beginPath(); g.arc(x, 66, 50, 0, 7); g.fill(); g.shadowBlur = 0;
  g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = INK; g.font = `700 64px ${FONT}`; g.fillText('?', x, 70);
  g.fillStyle = GOLD; rr(g, x - tw / 2 - 26, 140, tw + 52, 72, 8); g.fill();
  g.fillStyle = INK; g.font = `700 44px ${FONT}`; g.fillText(text, x, 177);
  return { kind: 'point', yaw: z.yaw, pitch: z.pitch, tex: V.canvasTexture(c), w: W * .0017, h: H * .0017, hover: 0, ref: z, type: 'quiz', act: openQuiz };
}
function arrowItem(l) {
  const [c, g] = canvas(384, 384);
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18;
  const chev = y => { g.beginPath(); g.moveTo(70, y + 110); g.lineTo(192, y); g.lineTo(314, y + 110); };
  for (const [y, col, w] of [[60, GOLD, 46], [190, '#fff', 46]]) { chev(y); g.strokeStyle = INK; g.lineWidth = w + 14; g.stroke(); chev(y); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
  return { kind: 'arrow', yaw: l.yaw, pitch: l.pitch ?? -17, tex: V.canvasTexture(c), w: .7, h: .8, hover: 0, ref: l, type: 'link', act: () => go(l.to, l) };
}
function labelItem(l, arrow) {
  const text = L(l, 'label') || L(T.spots[l.to] || {}, 'name') || '?', [, m] = canvas(1, 1); m.font = `700 44px ${FONT}`;
  const tw = Math.ceil(m.measureText(text).width), W = tw + 60, H = 84, [c, g] = canvas(W, H);
  g.fillStyle = 'rgba(27,23,19,.88)'; rr(g, 4, 4, W - 8, H - 8, 8); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
  g.fillStyle = GOLD; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 2);
  return { kind: 'point', yaw: l.yaw, pitch: (l.pitch ?? -17) + 8, tex: V.canvasTexture(c), w: W * .0017, h: H * .0017, hover: 0, ref: l, type: 'link', mate: arrow, act: arrow.act };
}

// ── 장소 ───────────────────────────────────────────────
let spotId = null, busy = false, ambient = false, started = false;
const AMB_VOL = .35, AMB_LOW = .08;   // 현장음 크기 (해설·퀴즈 음성 중에는 AMB_LOW)
const visited = new Set(); let offered = false;
const src = {};   // id -> {video, image}
function source(id) {
  if (src[id]) return src[id];
  const s = T.spots[id], image = new Image(), video = document.createElement('video');
  image.src = s.poster;
  Object.assign(video, { loop: true, muted: true, playsInline: true, preload: 'none', src: s.video });
  video.setAttribute('playsinline', '');
  video.addEventListener('error', () => { if (spotId === id) note(`${tr('noVideo')}: ${s.video}`); });
  return src[id] = { video, image };
}
function note(t) { $('loading').textContent = t; $('loading').hidden = !t; }
async function play(id) {
  const v = source(id).video;
  v.preload = 'auto'; v.muted = !ambient; v.volume = AMB_VOL;
  try { await v.play(); } catch (e) { if (e.name === 'NotAllowedError') { v.muted = true; v.play().catch(() => {}); } }
}
function setItems(id) {
  for (const it of V.items) V.gl.deleteTexture(it.tex);
  V.items = [];
  const s = T.spots[id];
  for (const l of s.links) { const a = arrowItem(l); V.items.push(a, labelItem(l, a)); }
  for (const p of s.points) V.items.push(pointItem(p));
  if (quizAt(id)) V.items.push(quizItem(T.quiz));
}
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const tweens = new Set();
function tween(ms, fn) {
  if (reduce) ms = Math.min(ms, 1);
  return new Promise(res => tweens.add({ t0: performance.now(), ms, fn, res }));
}
function tick() { const n = performance.now(); for (const w of [...tweens]) { const k = Math.min(1, (n - w.t0) / w.ms); w.fn(ease(k)); if (k === 1) { tweens.delete(w); w.res(); } } }
const imageReady = (img, ms) => img.complete ? 0 : Promise.race([img.decode().catch(() => {}), new Promise(r => setTimeout(r, ms))]);

async function go(id, link) {
  if (busy || id === spotId || !T.spots[id]) return;
  busy = true; closePoint();
  const s = T.spots[id], old = spotId && src[spotId], nx = source(id), cam = V.cam, fov0 = 68;
  play(id); note('');
  const late = setTimeout(() => note(tr('loading')), 600);
  const ready = imageReady(nx.image, 8000);
  if (old && !V.session) {     // 화살표 쪽으로 몸을 돌려 한 걸음 다가간다
    const y0 = cam.yaw, p0 = cam.pitch, f0 = cam.fov, dy = link ? norm180(link.yaw - y0) : 0;
    await tween(link ? 750 : 250, k => { cam.yaw = y0 + dy * k; if (link) { cam.pitch = p0 * (1 - k) - 4 * k; cam.fov = f0 + (40 - f0) * k; } V.itemAlpha = 1 - k; });
  } else if (old) await tween(250, k => { V.itemAlpha = 1 - k; });
  await ready; clearTimeout(late); note('');
  const yaw = link && link.arriveYaw !== undefined ? link.arriveYaw : s.startYaw || 0;
  if (old) { V.drop(V.prev); V.prev = old; V.mix = 0; }
  if (V.session) { V.prevYaw = V.offset; V.offset = norm180(yaw - V.headYaw); }
  else { V.prevYaw = norm180(cam.yaw - yaw); cam.yaw = yaw; cam.pitch = s.startPitch || 0; }
  visited.add(id);
  V.cur = nx; spotId = id; setItems(id); V.itemAlpha = 0;
  $('plank').textContent = L(s, 'name');
  renderNav(); ed.spot(id);
  const f1 = cam.fov; let f2 = fov0;
  if (old) await tween(650, k => { V.mix = k; cam.fov = f1 + (f2 - f1) * k; });
  V.mix = 1; cam.fov = f2;
  if (old) { old.video.pause(); V.drop(old); V.prev = null; }
  await tween(300, k => { V.itemAlpha = started ? k : 0; });
  busy = false;
  if (!offered && !EDIT && quizItems().length && T.spots[T.quiz.spot] && Object.keys(T.spots).every(k => visited.has(k))) {   // 다 둘러보면 퀴즈를 권한다
    offered = true; note(quizAt(id) ? tr('quizHere') : `${tr('quizThere')}: ${L(T.spots[T.quiz.spot], 'name')}`); setTimeout(() => note(''), 6000);
  }
  for (const l of s.links) if (T.spots[l.to]) source(l.to);   // 이웃 장소의 첫 화면을 미리 받아 둔다
}

// ── 해설 + 음성 ────────────────────────────────────────
const audio = new Audio(); audio.preload = 'auto';
// 배경 음악: 하단 메뉴에서 켜고 끈다. 해설·퀴즈 음성이 나오는 동안은 작게 깐다
const MUSIC = 'Assets/Audio/Music/' + encodeURIComponent('Hanok Tranquility (1).mp3'), MUSIC_VOL = .3, MUSIC_LOW = .08;
const music = new Audio(); music.loop = true; music.preload = 'none'; music.volume = MUSIC_VOL;
let musicOn = false;
let point = null, photoIdx = 0, audioErr = false, expanded = false;
// 음성·사진·설명문이 모두 있을 때만 설명문을 접어 둔다
const folds = p => !!(audioOf(p) && photosOf(p).length && L(p, 'text').trim());
function openPoint(p) {
  if (busy) return;
  closePoint(); point = p; photoIdx = 0; expanded = false; audioErr = !audioOf(p);
  const text = L(p, 'text').trim(), n = photosOf(p).length;
  $('pTitle').textContent = L(p, 'label'); $('pText').textContent = text;
  $('pAudio').hidden = !audioOf(p); $('pErr').hidden = true; $('pPhoto').hidden = !n; $('pBody').hidden = !text;
  $('panel').classList.toggle('solo', !!n && !audioOf(p) && !text);   // 사진뿐이면 크게
  $('panel').hidden = !!V.session; $('pScroll').scrollTop = 0;
  if (n && !V.session) showPhoto(0);
  fold();
  if (!V.session) $('pClose').focus({ preventScroll: true });
  if (audioOf(p)) { audio.src = audioOf(p); duck(true); startAudio(); }
  if (V.session) openXRPanel();
  sync();
}
function fold() {
  if (!point || $('panel').hidden) return;
  const t = $('pText'), can = folds(point);
  t.classList.toggle('clamp', can);
  const over = can && t.scrollHeight > t.clientHeight + 2;     // 두 줄을 넘을 때만 더보기
  t.classList.toggle('clamp', over && !expanded);
  $('pMore').hidden = !over; $('pMore').textContent = tr(expanded ? 'less' : 'more'); $('pMore').setAttribute('aria-expanded', expanded);
}
$('pMore').onclick = () => { expanded = !expanded; fold(); if (expanded) $('pBody').scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); };
addEventListener('resize', fold);
function startAudio() {
  const p = point;
  audio.play().catch(e => { if (p === point && e.name !== 'AbortError') failAudio(); });
}
function failAudio() { if (quiz) return failQuizSound(); if (!point || !audioOf(point) || audioErr) return; audioErr = true; $('pAudio').hidden = true; $('pErr').hidden = false; $('pErr').textContent = `${tr('noAudio')}: ${audioOf(point)}`; duck(false); drawXR(); }
function closePoint() {
  closeQuiz(); closeRite(); setSettings(false);
  if (!point) return;
  point = null; photoIdx = 0; audio.pause(); audio.removeAttribute('src'); audio.load();
  $('panel').hidden = true; $('photo').hidden = true; V.panel = null; duck(false);
}
function toggleAudio() { if (!point || audioErr) return; if (audio.paused) { if (audio.ended) audio.currentTime = 0; startAudio(); } else audio.pause(); }
function duck(on) { const s = src[spotId]; if (s) s.video.volume = on ? AMB_LOW : AMB_VOL; music.volume = on ? MUSIC_LOW : MUSIC_VOL; }
const mmss = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
const playLabel = () => tr(!audio.paused ? 'pause' : audio.ended ? 'replay' : 'play');
function sync() {
  if (quiz && $('qPlay')) $('qPlay').textContent = playLabel();
  if (!point) return;
  $('pPlay').textContent = playLabel();
  $('pTrack').firstElementChild.style.width = (audio.duration ? audio.currentTime / audio.duration * 100 : 0) + '%';
  $('pTime').textContent = `${mmss(audio.currentTime)} / ${mmss(audio.duration)}`;
}
for (const e of ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'seeked']) audio.addEventListener(e, () => { sync(); drawXR(); });
audio.addEventListener('ended', () => duck(false));
audio.addEventListener('play', () => duck(true));
audio.addEventListener('error', () => { if (audio.getAttribute('src')) failAudio(); });
$('pPlay').onclick = toggleAudio;
$('pClose').onclick = () => { closePoint(); $('view').focus({ preventScroll: true }); };
$('pTrack').onclick = e => { const r = $('pTrack').getBoundingClientRect(); if (audio.duration) audio.currentTime = (e.clientX - r.left) / r.width * audio.duration; };

// 패널 안의 사진과 크게 보기가 같은 사진을 가리킨다
function showPhoto(i) {
  const ph = photosOf(point), n = ph.length; if (!n) return;
  photoIdx = (i + n) % n;
  if (V.session) { drawXR(); return; }
  const f = ph[photoIdx], many = n > 1, big = !$('photo').hidden;
  const set = (img, cap) => {
    img.hidden = false; img.alt = L(f, 'caption') || L(point, 'label'); cap.textContent = L(f, 'caption');
    img.onerror = () => { img.hidden = true; cap.textContent = `${tr('noPhoto')}: ${f.src}`; };
    img.src = f.src;
  };
  set($('pImg'), $('pCap')); $('pCount').textContent = many ? `${photoIdx + 1} / ${n}` : '';
  if (big) set($('phImg'), $('phCap'));
  for (const b of ['pPrev', 'pNext', 'phPrev', 'phNext']) $(b).hidden = !many;
}
function zoomPhoto() { if ($('pImg').hidden) return; setSettings(false); $('photo').hidden = false; showPhoto(photoIdx); $('phClose').focus(); }
function hidePhoto() { $('photo').hidden = true; if (point && !V.session) $('pZoom').focus({ preventScroll: true }); }
$('pZoom').onclick = zoomPhoto;
$('phClose').onclick = hidePhoto;
$('pPrev').onclick = $('phPrev').onclick = () => showPhoto(photoIdx - 1);
$('pNext').onclick = $('phNext').onclick = () => showPhoto(photoIdx + 1);
$('photo').onclick = e => { if (e.target === $('photo')) hidePhoto(); };

// ── 퀴즈 ───────────────────────────────────────────────
// snd: 지금 재생하는 음성. 답을 고르기 전에는 문제 음성(askAudio), 정답을 고른 뒤에는 해설 음성(audio)
let quiz = null;     // {items, i, pick, score, snd, sndErr}  i === items.length 이면 결과
function openQuiz() {
  const items = quizItems(); if (busy || !items.length) return;
  if (!riteDone) return openRite();   // 처음에는 제사상 차리기를 마쳐야 퀴즈가 열린다
  closePoint(); note(''); quiz = { items, i: 0, pick: -1, score: 0 };
  $('list').hidden = true; $('btnList').setAttribute('aria-expanded', false);
  if (V.session) openXRPanel(); else $('quiz').hidden = false;
  askQuiz();
}
function closeQuiz() { if (!quiz) return; stopQuizSound(); quiz = null; $('quiz').hidden = true; V.panel = null; }
function quizSound(src) { stopQuizSound(); if (!src) return; quiz.snd = src; audio.src = src; duck(true); playQuizSound(); }
function askQuiz() { const q = quiz.items[quiz.i]; quizSound(q ? askOf(q) : ''); showQuiz(); }   // 문제가 나오면 문제 음성
function pickQuiz(n) { if (!quiz || quiz.pick >= 0) return; quiz.pick = n; const q = quiz.items[quiz.i], ok = n === q.answer; if (ok) quiz.score++;
  quizSound(ok ? audioOf(q) : '');   // 문제 음성을 멈추고, 정답이면 해설 음성
  showQuiz();
}
function playQuizSound() { const z = quiz, i = quiz.i; audio.play().catch(e => { if (quiz === z && z.i === i && z.snd && e.name !== 'AbortError') failQuizSound(); }); }
function failQuizSound() { if (!quiz || !quiz.snd || quiz.sndErr) return; quiz.sndErr = true; duck(false); showQuiz(); }
function toggleQuizSound() { if (!quiz || !quiz.snd || quiz.sndErr) return; if (audio.paused) { if (audio.ended) audio.currentTime = 0; playQuizSound(); } else audio.pause(); }
function stopQuizSound() { if (!quiz || !quiz.snd) return; quiz.snd = ''; quiz.sndErr = false; audio.pause(); audio.removeAttribute('src'); audio.load(); duck(false); }
function nextQuiz() { if (!quiz || quiz.pick < 0) return; quiz.i++; quiz.pick = -1; askQuiz(); }
function againQuiz() { if (!quiz) return; Object.assign(quiz, { i: 0, pick: -1, score: 0 }); askQuiz(); }
const showQuiz = () => V.session ? drawXR() : drawQuiz();
const choicesOf = q => q.choices.map((c, n) => [n, L(c, 'text').trim()]).filter(x => x[1]);
const scoreText = () => lang === 'en' ? `You got ${quiz.score} out of ${quiz.items.length} right.` : `${quiz.items.length}문제 중 ${quiz.score}문제를 맞혔습니다.`;
function drawQuiz() {
  const E = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const B = (text, cls, fn) => { const b = E('button', cls, text); b.onclick = fn; return b; };
  const body = $('qBody'), N = quiz.items.length; let focus = $('qClose');
  $('qTitle').textContent = L(T.quiz, 'label') || tr('quiz'); $('qBox').scrollTop = 0;
  if (quiz.i >= N) {
    const act = E('div', 'act'), again = B(tr('quizAgain'), 'primary', againQuiz);
    act.append(again, B(tr('close'), '', endQuiz)); focus = again;
    const t = E('p', '', scoreText()); t.setAttribute('role', 'status');
    body.replaceChildren(E('p', 'score', `${quiz.score} / ${N}`), t, act);
  } else {
    const q = quiz.items[quiz.i], done = quiz.pick >= 0, opts = E('div', 'opts');
    for (const [n, text] of choicesOf(q)) {
      const b = B('', '', () => pickQuiz(n)); b.append(E('span', '', text)); b.disabled = done;
      if (done && n === q.answer) { b.className = 'ok'; b.append(E('b', '', tr('ok'))); }
      else if (done && n === quiz.pick) { b.className = 'no'; b.append(E('b', '', tr('mine'))); }
      opts.append(b);
    }
    body.replaceChildren(E('p', 'n', `${quiz.i + 1} / ${N}`), E('p', 'q', L(q, 'text')));
    if (!done && quiz.snd) {      // 문제 음성
      if (quiz.sndErr) body.append(E('p', 'n', `${tr('noAudio')}: ${quiz.snd}`));
      else { const b = B(playLabel(), '', toggleQuizSound), row = E('div', 'act'); b.id = 'qPlay'; row.append(b); body.append(row); }
    }
    body.append(opts);
    if (done) {
      const why = E('div', 'why'), act = E('div', 'act'), next = B(tr(quiz.i + 1 < N ? 'quizNext' : 'quizEnd'), 'primary', nextQuiz);
      why.setAttribute('role', 'status'); why.append(E('b', '', tr(quiz.pick === q.answer ? 'right' : 'wrong')));
      if (L(q, 'why').trim()) why.append(E('p', '', L(q, 'why').trim()));
      if (quiz.sndErr) why.append(E('p', 'n', `${tr('noAudio')}: ${quiz.snd}`));
      act.append(next); if (quiz.snd && !quiz.sndErr) { const b = B(playLabel(), '', toggleQuizSound); b.id = 'qPlay'; act.append(b); }
      body.append(why, act); focus = next;
    } else focus = opts.firstChild;
  }
  focus.focus({ preventScroll: true });
  if (quiz.pick >= 0 && quiz.i < N) body.lastChild.scrollIntoView({ block: 'nearest' });
}
function endQuiz() { closeQuiz(); $('view').focus({ preventScroll: true }); }
$('qClose').onclick = endQuiz;
$('quiz').onclick = e => { if (e.target === $('quiz')) endQuiz(); };
function drawQuizXR() {
  const M = 60, N = quiz.items.length, end = quiz.i >= N, q = end ? null : quiz.items[quiz.i], done = !end && quiz.pick >= 0, g0 = xg;
  const font = (px, b) => `${b ? '700 ' : ''}${px}px ${FONT}`;
  // 그릴 것을 먼저 쌓아 높이를 정한다
  const ops = []; let H = 150;
  const lines = (text, px, b, color, gap) => { g0.font = font(px, b); const ls = wrapText(g0, text, XW - M * 2), y = H, lh = Math.round(px * 1.5); ops.push(g => { g.fillStyle = color; g.font = font(px, b); ls.forEach((l, i) => g.fillText(l, M, y + px + i * lh)); }); H += ls.length * lh + gap; };
  const box = (text, fill, fn, w) => {
    g0.font = font(36, true); const ls = wrapText(g0, text, (w || XW - M * 2) - 60), y = H, h = ls.length * 48 + 34, i = fn ? xbtn2.push({ x: M, y, w: w || XW - M * 2, h, fn }) - 1 : -1;
    ops.push(g => { rr(g, M, y, w || XW - M * 2, h, 10); g.fillStyle = fill; g.fill(); const hot = i >= 0 && xhover === i; g.strokeStyle = hot ? GOLD : '#4b3f30'; g.lineWidth = hot ? 6 : 3; g.stroke(); g.fillStyle = '#fff'; g.font = font(36, true); ls.forEach((l, k) => g.fillText(l, M + 30, y + 54 + k * 48)); });
    H += h + 14;
  };
  const xbtn2 = [{ x: XW - M - 170, y: 40, w: 170, h: 84, fn: closeQuiz }];
  if (end) { lines(`${quiz.score} / ${N}`, 84, true, GOLD, 10); lines(scoreText(), 42, false, PAPER, 24); box(tr('quizAgain'), '#2f7767', againQuiz, 340); }
  else {
    lines(`${quiz.i + 1} / ${N}`, 30, false, PAPER, 6); lines(L(q, 'text'), 44, true, PAPER, 20);
    if (!done && quiz.snd) { if (quiz.sndErr) lines(tr('noAudio'), 32, false, '#f0a88a', 16); else box(playLabel(), '#2a231c', toggleQuizSound, 340); }   // 문제 음성
    for (const [n, text] of choicesOf(q)) {
      const ok = done && n === q.answer, no = done && n === quiz.pick && !ok;
      box(ok ? `${text} (${tr('ok')})` : no ? `${text} (${tr('mine')})` : text, ok ? '#2f7767' : no ? '#8f2f24' : '#2a231c', done ? null : () => pickQuiz(n));
    }
    if (done) { H += 10; lines(tr(quiz.pick === q.answer ? 'right' : 'wrong'), 40, true, GOLD, 4); if (L(q, 'why').trim()) lines(L(q, 'why').trim(), 36, false, PAPER, 20); if (quiz.sndErr) lines(tr('noAudio'), 32, false, '#f0a88a', 16); else if (quiz.snd) box(playLabel(), '#2a231c', toggleQuizSound, 340); box(tr(quiz.i + 1 < N ? 'quizNext' : 'quizEnd'), '#2f7767', nextQuiz, 340); }
  }
  H = Math.round(H + 36);
  if (xc.height !== H) { xc.height = H; if (xtex) { V.gl.deleteTexture(xtex); xtex = null; } }
  xh = H; V.panel.h = V.panel.w * H / XW; xbtn = xbtn2;
  const g = xg; g.clearRect(0, 0, XW, H); g.fillStyle = 'rgba(27,23,19,.96)'; rr(g, 4, 4, XW - 8, H - 8, 20); g.fill(); g.strokeStyle = '#4b3f30'; g.lineWidth = 4; g.stroke();
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillStyle = GOLD; g.font = '700 56px "Nanum Myeongjo",Batang,serif'; g.fillText(L(T.quiz, 'label') || tr('quiz'), M, 104, XW - M * 2 - 200);
  const b = xbtn[0]; rr(g, b.x, b.y, b.w, b.h, 10); g.fillStyle = '#2a231c'; g.fill(); g.strokeStyle = xhover === 0 ? GOLD : '#4b3f30'; g.lineWidth = xhover === 0 ? 6 : 3; g.stroke();
  g.fillStyle = '#fff'; g.font = font(36, true); g.textAlign = 'center'; g.fillText(tr('close'), b.x + b.w / 2, b.y + b.h / 2 + 13); g.textAlign = 'left';
  for (const f of ops) f(g);
  xtex = V.canvasTexture(xc, xtex); V.panel.tex = xtex;
}

// ── 제사상 차리기 (퀴즈 앞의 미니게임) ─────────────────
// 후손을 도와, 제대로 모셔지지 못한 조상님이 편히 잠드시도록 음식을 상에 올린다. 한 번 마치면 그 방문 동안은 퀴즈가 바로 열린다.
// 자리는 안내서(ancestral_rite_food_table_guide.pdf)의 일반적인 전통 상차림. 원인재의 진설도가 생기면 u, v를 고친다.
// 순서는 안내서의 튜토리얼 순서. u: 화면 왼쪽(0)~오른쪽(1), v: 화면 위(0)~아래(1), w: 그릇 크기(원본 그림 기준)
// 절하는 쪽은 화면 위(상 위의 "절하는 쪽" 글). 메·국은 절하는 쪽에서 먼 아래, 과일·편은 절하는 쪽에 가까운 위
const RITE = [
  { id: 'me', img: 'steamed_rice', ko: '메', en: 'Me', koDesc: '흰쌀밥', enDesc: 'steamed rice', u: .5, v: .9, w: .71,
    say: ['먼저 메예요. 흰쌀밥을 담은 그릇이에요. 절하는 쪽에서 가장 먼 줄 가운데, 조상님과 가장 가까운 자리에 놓아요. 아래 음식 상자에서 빛나는 자리로 끌어다 놓아 주세요.', 'First, Me: a bowl of steamed white rice. It goes in the middle of the row farthest from where people bow, closest to the ancestor. Drag it from the food inventory below to the glowing spot.'] },
  { id: 'guk', img: 'soup', ko: '국', en: 'Guk', koDesc: '맑은 국', enDesc: 'soup', u: .34, v: .68, w: .8,
    say: ['다음은 국이에요. 메보다 한 줄 절하는 쪽에 놓아요.', 'Next, Guk: a bowl of soup. It goes one row closer to the bowing side than the rice.'] },
  { id: 'jeok', img: 'grilled_offering', ko: '적', en: 'Jeok', koDesc: '구운 고기', enDesc: 'grilled offering', u: .43, v: .42, w: 1,
    say: ['이제 적이에요. 고기 등을 구워 올리는 음식이에요. 가운데 줄에 놓아 주세요.', 'Now Jeok: a grilled offering, usually meat. It goes in the middle row.'] },
  { id: 'po', img: 'dried_fish', ko: '포', en: 'Po', koDesc: '말린 생선', enDesc: 'dried fish', u: .2, v: .42, w: 1,
    say: ['포는 북어 같은 말린 생선이에요. 가운데 줄 한쪽 끝에 놓아 주세요.', 'Po is dried fish, such as dried pollock. It goes at one end of the middle row.'] },
  { id: 'ganjang', img: 'soy_sauce', ko: '간장', en: 'Ganjang', koDesc: '간장 종지', enDesc: 'soy sauce', u: .89, v: .42, w: .68,
    say: ['간장은 작은 종지에 담아요. 가운데 줄 반대쪽 끝이에요.', 'Ganjang is soy sauce in a small dish. It goes at the other end of the middle row.'] },
  { id: 'pyeon', img: 'rice_cake', ko: '편', en: 'Pyeon', koDesc: '떡', enDesc: 'rice cake', u: .66, v: .14, w: 1,
    say: ['편은 떡이에요. 절하는 쪽과 가장 가까운 줄에 놓아 주세요.', 'Pyeon is Korean rice cake. It goes in the row closest to where people bow.'] },
  { id: 'gwail', img: 'fruit', ko: '과일', en: 'Gwail', koDesc: '제철 과일', enDesc: 'fruit', u: .33, v: .14, w: 1,
    say: ['마지막으로 과일이에요. 제철 과일도 절하는 쪽과 가장 가까운 줄에 놓아요.', 'Finally, Gwail: seasonal fruit. It also goes in the row closest to where people bow.'] }
];
const RITE_INV = ['me', 'guk', 'pyeon', 'jeok', 'po', 'gwail', 'ganjang'];   // 음식 상자에 놓인 순서
const RITE_PRAISE = [['좋아요', '맞아요', '잘했어요'], ['Well done', "That's right", 'Perfect']];
// 상 그림 (1000x520). 상판은 뒤 160~840, 앞 40~960, 높이 90~370
const TW = 1000, TH = 520;
const TABLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TW} ${TH}" aria-hidden="true">
<defs>
<linearGradient id="tTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2114"/><stop offset="1" stop-color="#7f3f24"/></linearGradient>
<linearGradient id="tApron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c2b18"/><stop offset="1" stop-color="#36180c"/></linearGradient>
<linearGradient id="tLeg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#36180c"/><stop offset=".45" stop-color="#6a3420"/><stop offset="1" stop-color="#36180c"/></linearGradient>
</defs>
<ellipse cx="500" cy="504" rx="480" ry="14" fill="#000" opacity=".4"/>
<path d="M170 400h30l-3 66h-24zM800 400h30l-3 66h-24z" fill="#2a1209"/>
<path d="M114 470h772v9H114z" fill="#3a1a0d"/>
<path d="M74 408h44l-6 84H80zM882 408h44l-6 84h-32z" fill="url(#tLeg)"/>
<path d="M68 490h56v10a4 4 0 0 1-4 4H72a4 4 0 0 1-4-4zM876 490h56v10a4 4 0 0 1-4 4h-48a4 4 0 0 1-4-4z" fill="#2a1209"/>
<path d="M40 370h920l-10 42H50z" fill="url(#tApron)"/>
<path d="M40 371.5h920" stroke="#b5703f" stroke-width="3"/>
<path d="M440 392q15-13 30 0t30 0 30 0M455 400q15 9 30 0m30 0q15 9 30 0" fill="none" stroke="#b5803f" stroke-width="3" stroke-linecap="round" opacity=".55"/>
<path d="M160 90h680l120 280H40z" fill="url(#tTop)" stroke="#a7633a" stroke-width="4" stroke-linejoin="round"/>
<path d="M184 105h632l100 252H84z" fill="none" stroke="#ffd9a8" stroke-opacity=".13" stroke-width="3" stroke-linejoin="round"/>
<g fill="none" stroke="#000" stroke-opacity=".16" stroke-width="2.5" stroke-linecap="round">
<path d="M196 140c140-12 300 10 420-4s150 6 190 2"/><path d="M170 196c160 14 260-16 420-2s200-8 250 4"/>
<path d="M140 252c120-10 280 12 400 0s260 10 330-2"/><path d="M110 310c180 12 330-14 470 0s230-6 300 6"/>
<path d="M330 170c60-6 120 4 170-2"/><path d="M560 280c50 6 110-4 160 2"/>
</g>
</svg>`;
const TABLE_URL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(TABLE_SVG);
const spotXY = f => { const w = 680 + 240 * f.v; return [500 + (f.u - .5) * w, 90 + f.v * 280]; };
const rowW = f => 180 * (.75 + .25 * f.v);       // 뒤로 갈수록 작게
const foodW = f => rowW(f) * f.w;
const riteFood = id => RITE.find(f => f.id === id);
const foodSrc = f => `media/rite/${f.img}.png`, npcSrc = m => `media/rite/npc-${m}.png`;
const two = a => a[lang === 'en' ? 1 : 0];
const batchim = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 > 0; };
const josa = (w, a, b) => w + (batchim(w) ? a : b);
const riteImg = {};
function riteImage(src) { let im = riteImg[src]; if (!im) { im = riteImg[src] = new Image(); im.onload = () => { if (rite && V.session) drawXR(); }; im.src = src; } return im; }

let rite = null, riteDone = false;   // rite: {phase: intro|play|done|rest, step, placed, pick, mood, say:[ko,en], wrong, timer, n}
function openRite() {
  closePoint(); note('');
  rite = { phase: 'intro', step: 0, placed: new Set(), pick: null, mood: 'neutral', say: UI.riteIntro, wrong: null, timer: 0, n: 0 };
  for (const f of RITE) riteImage(foodSrc(f));
  for (const m of ['neutral', 'happy', 'frustrated']) riteImage(npcSrc(m));
  riteImage(TABLE_URL);
  $('list').hidden = true; $('btnList').setAttribute('aria-expanded', false);
  if (V.session) { openXRPanel(); return; }
  $('rite').hidden = false; drawRite(true);
}
function closeRite() { if (!rite) return; clearTimeout(rite.timer); rite = null; dragEnd(); $('rite').hidden = true; V.panel = null; }
function endRite() { closeRite(); $('view').focus({ preventScroll: true }); }
const showRite = () => V.session ? drawXR() : drawRite();
function riteAsk() { if (!rite) return; rite.hold = false; rite.mood = 'neutral'; rite.say = RITE[rite.step].say; showRite(); }
function riteStart() { if (!rite || rite.phase !== 'intro') return; rite.phase = 'play'; riteAsk(); }
function riteRest() { if (!rite) return; rite.phase = 'rest'; rite.say = UI.riteRest; showRite(); }
function riteQuiz() { riteDone = true; closeRite(); openQuiz(); }
function ritePick(id) {
  if (!rite || rite.phase !== 'play' || rite.hold || rite.placed.has(id)) return;
  rite.pick = rite.pick === id ? null : id; showRite();
}
function riteHint() { if (!rite || rite.phase !== 'play') return; rite.mood = 'neutral'; rite.say = UI.ritePickFirst; showRite(); }
// at: 놓은 자리(음식 id), 'table'(상 위 다른 곳), null(상 밖)
function riteTry(id, at) {
  if (!rite || rite.phase !== 'play' || rite.hold || rite.placed.has(id)) return;
  if (at === null) { showRite(); return; }
  const want = RITE[rite.step], f = riteFood(id);
  clearTimeout(rite.timer); rite.pick = null;
  if (id === want.id && at === want.id) {
    rite.placed.add(id); rite.step++; rite.mood = 'happy'; rite.fresh = id;
    const n = rite.n++ % 3;
    if (rite.step >= RITE.length) { rite.phase = 'done'; rite.say = UI.riteDone; rite.timer = setTimeout(riteRest, reduce ? 1500 : 3000); }
    else { rite.hold = true; rite.say = [`${RITE_PRAISE[0][n]}! ${josa(f.ko, '을', '를')} 올렸어요.`, `${RITE_PRAISE[1][n]}! ${f.en} is on the table.`]; rite.timer = setTimeout(riteAsk, 1300); }
  } else if (id !== want.id) {
    rite.mood = 'frustrated'; rite.wrong = id;
    rite.say = [`그건 ${josa(f.ko, '이에요', '예요')}. 지금 필요한 건 ${want.ko}(${want.koDesc})${batchim(want.ko) ? '이에요' : '예요'}.`, `That's ${f.en} (${f.enDesc}). Right now I need ${want.en} (${want.enDesc}).`];
  } else { rite.mood = 'neutral'; rite.say = UI.riteAlmost; }
  showRite();
}

// PC 화면
$('rTable').insertAdjacentHTML('afterbegin', TABLE_SVG);
$('rClose').onclick = endRite;
let drag = null, noClick = 0;    // drag: {id, x0, y0, pid, el}
function drawRite(first) {
  if (!rite || V.session) return;
  const r = rite, E = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const pct = (e, f, w) => { const [x, y] = spotXY(f); e.style.left = x / TW * 100 + '%'; e.style.top = y / TH * 100 + '%'; e.style.width = w / TW * 100 + '%'; };
  const fk = $('rite').contains(document.activeElement) && document.activeElement.dataset.k;
  $('rTitle').textContent = tr('rite'); $('rClose').setAttribute('aria-label', tr('close'));
  $('rNpcImg').src = npcSrc(r.mood); $('rNpcImg').alt = tr('riteNpc');
  $('rText').textContent = two(r.say);
  const act = r.phase === 'intro' ? [tr('riteStart'), riteStart] : r.phase === 'rest' ? [tr('riteToQuiz'), riteQuiz] : null;
  if (act) { const b = E('button', 'primary', act[0]); b.onclick = act[1]; b.dataset.k = 'act'; $('rAct').replaceChildren(b); } else $('rAct').replaceChildren();
  $('rAct').hidden = !act;
  // 상 위
  const layer = [], want = r.phase === 'play' && !r.hold && RITE[r.step];
  if (want) {
    const g = E('button', 'ghost'); g.dataset.k = 'ghost'; pct(g, want, rowW(want) * 1.05);
    g.setAttribute('aria-label', r.pick ? `${tr('ritePlace')}: ${two([riteFood(r.pick).ko, riteFood(r.pick).en])}` : tr('riteSpot'));
    g.onclick = () => r.pick ? riteTry(r.pick, want.id) : riteHint();
    layer.push(g);
  }
  for (const f of [...RITE].sort((a, b) => a.v - b.v)) if (r.placed.has(f.id)) {
    const im = E('img', 'food' + (r.fresh === f.id ? ' new' : '')); im.src = foodSrc(f); im.alt = two([f.ko, f.en]); im.draggable = false; pct(im, f, foodW(f)); layer.push(im);
  }
  $('rLayer').replaceChildren(...layer);
  $('rFront').textContent = tr('riteFront');
  // 음식 상자
  $('rInvTitle').textContent = tr('riteFoods');
  $('rFoods').replaceChildren(...RITE_INV.map(id => {
    const f = riteFood(id), done = r.placed.has(id), b = E('button', 'card' + (r.pick === id ? ' on' : '') + (done ? ' done' : '') + (r.wrong === id ? ' shake' : ''));
    const im = E('img'); im.src = foodSrc(f); im.alt = ''; im.draggable = false;
    b.append(im, E('b', '', two([f.ko, f.en])), E('span', '', two([f.koDesc, f.enDesc])));
    b.dataset.k = id; b.disabled = done; b.setAttribute('aria-pressed', String(r.pick === id));
    b.onclick = () => { if (performance.now() - noClick < 400) return; ritePick(id); if (rite && rite.pick === id && $('rLayer').querySelector('.ghost')) $('rLayer').querySelector('.ghost').focus({ preventScroll: true }); };
    b.onpointerdown = e => dragStart(e, id, b);
    return b;
  }));
  $('rNote').textContent = tr('riteNote');
  r.wrong = null; r.fresh = null;
  const keep = fk && $('rite').querySelector(`[data-k="${fk}"]:not(:disabled)`);
  if (first) ($('rAct').firstChild || $('rClose')).focus({ preventScroll: true });
  else if (keep) keep.focus({ preventScroll: true });
  else if (fk) ($('rAct').firstChild || $('rLayer').querySelector('.ghost') || $('rClose')).focus({ preventScroll: true });
}
// 끄는 동안은 창 전체에서 포인터를 받는다(카드가 다시 그려져도 끊기지 않게). 오른쪽 클릭·창 전환이면 그만둔다
function dragStart(e, id, b) {
  if (e.button || !rite || rite.phase !== 'play' || rite.hold || rite.placed.has(id)) return;
  e.preventDefault();                       // 마우스로 끌 때 글자·그림이 선택되어 파랗게 칠해지지 않게
  dragEnd(); getSelection().removeAllRanges();
  drag = { id, x0: e.clientX, y0: e.clientY, pid: e.pointerId, el: null, w: b.firstChild.getBoundingClientRect().width };
  addEventListener('pointermove', dragMove); addEventListener('pointerup', dragDrop); addEventListener('pointercancel', dragCancel);
  addEventListener('contextmenu', dragCancel, true); addEventListener('blur', dragCancel);
}
function dragCancel(e) { if (!drag) return; if (e && e.type === 'contextmenu') e.preventDefault(); dragEnd(); }
function dragMove(e) {
  if (!drag || drag.pid !== e.pointerId) return;
  if (!drag.el) {
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
    const el = drag.el = new Image(); el.src = foodSrc(riteFood(drag.id)); el.className = 'rDrag'; el.alt = '';
    el.style.width = Math.max(72, drag.w * 1.5) + 'px'; document.body.append(el);
  }
  drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px';
  const g = rite && $('rLayer').querySelector('.ghost'); if (g) g.classList.toggle('hot', dropAt(e.clientX, e.clientY) === RITE[rite.step].id);
}
function dragDrop(e) {
  if (!drag || drag.pid !== e.pointerId) return;
  const d = drag; dragEnd();
  if (!d.el) return;       // 끌지 않고 누르면 click 으로 고른다
  noClick = performance.now(); riteTry(d.id, dropAt(e.clientX, e.clientY));
}
function dragEnd() {
  removeEventListener('pointermove', dragMove); removeEventListener('pointerup', dragDrop); removeEventListener('pointercancel', dragCancel);
  removeEventListener('contextmenu', dragCancel, true); removeEventListener('blur', dragCancel);
  for (const el of document.querySelectorAll('.rDrag')) el.remove();      // 남은 그림이 없게 모두 지운다
  drag = null; const g = $('rLayer').querySelector('.ghost'); if (g) g.classList.remove('hot');
}
function dropAt(cx, cy) {
  const b = $('rTable').getBoundingClientRect(), x = (cx - b.left) / b.width * TW, y = (cy - b.top) / b.height * TH;
  const want = rite && rite.phase === 'play' && !rite.hold && RITE[rite.step];   // 빛나는 자리는 넓게 받는다
  if (want) { const [fx, fy] = spotXY(want); if (Math.hypot(x - fx, (y - fy) * 1.2) < rowW(want) * 1.25) return want.id; }
  let best = null, bd = Infinity;
  for (const f of RITE) { const [fx, fy] = spotXY(f), d = Math.hypot(x - fx, (y - fy) * 1.5); if (d < bd) { bd = d; best = f; } }
  if (best && bd < rowW(best) * .7) return best.id;
  const k = Math.max(0, Math.min(1, (y - 90) / 280));
  return y >= 70 && y <= 412 && Math.abs(x - 500) <= (680 + 240 * k) / 2 + 10 ? 'table' : null;
}

// VR 화면: 음식을 골라(누르고) 빛나는 자리를 눌러 놓는다
function drawRiteXR() {
  const r = rite, M = 60, g0 = xg, font = (px, b) => `${b ? '700 ' : ''}${px}px ${FONT}`;
  const xb = [];
  const NW = 150, NH = 300, BX = M + NW + 30, BW = XW - BX - M;
  g0.font = font(34); const said = wrapText(g0, two(r.say), BW - 48), act = r.phase === 'intro' ? [tr('riteStart'), riteStart] : r.phase === 'rest' ? [tr('riteToQuiz'), riteQuiz] : null;
  const bubH = said.length * 50 + 40 + (act ? 104 : 0), topH = Math.max(NH, bubH);
  const ty = 150 + topH + 64, CW = (XW - M * 2 - 6 * 12) / 7, CH = 190, iy = ty + TH + 16;
  const H = Math.round(iy + CH + 100);
  if (xc.height !== H) { xc.height = H; if (xtex) { V.gl.deleteTexture(xtex); xtex = null; } }
  xh = H; V.panel.h = V.panel.w * H / XW;
  const g = xg; g.clearRect(0, 0, XW, H); g.fillStyle = 'rgba(27,23,19,.96)'; rr(g, 4, 4, XW - 8, H - 8, 20); g.fill(); g.strokeStyle = '#4b3f30'; g.lineWidth = 4; g.stroke();
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillStyle = GOLD; g.font = '700 56px "Nanum Myeongjo",Batang,serif'; g.fillText(tr('rite'), M, 104, XW - M * 2 - 200);
  const button = (label, x, y, w, h, fill, fn) => {
    const i = xb.push({ x, y, w, h, fn }) - 1; rr(g, x, y, w, h, 10); g.fillStyle = fill; g.fill();
    g.strokeStyle = xhover === i ? GOLD : '#4b3f30'; g.lineWidth = xhover === i ? 6 : 3; g.stroke();
    g.fillStyle = '#fff'; g.font = font(36, true); g.textAlign = 'center'; g.fillText(label, x + w / 2, y + h / 2 + 13); g.textAlign = 'left';
  };
  button(tr('close'), XW - M - 170, 40, 170, 84, '#2a231c', closeRite);
  // 후손과 말풍선
  rr(g, M, 150, NW, NH, 14); g.fillStyle = '#e8dcc6'; g.fill();
  const ni = riteImage(npcSrc(r.mood));
  if (ni.naturalWidth) { const s = Math.min((NW - 10) / ni.naturalWidth, (NH - 10) / ni.naturalHeight); g.drawImage(ni, M + (NW - ni.naturalWidth * s) / 2, 150 + NH - ni.naturalHeight * s - 5, ni.naturalWidth * s, ni.naturalHeight * s); }
  rr(g, BX, 150, BW, bubH, 16); g.fillStyle = '#efe6d3'; g.fill();
  g.beginPath(); g.moveTo(BX, 150 + 60); g.lineTo(BX - 18, 150 + 76); g.lineTo(BX, 150 + 92); g.fill();
  g.fillStyle = '#2a1f14'; g.font = font(34); said.forEach((l, i) => g.fillText(l, BX + 24, 150 + 54 + i * 50));
  if (act) button(act[0], BX + 24, 150 + said.length * 50 + 40, 320, 84, '#2f7767', act[1]);
  // 상
  const tb = riteImage(TABLE_URL); if (tb.naturalWidth) g.drawImage(tb, M, ty, TW, TH);
  const want = r.phase === 'play' && !r.hold && RITE[r.step];
  if (want) {
    const [x, y] = spotXY(want), w = rowW(want) * 1.05, h = w / 2.4, i = xb.push({ x: M + x - w / 2, y: ty + y - h / 2, w, h, fn: () => r.pick ? riteTry(r.pick, want.id) : riteHint() }) - 1;
    g.beginPath(); g.ellipse(M + x, ty + y, w / 2, h / 2, 0, 0, Math.PI * 2); g.fillStyle = xhover === i || r.pick ? 'rgba(232,199,102,.42)' : 'rgba(232,199,102,.18)'; g.fill();
    g.setLineDash([14, 10]); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); g.setLineDash([]);
  }
  for (const f of [...RITE].sort((a, b) => a.v - b.v)) if (r.placed.has(f.id)) {
    const im = riteImage(foodSrc(f)); if (!im.naturalWidth) continue;
    const [x, y] = spotXY(f), w = foodW(f), h = w * im.naturalHeight / im.naturalWidth; g.drawImage(im, M + x - w / 2, ty + y - h * .78, w, h);
  }
  g.fillStyle = PAPER; g.font = font(28); g.textAlign = 'center'; g.fillText(tr('riteFront'), XW / 2, ty - 8); g.textAlign = 'left';
  // 음식 상자
  RITE_INV.forEach((id, k) => {
    const f = riteFood(id), done = r.placed.has(id), x = M + k * (CW + 12), on = r.pick === id;
    const i = done || r.phase !== 'play' || r.hold ? -1 : xb.push({ x, y: iy, w: CW, h: CH, fn: () => ritePick(id) }) - 1;
    rr(g, x, iy, CW, CH, 12); g.fillStyle = on ? '#dfeee8' : '#ece3d2'; g.fill();
    if (on || xhover === i && i >= 0) { g.strokeStyle = on ? '#2f7767' : GOLD; g.lineWidth = 6; g.stroke(); }
    const im = riteImage(foodSrc(f));
    if (im.naturalWidth) { const s = Math.min((CW - 24) / im.naturalWidth, 96 / im.naturalHeight); g.globalAlpha = done ? .3 : 1; g.drawImage(im, x + (CW - im.naturalWidth * s) / 2, iy + 14 + (96 - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s); g.globalAlpha = 1; }
    g.fillStyle = '#2a1f14'; g.textAlign = 'center'; g.font = font(30, true); g.fillText(two([f.ko, f.en]) + (done ? ' ✓' : ''), x + CW / 2, iy + 148, CW - 10);
    g.font = font(20); g.fillText(two([f.koDesc, f.enDesc]), x + CW / 2, iy + 176, CW - 10); g.textAlign = 'left';
  });
  g.fillStyle = PAPER; g.globalAlpha = .75; g.font = font(24); g0.font = font(24);
  wrapText(g, tr('riteNote'), XW - M * 2).slice(0, 2).forEach((l, i) => g.fillText(l, M, iy + CH + 44 + i * 34)); g.globalAlpha = 1;
  xbtn = xb;
  xtex = V.canvasTexture(xc, xtex); V.panel.tex = xtex;
}

// ── VR 안의 패널 (DOM을 쓸 수 없어 캔버스에 그림) ────────
const XW = 1120, XFOLD = 2, XPAGE = 11;
let xc, xg, xtex, xbtn = [], xhover = -1, xpage = 0, xh = 800;
const xphoto = {};
function openXRPanel() {
  if (!xc) [xc, xg] = canvas(XW, xh);
  xpage = 0; xhover = -1;
  V.panel = { tex: null, yaw: V.headYaw, pitch: 0, w: .76, h: .5 };
  drawXR();
}
function wrapText(g, text, width) {
  const out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      let rest = w;
      if (line && g.measureText(line + ' ' + rest).width > width) { out.push(line); line = ''; }
      while (g.measureText(rest).width > width) { let k = rest.length; while (k > 1 && g.measureText(rest.slice(0, k)).width > width) k--; out.push(rest.slice(0, k)); rest = rest.slice(k); }
      line = line ? line + ' ' + rest : rest;
    }
    out.push(line);
  }
  return out;
}
// 순서: 제목 - 음성 - 사진 - 설명문. 설명문을 펼치면 사진 자리까지 쓴다
function drawXR() {
  if (V.session && rite && V.panel) return drawRiteXR();
  if (V.session && quiz && V.panel) return drawQuizXR();
  if (!V.session || !point || !V.panel) return;
  const TEXT = `38px ${FONT}`, LH = 58, M = 60, ph = photosOf(point), f = ph[photoIdx], text = L(point, 'text').trim();
  xg.font = TEXT;
  const lines = text ? wrapText(xg, text, XW - M * 2) : [], over = folds(point) && lines.length > XFOLD, open = expanded && over;
  const showImg = f && !open, pages = Math.max(1, Math.ceil(lines.length / XPAGE)); xpage = Math.min(xpage, pages - 1);
  const paged = (open || !over) && pages > 1;
  const shown = over && !open ? lines.slice(0, XFOLD) : lines.slice(xpage * XPAGE, (xpage + 1) * XPAGE);
  if (over && !open) shown[XFOLD - 1] = shown[XFOLD - 1].replace(/.{1,2}$/, '') + '…';
  let im = null, iw = 0, ih = 0;
  if (showImg) {
    im = xphoto[f.src]; if (!im) { im = xphoto[f.src] = new Image(); im.onload = im.onerror = drawXR; im.src = f.src; }
    if (im.naturalWidth) { const s = Math.min((XW - M * 2) / im.naturalWidth, 560 / im.naturalHeight); iw = im.naturalWidth * s; ih = im.naturalHeight * s; } else ih = 200;
  }
  const bad = im && im.complete && !im.naturalWidth, cap = showImg ? (bad ? `${tr('noPhoto')}: ${f.src}` : L(f, 'caption')) : '', many = showImg && ph.length > 1;
  // 높이를 먼저 정하고 그린다
  let H = 150;
  if (audioOf(point)) H += 116;
  if (showImg) H += ih + 20 + (cap ? 50 : 0) + (many ? 96 : 0);
  if (shown.length) H += shown.length * LH + 20;
  if (over || paged) H += 96;
  H = Math.round(H + 30);
  if (xc.height !== H) { xc.height = H; if (xtex) { V.gl.deleteTexture(xtex); xtex = null; } }
  xh = H; V.panel.h = V.panel.w * H / XW;
  const g = xg; xbtn = [];
  g.clearRect(0, 0, XW, H); g.fillStyle = 'rgba(27,23,19,.96)'; rr(g, 4, 4, XW - 8, H - 8, 20); g.fill(); g.strokeStyle = '#4b3f30'; g.lineWidth = 4; g.stroke();
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const btn = (label, x, y, w, h, fn) => {
    const i = xbtn.length; xbtn.push({ x, y, w, h, fn });
    rr(g, x, y, w, h, 10); g.fillStyle = '#2a231c'; g.fill(); g.strokeStyle = xhover === i ? GOLD : '#4b3f30'; g.lineWidth = xhover === i ? 6 : 3; g.stroke();
    g.fillStyle = '#fff'; g.font = `700 36px ${FONT}`; g.textAlign = 'center'; g.fillText(label, x + w / 2, y + h / 2 + 13); g.textAlign = 'left';
  };
  g.fillStyle = GOLD; g.font = '700 56px "Nanum Myeongjo",Batang,serif'; g.fillText(L(point, 'label'), M, 104, XW - M * 2 - 200);
  btn(tr('close'), XW - M - 170, 40, 170, 84, closePoint);
  let y = 150;
  if (audioOf(point)) {
    if (audioErr) { g.fillStyle = '#f0a88a'; g.font = `32px ${FONT}`; g.fillText(tr('noAudio'), M, y + 56); }
    else {
      btn(playLabel(), M, y, 240, 84, toggleAudio);
      const x0 = M + 280, x1 = XW - M - 190; g.fillStyle = '#4b3f30'; g.fillRect(x0, y + 38, x1 - x0, 8);
      g.fillStyle = GOLD; g.fillRect(x0, y + 38, (x1 - x0) * (audio.duration ? audio.currentTime / audio.duration : 0), 8);
      g.fillStyle = PAPER; g.font = `30px ${FONT}`; g.textAlign = 'right'; g.fillText(`${mmss(audio.currentTime)} / ${mmss(audio.duration)}`, XW - M, y + 53); g.textAlign = 'left';
    }
    y += 116;
  }
  if (showImg) {
    if (iw) g.drawImage(im, (XW - iw) / 2, y, iw, ih);
    y += ih + 20;
    if (cap) { g.fillStyle = PAPER; g.font = `30px ${FONT}`; g.fillText(cap, M, y + 24, XW - M * 2); y += 50; }
    if (many) {
      btn(tr('prevX'), M, y, 220, 76, () => showPhoto(photoIdx - 1)); btn(tr('nextX'), M + 240, y, 220, 76, () => showPhoto(photoIdx + 1));
      g.fillStyle = PAPER; g.font = `30px ${FONT}`; g.fillText(`${photoIdx + 1} / ${ph.length}`, M + 490, y + 48); y += 96;
    }
  }
  if (shown.length) { g.fillStyle = PAPER; g.font = TEXT; for (const l of shown) { g.fillText(l, M, y + 42, XW - M * 2); y += LH; } y += 20; }
  if (over) btn(tr(open ? 'less' : 'more'), M, y, 200, 76, () => { expanded = !expanded; xpage = 0; drawXR(); });
  if (paged) {
    const x = over ? M + 220 : M;
    btn(tr('prevPage'), x, y, 160, 76, () => { xpage = Math.max(0, xpage - 1); drawXR(); }); btn(tr('nextPage'), x + 180, y, 180, 76, () => { xpage = Math.min(pages - 1, xpage + 1); drawXR(); });
    g.fillStyle = PAPER; g.font = `30px ${FONT}`; g.fillText(`${xpage + 1} / ${pages}`, x + 390, y + 48);
  }
  xtex = V.canvasTexture(xc, xtex); V.panel.tex = xtex;
}
const btnAt = (u, v) => xbtn.findIndex(b => u * XW >= b.x && u * XW <= b.x + b.w && v * xh >= b.y && v * xh <= b.y + b.h);

// ── 일시정지 (Esc) ─────────────────────────────────────
// 아무 창·메뉴도 열려 있지 않을 때 Esc로 연다. 재생 중이던 영상(현장음)·배경 음악·해설을 멈췄다가 계속하기에서 다시 튼다
let paused = null;   // {list: 멈춘 미디어(배경 음악 제외), focus: 돌아갈 곳}
function openPause() {
  if (paused || !started || EDIT || V.session || busy) return;
  const s = src[spotId], list = [audio, s && s.video].filter(m => m && !m.paused);
  for (const m of list) m.pause();
  music.pause();       // 배경 음악은 계속하기에서 설정(musicOn)대로 다시 튼다
  paused = { list, focus: document.activeElement };
  keys.clear(); vel = [0, 0]; setSettings(false);
  const B = (k, fn, cls) => { const b = document.createElement('button'); b.textContent = tr(k); b.onclick = fn; if (cls) b.className = cls; return b; };
  $('psTitle').textContent = tr('pause');
  $('psText').textContent = tr('pauseHint'); $('psText').hidden = !matchMedia('(pointer: fine)').matches;   // Esc 안내는 마우스가 있을 때만
  $('psAct').replaceChildren(B('resume', resume, 'primary'), B('restart', () => location.reload()));   // 처음부터: 새로 불러와 시작 화면으로
  $('pause').hidden = false; $('psAct').firstChild.focus();
}
function resume() {
  if (!paused) return;
  const p = paused; paused = null; $('pause').hidden = true;
  for (const m of p.list) m.play().catch(() => {});
  if (musicOn) setMusic(true);
  (p.focus && p.focus.isConnected && p.focus !== document.body ? p.focus : view).focus({ preventScroll: true });
}
$('pause').onclick = e => { if (e.target === $('pause')) resume(); };
// 화면의 일시정지 버튼 (Esc가 없는 휴대폰용). 열린 해설·목록은 닫고 연다
$('btnPause').onclick = () => { setSettings(false); $('list').hidden = true; $('btnList').setAttribute('aria-expanded', false); closePoint(); openPause(); };
if (EDIT) $('btnPause').hidden = true;
$('spots').hidden = !EDIT;
if (!EDIT) document.addEventListener('contextmenu', e => e.preventDefault());   // 투어에서는 오른쪽 클릭 메뉴를 열지 않는다(에디터는 글 칸 때문에 둔다)     // 왼쪽 아래 장소 버튼은 에디터에서만(투어는 바닥 화살표로 이동)

// ── 설정 (오른쪽 위 톱니바퀴) ───────────────────────────
// 배경 음악, 현장음, 전체 화면. 창 밖을 누르거나 Esc로 닫는다. 사진·일시정지·미니게임·퀴즈 창이 열려 있으면 숨는다(CSS)
function setSettings(open) {
  $('settings').hidden = !open; $('btnSettings').setAttribute('aria-expanded', open);
  if (open) $('stList').querySelector('button:not([hidden])').focus();
}
$('btnSettings').onclick = () => setSettings($('settings').hidden);
$('stClose').onclick = () => { setSettings(false); $('btnSettings').focus(); };
document.addEventListener('pointerdown', e => { if (!$('settings').hidden && !e.target.closest('#settings,#btnSettings')) setSettings(false); }, true);
if (EDIT) $('btnSettings').hidden = true;

// ── 입력 ───────────────────────────────────────────────
const view = $('view'), ptr = new Map();
let moved = 0, pinch = 0, hoverItem = null, vel = [0, 0], velT = 0;
const K = () => V.cam.fov / view.clientHeight;
const clampCam = () => { V.cam.pitch = Math.max(-80, Math.min(85, V.cam.pitch)); V.cam.yaw = norm180(V.cam.yaw); };
view.addEventListener('pointerdown', e => { if (e.button) return; try { view.setPointerCapture(e.pointerId); } catch (_) {} ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) { moved = 0; vel = [0, 0]; if (ed.on && !busy) { const d = V.screenRay(e.clientX, e.clientY), h = V.pick(d); ed.grab = h && h.item || null; if (ed.grab) { const [y, p] = yawPitch(d); ed.off = [ed.grab.yaw - y, ed.grab.pitch - p]; } } } else { moved = 99; pinch = 0; ed.grab = null; } $('list').hidden = true; $('btnList').setAttribute('aria-expanded', false); });
view.addEventListener('pointermove', e => {
  const o = ptr.get(e.pointerId);
  if (!o) { hover(e.pointerType === 'mouse' ? V.pick(V.screenRay(e.clientX, e.clientY)) : null); return; }
  const dx = e.clientX - o[0], dy = e.clientY - o[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && !busy) zoom(pinch / d); pinch = d; return; }
  moved += Math.hypot(dx, dy);
  if (ed.grab) { if (moved > 6 && !busy) dragItem(e); return; }
  if (moved > 6 && !busy) { view.classList.add('drag'); const k = K(); V.cam.yaw -= dx * k; V.cam.pitch += dy * k; vel = [-dx * k, dy * k].map(v => Math.max(-2, Math.min(2, v))); velT = performance.now(); clampCam(); }
});
const up = e => {
  if (!ptr.delete(e.pointerId)) return;
  pinch = 0; view.classList.remove('drag');
  if (performance.now() - velT > 60) vel = [0, 0];   // 멈췄다가 놓으면 미끄러지지 않게
  const g = ed.grab; ed.grab = null;
  if (g && moved > 6) { ed.dragEnd(g); return; }
  if (e.type === 'pointerup' && moved <= 6 && !busy) {
    const h = V.pick(V.screenRay(e.clientX, e.clientY));
    if (ed.on) ed.select(h && h.item || null);
    else if (h && h.item) h.item.act();
  }
};
const r1 = v => Math.round(v * 10) / 10;
function dragItem(e) {
  const g = ed.grab, l = g.ref; let [y, p] = yawPitch(V.screenRay(e.clientX, e.clientY));
  y = norm180(y + ed.off[0]); p += ed.off[1];
  if (g.type === 'link') p = Math.max(-60, Math.min(-8, g.mate ? p - 8 : p));
  l.yaw = r1(y); l.pitch = r1(Math.max(-80, Math.min(80, p)));
  for (const it of V.items) if (it.ref === l) { it.yaw = l.yaw; it.pitch = it.mate ? l.pitch + 8 : l.pitch; }
}
view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
view.addEventListener('pointerleave', () => hover(null));
function hover(h) { hoverItem = h && h.item || null; view.classList.toggle('hit', !!hoverItem); }
function zoom(f) { V.cam.fov = Math.max(30, Math.min(85, V.cam.fov * f)); }
view.addEventListener('wheel', e => { e.preventDefault(); if (!busy) zoom(Math.exp(e.deltaY * .0008)); }, { passive: false });
const keys = new Set();
addEventListener('keydown', e => {
  if (!started || e.target.closest?.('input,textarea,select,audio')) return;
  if (paused) { if (e.key === 'Escape') resume(); return; }
  if (!$('settings').hidden) { if (e.key === 'Escape') { setSettings(false); $('btnSettings').focus(); } return; }
  if (!$('photo').hidden) { if (e.key === 'Escape') hidePhoto(); else if (e.key === 'ArrowLeft') $('phPrev').hidden || $('phPrev').click(); else if (e.key === 'ArrowRight') $('phNext').hidden || $('phNext').click(); return; }
  if (rite) { if (e.key === 'Escape') endRite(); return; }
  if (quiz) { if (e.key === 'Escape') endQuiz(); return; }
  if (e.key === 'Escape') {      // 열린 것이 있으면 닫고, 아무것도 없을 때만 일시정지
    if (point) closePoint();
    else if (!$('list').hidden) { $('list').hidden = true; $('btnList').setAttribute('aria-expanded', false); }
    else openPause();
    return;
  }
  if (e.key.startsWith('Arrow')) { keys.add(e.key); e.preventDefault(); }
});
addEventListener('keyup', e => keys.delete(e.key)); addEventListener('blur', () => keys.clear());

function hoverStep(hot) { for (const it of V.items) { const on = hot.some(x => x && (x === it || x.mate === it || it.mate === x)) || ed.on && ed.isSelected(it.ref); it.hover += ((on ? 1 : 0) - it.hover) * .2; } }
let lastT = 0;
V.onframe = t => {
  const dt = Math.min(50, t - lastT); lastT = t;
  tick(); hoverStep([hoverItem]);
  if (busy) { vel = [0, 0]; return; }
  if (!ptr.size && (Math.abs(vel[0]) > .01 || Math.abs(vel[1]) > .01)) { V.cam.yaw += vel[0]; V.cam.pitch += vel[1]; vel = vel.map(v => v * .9); clampCam(); }
  const s = dt * .06;
  if (keys.size) { V.cam.yaw += s * (keys.has('ArrowRight') - keys.has('ArrowLeft')); V.cam.pitch += s * (keys.has('ArrowUp') - keys.has('ArrowDown')); clampCam(); }
  if (!started && !reduce) V.cam.yaw = norm180(V.cam.yaw + dt * .003);
};

// ── 하단 메뉴 ──────────────────────────────────────────
function renderNav() {
  $('spots').replaceChildren(...Object.entries(T.spots).map(([id, s]) => { const b = document.createElement('button'); b.textContent = L(s, 'name'); if (id === spotId) b.setAttribute('aria-current', 'true'); b.onclick = () => go(id); return b; }));
  $('list').replaceChildren(...T.spots[spotId].points.map(p => {
    const b = document.createElement('button'); b.textContent = L(p, 'label');
    b.onclick = async () => { if (busy) return; $('list').hidden = true; $('btnList').setAttribute('aria-expanded', false); const c = V.cam, y = c.yaw, q = c.pitch, d = norm180(p.yaw - y); vel = [0, 0]; openPoint(p); await tween(500, k => { c.yaw = norm180(y + d * k); c.pitch = q + (p.pitch - q) * k; }); };
    return b;
  }));
  if (quizAt(spotId)) { const b = document.createElement('button'); b.textContent = L(T.quiz, 'label') || tr('quiz'); b.onclick = openQuiz; $('list').append(b); }
}
$('btnList').onclick = () => { const h = $('list').hidden = !$('list').hidden; $('btnList').setAttribute('aria-expanded', !h); };
function setMusic(on) {
  musicOn = on; $('btnMusic').setAttribute('aria-pressed', on);
  if (!on) { music.pause(); return; }
  if (!music.getAttribute('src')) music.src = MUSIC;
  if (paused) return;      // 일시정지 중에는 계속하기에서 튼다
  music.play().catch(e => { if (musicOn && e.name !== 'AbortError') failMusic(); });
}
function failMusic() { if (!musicOn) return; setMusic(false); note(tr('noMusic')); setTimeout(() => note(''), 4000); }
music.addEventListener('error', failMusic);
$('btnMusic').onclick = () => setMusic(!musicOn);
document.addEventListener('visibilitychange', () => { if (V.session) return; if (document.hidden) music.pause(); else if (musicOn && !paused) music.play().catch(() => {}); });
$('btnAmbient').onclick = () => { ambient = !ambient; $('btnAmbient').setAttribute('aria-pressed', ambient); const s = src[spotId]; if (s) s.video.muted = !ambient; };
$('btnFull').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
if (!document.fullscreenEnabled) $('btnFull').hidden = true;
document.addEventListener('fullscreenchange', () => $('btnFull').setAttribute('aria-pressed', !!document.fullscreenElement));

// ── VR ─────────────────────────────────────────────────
if (navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then(ok => { $('btnVR').hidden = !ok; }).catch(() => {});
$('btnVR').onclick = async () => {
  if (busy) return; closePoint();
  try {
    await V.startXR({
      select: h => { if (!h) return; if (h.panel) { const b = xbtn[btnAt(h.u, h.v)]; if (b) b.fn(); } else if (!busy) h.item.act(); },
      frame: (t, rays) => {
        tick(); hoverStep(rays.map(r => r.hit && r.hit.item));
        const ph = rays.find(r => r.hit && r.hit.panel), i = ph ? btnAt(ph.hit.u, ph.hit.v) : -1;
        if (i !== xhover) { xhover = i; drawXR(); }
      },
      end: closePoint
    });
  } catch (e) { note(`${tr('noVR')}: ${e.message}`); setTimeout(() => note(''), 4000); }
};

// ── 시작 ───────────────────────────────────────────────
function begin() {
  started = true; $('intro').hidden = true; document.body.classList.remove('intro'); $('bar').hidden = false;
  // 둘러보기 시작을 누르면 배경 음악과 현장음을 켠다(버튼으로 끌 수 있다). 에디터는 조용히 연다
  if (!EDIT) { ambient = true; $('btnAmbient').setAttribute('aria-pressed', true); setMusic(true); }
  play(spotId || T.start); view.focus({ preventScroll: true }); tween(400, k => { V.itemAlpha = k; });
}
$('iStart').onclick = begin;
$('iLang').hidden = false;
for (const b of $('iLang').children) b.onclick = () => setLang(b.dataset.lang);
document.addEventListener('visibilitychange', () => { const s = src[spotId]; if (!s || V.session) return; if (document.hidden) { s.video.pause(); audio.pause(); } else if (!paused) s.video.play().catch(() => {}); });
V.itemAlpha = 0;
go(T.start);
function refresh() { if (!spotId) return; if (!busy) setItems(spotId); applyLang(); $('plank').textContent = L(T.spots[spotId], 'name'); renderNav(); }
window.__tour = { T, V, ed, ICONS, partsOf, autoIcon, iconOf, own, audioOf, photosOf, quizItems, openQuiz, get quiz() { return quiz; }, setLang, get lang() { return lang; }, go, begin, refresh, openPoint, closePoint, tween, note, get spot() { return spotId; }, get busy() { return busy; }, audio, src };
if (EDIT) {
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) $('iSub').textContent = '편집은 edit.bat으로 연 화면에서만 할 수 있습니다';
  else { const c = document.createElement('script'); c.src = 'js/editor.js'; document.body.append(c); }
}
})();
