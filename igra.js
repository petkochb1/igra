/* Ekspedicija: porodična igra na tabli.
   Sintaksa je namerno starija (bez ?. i ??) zbog Samsung TV browsera iz 2019. */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
var pick = function (a) { return a[rnd(0, a.length - 1)]; };
var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function load(k) { try { return JSON.parse(localStorage.getItem('eks_' + k)); } catch (e) { return null; } }
function store(k, v) { try { localStorage.setItem('eks_' + k, JSON.stringify(v)); } catch (e) {} }

/* ---------- podešavanja ---------- */
var LAVA_MAX = 6, ERUPT_BACK = 2, FINISH = 32, FINISH_STARS = 5;
var LEVELS = { 1: '6–8 godina', 2: '9–12 godina', 3: 'Odrasli' };
var TYPES = {
  math:   { n: 'Brza računica', i: '🔢', c: '#c2410c', d: 'Izračunaj pre nego što istekne vreme.' },
  odd:    { n: 'Nađi uljeza', i: '🔍', c: '#7c3aad', d: 'Jedan ne pripada ostalima. Koji?' },
  echo:   { n: 'Ponovi melodiju', i: '🎵', c: '#23306e', d: 'Gledaj i slušaj, pa ponovi istim redom strelicama ili dodirom.' },
  act:    { n: 'Pantomima', i: '🎭', c: '#a81e5b', d: 'Pokaži pojam bez reči i zvukova. Ostali pogađaju.' },
  quiz:   { n: 'Znaš li?', i: '💡', c: '#0f6d8c', d: 'Pitanje o svetu oko nas.' },
  word:   { n: 'Majstor reči', i: '🔤', c: '#1d6b45', d: 'Složi reč.' },
  eye:    { n: 'Oštro oko', i: '👀', c: '#8a4b08', d: 'Imaš par sekundi da prebrojiš. Onda sve nestaje!' },
  katch:  { n: 'Hvataj brojeve', i: '☄️', c: '#3b2a86', d: 'Levo i desno pomeraš korpu. Hvataj samo brojeve koji ispunjavaju pravilo.' },
  maze:   { n: 'Lavirint', i: '🔑', c: '#2b5d34', d: 'Uzmi ključ, pa stigni do vrata.' },
  train:  { n: 'Voz brojeva', i: '🚂', c: '#a02c2c', d: 'Otkrij pravilo i nađi vagon koji nedostaje.' },
  fam:    { n: 'Porodični zadatak', i: '👪', c: '#c0327a', d: 'Svi igraju zajedno! Ako uspete, vulkan se hladi.' },
  chance: { n: 'Iznenađenje', i: '🎁', c: '#0d7a72', d: '' },
  portal: { n: 'Prečica', i: '🌀', c: '#4b3bb5', d: '' }
};
var FIELDS = [null, 'math', 'odd', 'chance', 'katch', 'quiz', 'portal', 'act', 'echo', 'word', 'fam', 'train', 'eye', 'maze', 'chance', 'math', 'portal',
  'katch', 'quiz', 'act', 'odd', 'fam', 'echo', 'word', 'portal', 'math', 'maze', 'chance', 'train', 'eye', 'act', 'quiz', 'end'];
var PORTALS = { 6: 10, 16: 20, 24: 28 };

/* ---------- likovi ---------- */
var CH = [
  { n: 'Lisica', c: '#e0452f', h: '<path d="M20 12l8 30 18-12zM80 12l-8 30-18-12z" fill="#e8782b"/><path d="M26 20l5 15 8-7zM74 20l-5 15-8-7z" fill="#5a2a14"/><path d="M50 24c24 0 32 16 30 30-3 14-18 26-30 26S23 68 20 54c-2-14 6-30 30-30z" fill="#f28c38"/><path d="M21 54c10-4 22 2 29 16 7-14 19-20 29-16-3 14-17 26-29 26S24 68 21 54z" fill="#fff"/><circle cx="37" cy="49" r="5"/><circle cx="63" cy="49" r="5"/><ellipse cx="50" cy="70" rx="6" ry="4.5"/>' },
  { n: 'Panda', c: '#2470e0', h: '<circle cx="24" cy="26" r="12"/><circle cx="76" cy="26" r="12"/><circle cx="50" cy="51" r="31" fill="#fff"/><ellipse cx="37" cy="48" rx="9" ry="11" transform="rotate(20 37 48)"/><ellipse cx="63" cy="48" rx="9" ry="11" transform="rotate(-20 63 48)"/><circle cx="38" cy="47" r="3.6" fill="#fff"/><circle cx="62" cy="47" r="3.6" fill="#fff"/><ellipse cx="50" cy="62" rx="5" ry="3.6"/><path d="M42 69q8 7 16 0" fill="none" stroke="#1b1740" stroke-width="3" stroke-linecap="round"/>' },
  { n: 'Žaba', c: '#f2a20c', h: '<circle cx="31" cy="27" r="14" fill="#53b94a"/><circle cx="69" cy="27" r="14" fill="#53b94a"/><ellipse cx="50" cy="54" rx="33" ry="27" fill="#5fcb55"/><circle cx="31" cy="27" r="9" fill="#fff"/><circle cx="69" cy="27" r="9" fill="#fff"/><circle cx="32" cy="28" r="5"/><circle cx="68" cy="28" r="5"/><path d="M30 58q20 18 40 0" fill="none" stroke="#1b1740" stroke-width="3.5" stroke-linecap="round"/><circle cx="26" cy="54" r="5" fill="#ff9d8a"/><circle cx="74" cy="54" r="5" fill="#ff9d8a"/>' },
  { n: 'Sova', c: '#a13bd1', h: '<path d="M20 14l20 14h20l20-14-4 34H24z" fill="#7b5236"/><circle cx="50" cy="52" r="30" fill="#94663f"/><circle cx="37" cy="46" r="14" fill="#fff3d1"/><circle cx="63" cy="46" r="14" fill="#fff3d1"/><circle cx="38" cy="46" r="7"/><circle cx="62" cy="46" r="7"/><circle cx="40" cy="44" r="2.4" fill="#fff"/><circle cx="64" cy="44" r="2.4" fill="#fff"/><path d="M44 56h12l-6 11z" fill="#ffb400"/>' },
  { n: 'Lav', c: '#0f9a86', h: '<circle cx="50" cy="48" r="38" fill="#b35a1b"/><circle cx="28" cy="27" r="8" fill="#ffcf5a"/><circle cx="72" cy="27" r="8" fill="#ffcf5a"/><circle cx="50" cy="51" r="27" fill="#ffcf5a"/><circle cx="39" cy="46" r="4.6"/><circle cx="61" cy="46" r="4.6"/><ellipse cx="50" cy="61" rx="13" ry="9" fill="#fff3d1"/><path d="M44 56h12l-6 7z"/><path d="M50 63v4" stroke="#1b1740" stroke-width="3"/>' },
  { n: 'Zec', c: '#e8569a', h: '<ellipse cx="36" cy="20" rx="8" ry="21" fill="#d9d4e6"/><ellipse cx="64" cy="20" rx="8" ry="21" fill="#d9d4e6"/><ellipse cx="36" cy="21" rx="4" ry="14" fill="#ffb3c7"/><ellipse cx="64" cy="21" rx="4" ry="14" fill="#ffb3c7"/><circle cx="50" cy="54" r="27" fill="#ebe7f4"/><circle cx="39" cy="50" r="4.6"/><circle cx="61" cy="50" r="4.6"/><path d="M46 59h8l-4 5z" fill="#ff7a9c"/><path d="M45 67h10v8H45z" fill="#fff" stroke="#1b1740" stroke-width="1.5"/>' }
];
function face(ch) {
  var c = CH[ch];
  return '<svg viewBox="0 0 100 118" aria-hidden="true" fill="#1b1740"><ellipse cx="50" cy="112" rx="33" ry="6" opacity=".35"/><path d="M50 62c20 0 20 26 28 48H22c8-22 8-48 28-48z" fill="' + c.c + '" stroke="#fff" stroke-width="4"/>' + c.h + '</svg>';
}

/* ---------- zvuk ---------- */
var AC = null, sound = load('zvuk') !== false;
function tone(f, d, type, when, vol) {
  if (!sound) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    var t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) {}
}
var sfx = {
  tap: function () { tone(520, .06, 'square', 0, .04); },
  hop: function (i) { tone(300 + i * 45, .11); },
  ok: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .22, 'triangle', i * .08); }); },
  no: function () { tone(240, .2, 'sawtooth', 0, .07); tone(170, .35, 'sawtooth', .17, .07); },
  dice: function () { tone(rnd(200, 420), .04, 'square', 0, .05); },
  boom: function () { for (var i = 0; i < 9; i++) tone(rnd(38, 95), .5, 'sawtooth', i * .12, .16); },
  win: function () { [523, 523, 523, 659, 784, 659, 784, 1047].forEach(function (f, i) { tone(f, .26, 'triangle', i * .14, .2); }); },
  zip: function () { for (var i = 0; i < 9; i++) tone(280 + i * 90, .08, 'sine', i * .045); }
};
function hush() { GLAS.stop(); }

/* ---------- veličina i navigacija daljincem ---------- */
var ov = $('#ov'), keys = null, lockUntil = 0;
function resize() {
  var w = innerWidth, h = innerHeight;
  var r = w < h && w <= 900 ? Math.min(w / 25, h / 40) : Math.max(9.5, Math.min(w / 80, h / 45));
  document.documentElement.style.fontSize = r + 'px';
  camera(true);
}
function focusables() {
  var root = ov.hidden ? $('#bar') : ov;
  return $$('.b,.in,.pad', root).filter(function (e) { return !e.disabled && e.offsetParent; });
}
function focus(el) { if (el) try { el.focus({ preventScroll: false }); } catch (e) { el.focus(); } }
function nav(dir) {
  var list = focusables(), cur = document.activeElement;
  if (!list.length) return;
  if (list.indexOf(cur) < 0) return focus(list[0]);
  var a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bs = 1e9;
  list.forEach(function (e) {
    if (e === cur) return;
    var b = e.getBoundingClientRect(), dx = b.left + b.width / 2 - ax, dy = b.top + b.height / 2 - ay;
    var main = dir === 'L' ? -dx : dir === 'R' ? dx : dir === 'U' ? -dy : dy;
    var side = dir === 'L' || dir === 'R' ? Math.abs(dy) : Math.abs(dx);
    if (main < 6) return;
    var s = main + side * 2.5;
    if (s < bs) { bs = s; best = e; }
  });
  if (best) { focus(best); sfx.tap(); }
}
var KEY = { 37: 'L', 38: 'U', 39: 'R', 40: 'D', 13: 'OK', 32: 'OK' };
// Neki TV browseri strelicama pomeraju kursor. Tada je sve sporije, pa tajmeri dobijaju dodatno vreme.
var arrows = false, mouse = false;
document.addEventListener('mousemove', function () { mouse = true; });
document.addEventListener('touchstart', function () { arrows = true; });
document.addEventListener('keydown', function (e) {
  var k = KEY[e.keyCode], a = document.activeElement, typing = a && a.tagName === 'INPUT';
  if (!k) return;
  if (k !== 'OK') arrows = true;
  if (typing && (k === 'L' || k === 'R' || e.keyCode === 32)) return;
  e.preventDefault();
  if (keys && keys(k)) return;
  if (k !== 'OK') return nav(k);
  if (e.repeat || Date.now() < lockUntil) return;      // štiti od duplog pritiska
  if (typing && window.TVAPP) { var nn = window.prompt('Име играча', a.value); if (nn) { a.value = cyr(nn).slice(0, 10); a.oninput(); } return; }
  if (typing) return nav('D');
  if (a && focusables().indexOf(a) >= 0) a.click(); else focus(focusables()[0]);
});
function show(html, color) {
  keys = null; ov.style.setProperty('--c', color || '#1f7a52'); ov.innerHTML = html; ov.hidden = false; ov.scrollTop = 0;
  lockUntil = Date.now() + 350;
  focus($('[data-af]', ov) || focusables()[0]);
  ov.scrollTop = 0; GLAS.screen(ov);
}
function hide() { ov.hidden = true; ov.innerHTML = ''; keys = null; hush(); }
function clicked(btns) {     // vraća indeks pritisnutog dugmeta
  return new Promise(function (res) {
    btns.forEach(function (b, i) { b.onclick = function () { btns.forEach(function (x) { x.onclick = null; }); sfx.tap(); res(i); }; });
  });
}
async function ask(html, btns, color) {     // ekran sa dugmadima, vraća indeks izbora
  show(html + '<div class="row">' + btns.map(function (t, i) { return t ? '<button class="b' + (i ? '' : ' main') + '"' + (i ? '' : ' data-af') + '>' + t + '</button>' : ''; }).join('') + '</div></div>', color);
  var real = btns.map(function (t, i) { return t ? i : -1; }).filter(function (i) { return i >= 0; });
  return real[await clicked($$('.row .b', ov))];
}
var toastT;
function toast(t, ms, say) { GLAS.toast(say || t); var e = $('#toast'); e.textContent = t; e.className = 'in-v'; clearTimeout(toastT); toastT = setTimeout(function () { e.className = ''; }, ms || 2200); }

/* ---------- konfete i lava ---------- */
var fx = $('#fx'), fc = fx.getContext('2d'), parts = [];
function burst(kind, n) {
  var w = fx.width = innerWidth, h = fx.height = innerHeight, idle = !parts.length;
  for (var i = 0; i < n; i++) {
    var lava = kind === 'lava';
    parts.push({ x: w / 2 + (lava ? rnd(-w * .1, w * .1) : rnd(-w / 2, w / 2)), y: lava ? h * .45 : -rnd(10, h * .4), vx: (Math.random() - .5) * w * (lava ? .012 : .003), vy: lava ? -Math.random() * h * .028 - 4 : h * .006,
      g: h * (lava ? .0006 : .00006), s: h * (lava ? .02 : .014) * (.6 + Math.random()), c: pick(lava ? ['#ff5a2b', '#ffc928', '#d8321b'] : ['#ffc928', '#ff6b5e', '#59d98e', '#62b6ff', '#fff']), r: Math.random() * 6, l: 150 });
  }
  if (idle) requestAnimationFrame(fxLoop);
}
function fxLoop() {
  fc.clearRect(0, 0, fx.width, fx.height);
  parts = parts.filter(function (p) { return p.l-- > 0 && p.y < fx.height + 30; });
  parts.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.r += .12; fc.save(); fc.translate(p.x, p.y); fc.rotate(p.r); fc.fillStyle = p.c; fc.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); fc.restore(); });
  if (parts.length) requestAnimationFrame(fxLoop); else fc.clearRect(0, 0, fx.width, fx.height);
}

/* ---------- tabla ---------- */
var PTS = [];
function buildBoard() {
  PTS.length = 0;
  var way = [[95, 610], [95, 120], [262, 120], [262, 585], [428, 585], [428, 120], [595, 120], [595, 585], [775, 585], [775, 460], [935, 460], [935, 585], [1100, 585], [1100, 120], [1265, 120], [1265, 585], [1440, 585], [1440, 150]];
  var R = 62, d = 'M' + way[0], i;
  for (i = 1; i < way.length; i++) {
    var a = way[i - 1], b = way[i], c = way[i + 1];
    if (!c) { d += 'L' + b; break; }
    var l1 = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), l2 = Math.abs(c[0] - b[0]) + Math.abs(c[1] - b[1]);
    d += 'L' + (b[0] - (b[0] - a[0]) / l1 * R) + ',' + (b[1] - (b[1] - a[1]) / l1 * R) + 'Q' + b + ' ' + (b[0] + (c[0] - b[0]) / l2 * R) + ',' + (b[1] + (c[1] - b[1]) / l2 * R);
  }
  var pe = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pe.setAttribute('d', d);
  var len = pe.getTotalLength(), near = [];
  for (i = 0; i <= FINISH; i++) { var q = pe.getPointAtLength(len * i / FINISH); PTS.push([q.x, q.y]); }
  for (i = 0; i <= 200; i++) { q = pe.getPointAtLength(len * i / 200); near.push([q.x, q.y]); }

  // ukrasi: nasumično, ali uvek isto i nikad preko staze
  var seed = 11, R1 = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  var used = [], decor = '';
  var D = [
    ['<path d="M-4 26q6-24 2-44h5q5 22 2 44z" fill="#7a4a24"/><path d="M0-20q-26-14-36 6 18-8 36-4 18-6 36 6Q26-32 0-20zq-16-24-32-20 20 4 30 22 8-20 30-20Q14-44 0-20z" fill="#46b35c"/>',
     '<path d="M0 24Q-30 6-28-18-6-8 0 24 6-10 28-20 30 6 0 24zM0 24Q-6-6 0-28 8-6 0 24z" fill="#2f9455"/>',
     '<path d="M-6 20h12V0H-6z" fill="#fff3d1"/><path d="M-22 2q22-38 44 0z" fill="#e0452f"/><circle cx="-7" cy="-7" r="4" fill="#fff"/><circle cx="8" cy="-5" r="3" fill="#fff"/>',
     '<g fill="#ff8fb5"><circle cy="-10" r="8"/><circle cx="10" cy="-2" r="8"/><circle cx="6" cy="9" r="8"/><circle cx="-6" cy="9" r="8"/><circle cx="-10" cy="-2" r="8"/></g><circle r="6" fill="#ffc928"/>'],
    ['<path d="M0 24V-6M0 12q-16-4-16-22M0 6q16-4 16-24M0-4q-6-10-4-20" stroke="#ff7f6b" stroke-width="8" fill="none" stroke-linecap="round"/>',
     '<path d="M-10 24q-12-14 0-26t0-24M8 24q12-12 0-24t2-20" stroke="#3fc48b" stroke-width="7" fill="none" stroke-linecap="round"/>',
     '<g fill="none" stroke="#bfeaff" stroke-width="3"><circle r="9"/><circle cx="15" cy="-17" r="6"/><circle cx="-5" cy="-26" r="4"/></g>',
     '<path d="M0-22l6 14 16 2-12 10 4 16L0 12l-14 8 4-16-12-10 16-2z" fill="#ffb13d"/>'],
    ['<circle r="20" fill="#e88a4a"/><path d="M-20 0q20 12 40 0" stroke="#b9602b" stroke-width="5" fill="none"/><ellipse rx="33" ry="8" fill="none" stroke="#ffd9a0" stroke-width="4" transform="rotate(-18)"/>',
     '<path d="M0-18l4 14 14 4-14 4-4 14-4-14-14-4 14-4z" fill="#ffe89a"/>',
     '<circle r="19" fill="#8fd6d2"/><circle cx="-6" cy="-5" r="5" fill="#63aeb0"/><circle cx="7" cy="6" r="4" fill="#63aeb0"/>',
     '<circle r="3" fill="#fff"/><circle cx="16" cy="12" r="2" fill="#fff"/><circle cx="-14" cy="9" r="2" fill="#fff"/>']];
  for (i = 0; i < 900 && used.length < 62; i++) {
    var x = 15 + R1() * 1570, y = 30 + R1() * 650;
    var z = x < 485 ? 0 : x < 540 ? -1 : x < 1155 ? 1 : x < 1210 ? -1 : 2;
    if (z < 0 || (x > 650 && x < 1045 && y < 400)) continue;
    if (near.some(function (n) { return Math.hypot(n[0] - x, n[1] - y) < 74; })) continue;
    if (used.some(function (n) { return Math.hypot(n[0] - x, n[1] - y) < 62; })) continue;
    used.push([x, y]);
    decor += '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') scale(' + (.8 + R1() * .35).toFixed(2) + ')">' + D[z][Math.floor(R1() * 4)] + '</g>';
  }
  var f = '';
  for (i = 0; i <= FINISH; i++) {
    var p = PTS[i], t = FIELDS[i];
    if (i === 0) f += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="50" fill="#fff"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="41" fill="#1f7a52"/><text x="' + p[0] + '" y="' + (p[1] + 9) + '" font-size="25" fill="#fff" class="d">Start</text>';
    else if (t === 'end') f += '<g transform="translate(' + p + ')"><circle r="62" fill="#ffc928"/><circle r="50" fill="#33256e"/><text y="20" font-size="56">🏆</text></g>';
    else f += '<g transform="translate(' + p + ')"><circle r="47" cy="5" fill="#1b1740" opacity=".35"/><circle r="47" fill="#fff"/><circle r="40" fill="' + TYPES[t].c + '"/><text y="15" font-size="40">' + TYPES[t].i + '</text></g>';
  }
  var links = Object.keys(PORTALS).map(function (k) {
    var a = PTS[k], b = PTS[PORTALS[k]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    return '<path d="M' + a + 'Q' + mx + ' ' + (my - 40) + ' ' + b + '" stroke="#c9b8ff" stroke-width="9" stroke-dasharray="2 20" stroke-linecap="round" fill="none"/>';
  }).join('');
  $('#art').innerHTML = '<svg viewBox="0 0 1600 700" text-anchor="middle" font-family="Rubik,Nunito,sans-serif">' +
    '<rect x="-1500" y="-900" width="2100" height="2500" fill="#1f7a52"/><rect x="1100" y="-900" width="2100" height="2500" fill="#33256e"/>' +
    '<path d="M512-900V0q-34 90 4 180t-6 180 8 180-6 160V1600h670V700q-26-90 4-180t-6-180 6-180-4-160V-900z" fill="#1682ad"/>' +
    '<path d="M512-900V0q-34 90 4 180t-6 180 8 180-6 160V1600" fill="none" stroke="#f3d98b" stroke-width="22"/>' +
    '<path d="M1182 1600V700q-26-90 4-180t-6-180 6-180-4-160V-900" fill="none" stroke="#6a57b8" stroke-width="16"/>' + decor +
    '<ellipse cx="850" cy="340" rx="185" ry="34" fill="#f3d98b"/><path d="M700 340q80-40 108-215h84q28 175 108 215-150 34-300 0z" fill="#7a4247"/><path d="M892 125q28 175 108 215-60 16-130 16 40-90 22-231z" fill="#5d2f3b"/>' +
    '<path id="lavaflow" d="M808 125h84l12 60-20-14-14 62-20-46-16 28-10-40-26 18z" fill="#ff5a2b"/><ellipse cx="850" cy="125" rx="42" ry="11" fill="#ffc928"/>' +
    '<path d="' + d + '" fill="none" stroke="#fff3d1" stroke-width="34" stroke-linejoin="round" opacity=".9"/><path d="' + d + '" fill="none" stroke="#c9a663" stroke-width="5" stroke-dasharray="14 16"/>' + links + f + '</svg>' +
    '<div class="amb puff" style="left:828px;top:78px"></div><div class="amb puff" style="left:828px;top:78px;animation-delay:-2s"></div>' +
    '<div class="amb cloud" style="left:-140px;top:-6px"><svg width="150" height="60"><path d="M20 55a20 20 0 0 1 8-38 28 28 0 0 1 52-6 24 24 0 0 1 44 14 16 16 0 0 1 4 30z" fill="#fff" opacity=".55"/></svg></div>' +
    '<div class="amb fish" style="left:660px;top:640px"><svg width="54" height="34"><path d="M14 17Q30-6 52 17 30 40 14 17L0 6v22z" fill="#ffc928"/><circle cx="41" cy="14" r="3" fill="#1b1740"/></svg></div>' +
    '<div class="amb rocket" style="left:1342px;top:200px"><svg width="34" height="52" style="transform:rotate(90deg)"><path d="M17 0q14 16 10 36H7Q3 16 17 0z" fill="#fff"/><circle cx="17" cy="18" r="5" fill="#1682ad"/><path d="M7 26L0 40h8zM27 26l7 14h-8z" fill="#e0452f"/><path d="M11 37h12l-6 15z" fill="#ffc928"/></svg></div>';
}
function camera(instant) {
  if (window.GRAD && GRAD.on) return GRAD.camera(instant);
  if (!PTS.length) return;
  fit(G ? PTS[G.p[G.turn].pos][0] : PTS[0][0], instant);
}
function fit(px, instant) {
  var st = $('#stage'), W = st.clientWidth, H = st.clientHeight, w = $('#world'), s, x, y;
  if (W / H > 1.45) { s = Math.min(W / 1600, H / 700); x = (W - 1600 * s) / 2; }
  else { s = H / 700; x = Math.min(0, Math.max(W - 1600 * s, W / 2 - px * s)); }   // uspravan telefon: kamera prati igrača
  y = (H - 700 * s) / 2;
  w.style.transition = instant ? 'none' : '';
  w.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
}

/* ---------- stanje i prikaz ---------- */
var G = null;
function save() { store('partija', G); }
function hud(hot) {
  $('#hud').innerHTML = '<div class="chips">' + G.p.map(function (p, i) {
    return '<div class="chip' + (i === G.turn ? ' on' : '') + '">' + face(p.ch) + '<div><b>' + esc(p.name) + '</b><span>⭐ ' + p.stars + '</span></div></div>';
  }).join('') + '</div><div class="lava' + (hot ? ' hot' : '') + '">Vulkan' + Array.apply(null, Array(LAVA_MAX)).map(function (_, i) { return '<i class="' + (i < G.lava ? 'f' : '') + '"></i>'; }).join('') + '</div>';
  var lf = $('#lavaflow'); if (lf) lf.setAttribute('opacity', .15 + .85 * G.lava / LAVA_MAX);
}
function placeTokens() {
  G.p.forEach(function (p, i) {
    var same = G.p.filter(function (q) { return q.pos === p.pos; }), k = same.indexOf(p), n = same.length;
    var dx = n > 1 ? (k - (n - 1) / 2) * 34 : 0, dy = n > 1 ? (k % 2) * 12 : 0;
    var e = p.el; e.style.transform = 'translate(' + (PTS[p.pos][0] + dx) + 'px,' + (PTS[p.pos][1] + dy) + 'px)';
    e.style.zIndex = i === G.turn ? 20 : 5 + k; e.classList.toggle('me', i === G.turn);
  });
}
function makeTokens() {
  $('#tokens').innerHTML = '';
  G.p.forEach(function (p) {
    var e = document.createElement('div'); e.className = 'tok'; e.innerHTML = '<div>' + face(p.ch) + '</div>'; $('#tokens').appendChild(e);
    Object.defineProperty(p, 'el', { value: e, enumerable: false, configurable: true, writable: true });   // da ne uđe u snimljenu partiju
  });
  placeTokens();
}
function zone(pos) { return PTS[pos][0] < 512 ? 0 : PTS[pos][0] < 1182 ? 1 : 2; }
async function walk(p, n) {
  var dir = n < 0 ? -1 : 1, z = zone(p.pos);
  for (var i = 0; i < Math.abs(n); i++) {
    if (p.pos + dir < 0 || p.pos + dir > FINISH) break;
    p.pos += dir;
    p.el.classList.remove('hop'); void p.el.offsetWidth; p.el.classList.add('hop');
    placeTokens(); camera(); sfx.hop(i); await sleep(300);
  }
  p.el.classList.remove('hop');
  if (dir > 0 && zone(p.pos) > z) { toast(zone(p.pos) === 1 ? 'Stigli ste do okeana!' : 'Poletanje! Dobrodošli u svemir!'); sfx.zip(); }
}
function dieHtml(n) {
  var on = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n], s = '';
  for (var i = 0; i < 9; i++) s += '<i class="' + (on.indexOf(i) < 0 ? 'o' : '') + '"></i>';
  return '<div class="die">' + s + '</div>';
}
async function rollDice() {
  var n = rnd(1, 6), e = document.createElement('div'); e.id = 'dice'; e.className = 'roll'; document.body.appendChild(e);
  for (var i = 0; i < 10; i++) { e.innerHTML = i ? e.innerHTML : dieHtml(rnd(1, 6)); $$('i', e).forEach(function (x) { x.className = Math.random() < .5 ? 'o' : ''; }); sfx.dice(); await sleep(85); }
  e.className = 'pop'; e.innerHTML = dieHtml(n); tone(700, .2); await sleep(800); e.remove();
  return n;
}
function award(p, n) { p.stars = Math.max(0, p.stars + n); hud(); }
async function heat(n) {
  G.lava = Math.max(0, Math.min(LAVA_MAX, G.lava + n)); hud(n > 0);
  if (G.lava < LAVA_MAX) return;
  hide(); toast('Vulkan eruptira! Svi beže nazad!', 3000); sfx.boom(); burst('lava', 90);
  $('#app').classList.add('quake'); await sleep(1700); $('#app').classList.remove('quake');
  for (var i = 0; i < ERUPT_BACK; i++) {
    G.p.forEach(function (p) { if (!p.done && p.pos > 0) p.pos--; }); placeTokens(); camera(); sfx.hop(3 - i); await sleep(420);
  }
  G.lava = 0; hud(); await sleep(400);
}

/* ---------- tajmer ---------- */
function Timer(sec, end) {
  if (mouse && !arrows) sec *= 1.5;
  var left = sec, last = performance.now(), dead = false, el = $('.time', ov), bar = $('.time i', ov), tick = Math.ceil(sec);
  function step(t) {
    if (dead) return;
    if (GLAS.busy()) { last = t; requestAnimationFrame(step); return; }      // dok glas čita, vreme stoji
    left -= Math.min(.25, (t - last) / 1000); last = t;       // pauzira se kad je ekran sakriven
    if (left <= 0) { bar.style.transform = 'scaleX(0)'; dead = true; end(); return; }
    bar.style.transform = 'scaleX(' + left / sec + ')';
    if (left < 6) { el.classList.add('low'); if (Math.ceil(left) < tick) { tone(880, .05, 'sine', 0, .07); } }
    tick = Math.ceil(left);
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
  return { stop: function () { dead = true; }, cut: function (s) { left -= s; } };
}

/* ---------- zajednički delovi mini-igara ---------- */
function frame(type, p, mid) {
  return '<div class="scr play"><div class="top">' + face(p.ch) + '<b class="n">' + esc(p.name) + '</b><span class="d">' + TYPES[type].n + '</span></div><div class="time"><i></i></div><div class="mid">' + mid + '</div></div>';
}
var decks = load('spil') || {};
function draw(key, list) {     // pitanja se ne ponavljaju dok se ne potroše sva, ni između partija
  var d = decks[key];
  if (!d || !d.length) d = shuffle(list.map(function (_, i) { return i; }));
  var i = d.pop(); if (i >= list.length) i = rnd(0, list.length - 1);
  decks[key] = d; store('spil', decks); return list[i];
}
function numOpts(ok, spread) {
  var s = [ok], t = 0;
  while (s.length < 4) { var x = ok + pick([-1, 1]) * rnd(1, spread + Math.floor(t++ / 10)); if (x >= 0 && s.indexOf(x) < 0) s.push(x); }
  return s;
}
function choose(type, p, o) {       // opts[0] je uvek tačan odgovor
  return new Promise(function (res) {
    var ok = String(o.opts[0]), opts = shuffle(o.opts.map(String));
    if (o.say) GLAS.next(o.say.concat(o.read ? opts.filter(function (x) { return /[^\d\s.,]/.test(x); }) : []));
    show(frame(type, p, o.html + '<div class="opts">' + opts.map(function (x) { return '<button class="b" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
      (p.help ? '<div class="row"><button class="b small" id="help">Pomoć porodice: izbaci dva pogrešna</button></div>' : '')), TYPES[type].c);
    var bs = $$('.opts .b', ov), done = false;
    var t = Timer(o.time, function () { end(null); });
    async function end(b) {
      if (done) return; done = true; t.stop(); hush();
      var good = !!b && b.getAttribute('data-v') === ok;
      bs.forEach(function (x) { if (x.getAttribute('data-v') === ok) x.classList.add('good'); else if (x === b) x.classList.add('bad'); else x.disabled = true; });
      if (good) sfx.ok(); else sfx.no();
      await sleep(1300); res({ ok: good, late: !b, info: (good ? '' : 'Tačan odgovor: ' + ok + '. ') + (o.info || ''), say: [good ? '' : 'Tačan odgovor: ' + ok + '.', o.info] });
    }
    bs.forEach(function (b) { b.onclick = function () { end(b); }; });
    var h = $('#help', ov);
    if (h) h.onclick = function () {
      p.help = false; h.style.visibility = 'hidden'; sfx.zip();
      shuffle(bs.filter(function (b) { return b.getAttribute('data-v') !== ok; })).slice(0, 2).forEach(function (b) { b.disabled = true; });
      focus(focusables()[0]);
    };
  });
}

/* ---------- mini-igre: svaka vraća {ok, info} ---------- */
var OKO = { '🐝': ['pčele', 'pčela'], '🐟': ['ribe', 'riba'], '🐸': ['žabe', 'žaba'], '🌟': ['zvezde', 'zvezda'], '🍎': ['jabuke', 'jabuka'], '🐙': ['oktopode', 'oktopoda'], '🚗': ['automobile', 'automobila'] };
var GAMES = {
  math: function (p) {
    var a, b, q, r, L = p.lvl, k = rnd(1, 3), sp = 3;
    if (L === 1) {
      if (k === 1) { a = rnd(3, 12); b = rnd(2, 8); q = a + ' + ' + b; r = a + b; }
      else if (k === 2) { a = rnd(8, 20); b = rnd(2, 8); q = a + ' − ' + b; r = a - b; }
      else { a = rnd(1, 6) * 10; b = rnd(1, 4) * 10; q = a + ' + ' + b; r = a + b; return choose('math', p, { html: '<div class="huge d">' + q + ' = ?</div>', say: ['Izračunaj i izaberi tačan odgovor.'], opts: [r, r + 10, r - 10, r + 20], time: 30 }); }
    } else if (L === 2) {
      if (k === 1) { a = rnd(3, 9); b = rnd(3, 9); q = a + ' × ' + b; r = a * b; sp = 7; }
      else if (k === 2) { b = rnd(3, 9); r = rnd(3, 9); q = b * r + ' : ' + b; }
      else { a = rnd(35, 95); b = rnd(12, 34); q = a + ' − ' + b; r = a - b; sp = 10; }
    } else {
      if (k === 1) { a = rnd(12, 19); b = rnd(6, 9); q = a + ' × ' + b; r = a * b; sp = 14; }
      else if (k === 2) { a = pick([15, 20, 25, 30, 40, 75]); b = rnd(3, 12) * 20; q = a + '% od ' + b; r = a * b / 100; sp = 12; }
      else { a = rnd(6, 12); b = rnd(7, 12); var c = rnd(13, 49); q = a + ' × ' + b + ' − ' + c; r = a * b - c; sp = 11; }
    }
    return choose('math', p, { html: '<div class="huge d">' + q + ' = ?</div>', say: ['Izračunaj i izaberi tačan odgovor.'], opts: numOpts(r, sp), time: L === 1 ? 30 : L === 2 ? 25 : 20 });
  },
  odd: function (p) {
    var x = draw('uljez' + p.lvl, SADRZAJ.uljez[p.lvl]).split('|');
    return choose('odd', p, { html: '<div class="q d">Ko je uljez?</div>', say: ['Ko je uljez?'], read: p.lvl < 3, opts: x.slice(0, 4), info: x[4], time: p.lvl === 3 ? 25 : 30 });
  },
  quiz: function (p) {
    var x = draw('kviz' + p.lvl, SADRZAJ.kviz[p.lvl]).split('|');
    return choose('quiz', p, { html: '<div class="q d">' + esc(x[0]) + '</div>', say: [x[0]], read: p.lvl < 3, opts: x.slice(1, 5), info: x[5], time: p.lvl === 1 ? 40 : p.lvl === 2 ? 30 : 20 });
  },
  train: function (p) {
    var L = p.lvl, s = [], ok, i, a = rnd(1, 9), k = rnd(1, 3), why, d;
    if (L === 1) { d = pick([2, 5, 10]); for (i = 0; i < 5; i++) s.push(a + i * d); why = 'Svaki broj je veći za ' + d + '.'; }
    else if (L === 2) {
      if (k === 1) { d = rnd(6, 9); for (i = 0; i < 5; i++) s.push(a + i * d); why = 'Svaki put se dodaje ' + d + '.'; }
      else if (k === 2) { d = rnd(3, 7); a = rnd(50, 80); for (i = 0; i < 5; i++) s.push(a - i * d); why = 'Svaki put se oduzima ' + d + '.'; }
      else { a = rnd(1, 4); for (i = 0; i < 5; i++) s.push(a * Math.pow(2, i)); why = 'Svaki broj je dvostruko veći.'; }
    } else {
      if (k === 1) { a = rnd(2, 6); for (i = 0; i < 5; i++) s.push((a + i) * (a + i)); why = 'Kvadrati uzastopnih brojeva.'; }
      else if (k === 2) { s = [rnd(1, 4), rnd(3, 6)]; while (s.length < 6) s.push(s[s.length - 1] + s[s.length - 2]); why = 'Svaki broj je zbir prethodna dva.'; }
      else { s = [rnd(1, 4)]; while (s.length < 5) s.push(s[s.length - 1] * 2 + 1); why = 'Udvostruči, pa dodaj 1.'; }
    }
    var h = L === 1 ? s.length - 1 : rnd(2, s.length - 1); ok = s[h];
    return choose('train', p, { html: '<div class="train d"><span class="e">🚂</span>' + s.map(function (x, j) { return '<b class="' + (j === h ? 'h' : '') + '">' + (j === h ? '?' : x) + '</b>'; }).join('') + '</div>', say: ['Koji broj nedostaje?'], opts: numOpts(ok, L === 1 ? 4 : 8), info: why, time: 35 });
  },
  eye: async function (p) {
    var L = p.lvl, set = shuffle(['🐝', '🐟', '🐸', '🌟', '🍎', '🐙', '🚗']), n = L === 1 ? rnd(3, 6) : L === 2 ? rnd(6, 9) : rnd(9, 13), m = [0, 5, 9, 14][L], spots = [], items = [], i;
    for (i = 0; i < 40; i++) spots.push([8 + i % 8 * 12, 11 + Math.floor(i / 8) * 19.5]);
    spots = shuffle(spots);
    for (i = 0; i < n + m; i++) items.push(i < n ? set[0] : pick(set.slice(1, 4)));
    GLAS.next(['Prebroj ' + OKO[set[0]][0] + '.']);
    show(frame('eye', p, '<div class="q d" style="margin-bottom:.8rem">Prebroj: ' + set[0] + '</div><div class="field">' + items.map(function (e, j) { return '<span style="left:' + (spots[j][0] + rnd(-2, 2)) + '%;top:' + (spots[j][1] + rnd(-3, 3)) + '%">' + e + '</span>'; }).join('') + '</div>'), TYPES.eye.c);
    await new Promise(function (r) { Timer(L === 1 ? 7 : 6, r); });
    return choose('eye', p, { html: '<div class="q d" >Koliko je bilo ' + set[0] + ' ?</div>', say: ['Koliko je bilo ' + OKO[set[0]][1] + '?'], opts: numOpts(n, 2), time: 15 });
  },
  echo: function (p) {
    return new Promise(function (res) {
      var N = [0, 4, 5, 7][p.lvl], seq = [], at = 0, open = false, F = [523, 659, 392, 784], map = { U: 0, R: 1, D: 2, L: 3 };
      for (var i = 0; i < N; i++) seq.push(rnd(0, 3));
      show(frame('echo', p, '<div class="q d" id="msg">Pažljivo gledaj…</div><div class="pads">' + ['⬆', '➡', '⬇', '⬅'].map(function (a, i) { return '<button class="pad pad' + i + '">' + a + '</button>'; }).join('') + '</div>'), TYPES.echo.c);
      var pads = $$('.pad', ov), t;
      function lit(i, ms) { tone(F[i], ms / 1000, 'triangle', 0, .2); pads[i].classList.add('lit'); setTimeout(function () { pads[i].classList.remove('lit'); }, ms * .75); }
      function fin(ok, info) { open = false; t.stop(); setTimeout(function () { if (ok) sfx.ok(); else sfx.no(); }, 250); setTimeout(function () { res({ ok: ok, info: info }); }, 1000); }
      function press(i) {
        if (!open) return; lit(i, 280);
        if (seq[at] !== i) return fin(false, 'Tačnih tonova: ' + at + ' od ' + N + '.');
        if (++at === N) fin(true, 'Svih ' + N + ' tonova!');
      }
      pads.forEach(function (b, i) { b.onclick = function () { press(i); }; });
      keys = function (k) { if (k in map) press(map[k]); return true; };
      (async function () {
        await sleep(900);
        for (var j = 0; j < N; j++) { lit(seq[j], p.lvl === 3 ? 420 : 560); await sleep(p.lvl === 3 ? 500 : 680); }
        $('#msg').textContent = 'Sad ti!'; open = true;
        t = Timer(20, function () { fin(false, 'Vreme je isteklo.'); });
      })();
    });
  },
  act: async function (p) {
    var w = draw('panto' + p.lvl, SADRZAJ.pantomima[p.lvl]);
    GLAS.next(['Svi osim igrača zatvaraju oči!', 'Glumi ' + p.name + '.']);
    show('<div class="scr"><div class="big-ic">🙈</div><h2>Svi osim igrača zatvaraju oči!</h2><p class="lead">Glumi: ' + esc(p.name) + '. Niko drugi ne sme da vidi pojam.</p><button class="b main" data-af>Pokaži pojam</button></div>', TYPES.act.c);
    await clicked([$('.b', ov)]);
    show('<div class="scr tih"><p class="lead">Glumi ovo, bez reči i zvukova:</p><div class="huge d">' + esc(w) + '</div><button class="b main" data-af>Zapamćeno, sakrij</button></div>', TYPES.act.c);
    await clicked([$('.b', ov)]);
    show(frame('act', p, '<div class="big-ic">🎭</div><h2>Otvorite oči i pogađajte!</h2><div class="row" style="margin-top:1.5rem"><button class="b main" data-af>Pogodili smo!</button><button class="b">Odustajemo</button></div>'), TYPES.act.c);
    var t, r = await Promise.race([clicked($$('.b', ov)), new Promise(function (x) { t = Timer(60, function () { x(9); }); })]);
    t.stop(); if (r === 0) sfx.ok(); else sfx.no();
    return { ok: r === 0, info: 'Pojam: ' + w + '.' };
  },
  word: function (p) {
    if (p.lvl === 1) {
      var x = draw('rec1', SADRZAJ.reci1).split('|'), i = rnd(0, x[0].length - 1), c = x[0][i], o = [c];
      while (o.length < 4) { var l = pick('АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ'.split('')); if (o.indexOf(l) < 0) o.push(l); }
      return choose('word', p, { html: '<div class="big-ic">' + x[1] + '</div><div class="slots d">' + x[0].split('').map(function (ch, j) { return '<span class="' + (j === i ? '' : 'f') + '">' + (j === i ? '?' : ch) + '</span>'; }).join('') + '</div>', say: ['Koje slovo nedostaje?'], opts: o, info: 'Reč je ' + x[0] + '.', time: 35 });
    }
    return new Promise(function (res) {
      var x = draw('rec' + p.lvl, SADRZAJ.reci[p.lvl]).split('|'), w = x[0], at = 0, mix = shuffle(w.split('')), t;
      while (mix.join('') === w) mix = shuffle(w.split(''));
      show(frame('word', p, '<div class="q d">' + esc(x[1]) + '</div><div class="slots d">' + w.replace(/./g, '<span></span>') + '</div><div class="row tiles">' + mix.map(function (c) { return '<button class="b">' + c + '</button>'; }).join('') + '</div><p>Pogrešno slovo oduzima 4 sekunde.</p>'), TYPES.word.c);
      var sl = $$('.slots span', ov), bs = $$('.tiles .b', ov), over = false;
      function fin(ok) { if (over) return; over = true; t.stop(); if (ok) sfx.ok(); else sfx.no(); setTimeout(function () { res({ ok: ok, info: 'Reč je ' + w + '.' }); }, 1100); }
      bs.forEach(function (b, bi) {
        b.onclick = function () {
          if (over) return;
          if (b.textContent !== w[at]) { t.cut(4); sfx.no(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; }
          sl[at].textContent = w[at]; sl[at].className = 'f pop'; at++; tone(400 + at * 60, .12); b.disabled = true;
          if (at === w.length) return fin(true);
          var rest = bs.filter(function (z) { return !z.disabled; });
          rest.sort(function (m, n) { return Math.abs(bs.indexOf(m) - bi) - Math.abs(bs.indexOf(n) - bi); }); focus(rest[0]);
        };
      });
      t = Timer(p.lvl === 2 ? 50 : 40, function () { fin(false); });
    });
  },
  katch: function (p) {
    return new Promise(function (res) {
      var L = p.lvl, r = pick([null,
        [['brojeve veće od 10', function (n) { return n > 10; }, 20], ['brojeve manje od 10', function (n) { return n < 10; }, 20], ['parne brojeve', function (n) { return n % 2 === 0; }, 12]],
        [['brojeve deljive sa 3', function (n) { return n % 3 === 0; }, 36], ['brojeve deljive sa 5', function (n) { return n % 5 === 0; }, 60], ['brojeve iz tablice broja 4', function (n) { return n % 4 === 0; }, 40]],
        [['proste brojeve', function (n) { for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; }, 50], ['brojeve deljive sa 7', function (n) { return n % 7 === 0; }, 98], ['brojeve deljive sa 9', function (n) { return n % 9 === 0; }, 108]]][L]);
      var need = [0, 6, 7, 8][L], got = 0, life = 3, lane = 2, items = [], next = .2, seen = 0, over = false, last = performance.now(), flash = 0, fcol = '';
      var good = [], bad = [];
      for (var i = 1; i <= r[2]; i++) { if (r[1](i)) good.push(i); else if (i !== 10 || L > 1) bad.push(i); }
      show(frame('katch', p, '<div class="rule d">Hvataj ' + r[0] + '</div><div id="sc" class="rule"></div><canvas class="g"></canvas>'), TYPES.katch.c);
      var cv = $('canvas.g', ov), c = cv.getContext('2d'), rem = parseFloat(document.documentElement.style.fontSize);
      var W = cv.width = Math.min($('.mid', ov).clientWidth, rem * 52), H = cv.height = Math.min(rem * 28, innerHeight - rem * 14), lw = W / 5, R = Math.min(lw * .36, H * .1);
      function score() { $('#sc').textContent = 'Ulov: ' + got + ' / ' + need + '     ' + '❤️'.repeat(life); }
      score();
      function pos(e) { var b = cv.getBoundingClientRect(); lane = Math.max(0, Math.min(4, Math.floor((e.clientX - b.left) / b.width * 5))); }
      cv.onpointermove = pos; cv.onpointerdown = pos;
      keys = function (k) { if (k === 'L') lane = Math.max(0, lane - 1); if (k === 'R') lane = Math.min(4, lane + 1); return true; };
      var t = Timer(60, function () { fin(false, 'Vreme je isteklo.'); });
      function fin(ok, info) { if (over) return; over = true; t.stop(); if (ok) sfx.ok(); else sfx.no(); setTimeout(function () { res({ ok: ok, info: info }); }, 900); }
      var bx = 2;
      function loop(now) {
        if (over) return;
        var dt = GLAS.busy() ? 0 : Math.min(.05, (now - last) / 1000); last = now; next -= dt; flash -= dt;
        if (next <= 0) {
          next = [0, 1.35, 1.15, 1][L]; seen = Math.random() < .55 ? 1 : 0;
          var ln, pl = items.length ? items[items.length - 1].l : -1; do { ln = rnd(0, 4); } while (ln === pl);
          items.push({ n: pick(seen ? good : bad), l: ln, y: -R });
        }
        c.fillStyle = '#1a1250'; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(lane * lw, 0, lw, H);
        if (flash > 0) { c.fillStyle = fcol; c.fillRect(0, H - 8, W, 8); }
        bx += (lane - bx) * Math.min(1, dt * 18);
        var by = H - R * 1.5, sp = H / [0, 3.6, 3, 2.5][L];
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(R * .95) + 'px Rubik,Nunito,sans-serif';
        items = items.filter(function (o) {
          o.y += sp * dt;
          if (o.y > by - R * .4 && o.y < by + R * .8 && o.l === lane) {
            if (r[1](o.n)) { got++; tone(500 + got * 60, .15); fcol = '#5fd068'; } else { life--; sfx.no(); fcol = '#ff6b4a'; o.bad = 1; }
            flash = .3; score();
            if (got >= need) fin(true, 'Ulovljeno svih ' + need + '!'); else if (life <= 0) fin(false, 'Broj ' + o.n + ' nije trebalo hvatati.');
            return false;
          }
          var x = (o.l + .5) * lw;
          c.fillStyle = '#ffc928'; c.beginPath(); c.arc(x, o.y, R, 0, 7); c.fill(); c.fillStyle = '#1b1740'; c.fillText(o.n, x, o.y + R * .06);
          return o.y < H + R;
        });
        var cx = (bx + .5) * lw; c.fillStyle = CH[p.ch].c; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx - lw * .42, by); c.lineTo(cx + lw * .42, by); c.lineTo(cx + lw * .3, by + R * 1.2); c.lineTo(cx - lw * .3, by + R * 1.2); c.closePath(); c.fill(); c.stroke();
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    });
  },
  maze: function (p) {
    return new Promise(function (res) {
      var L = p.lvl, tall = innerWidth < innerHeight, C = [0, 8, 11, 15][L], Rw = [0, 6, 8, 10][L];
      if (tall) { var q = Math.min(C, 10); C = Rw; Rw = q + (L > 1 ? 1 : 0); }
      var w = [], i, DX = { L: -1, R: 1, U: 0, D: 0 }, DY = { L: 0, R: 0, U: -1, D: 1 }, OP = { L: 'R', R: 'L', U: 'D', D: 'U' };
      for (i = 0; i < C * Rw; i++) w.push({});
      var st = [0], seen = { 0: 1 };
      while (st.length) {
        var cur = st[st.length - 1], x = cur % C, y = Math.floor(cur / C);
        var ds = ['L', 'R', 'U', 'D'].filter(function (d) { var a = x + DX[d], b = y + DY[d]; return a >= 0 && b >= 0 && a < C && b < Rw && !seen[b * C + a]; });
        if (!ds.length) { st.pop(); continue; }
        var d = pick(ds), n = (y + DY[d]) * C + x + DX[d]; w[cur][d] = 1; w[n][OP[d]] = 1; seen[n] = 1; st.push(n);
      }
      var me = 0, door = C * Rw - 1, key = pick([C - 1, C * (Rw - 1)]), has = false, over = false, busy = false, wait = null, trail = { 0: 1 };
      show(frame('maze', p, '<div class="mz"><canvas class="g"></canvas><div class="dpad"><i></i><button class="b" data-d="U">▲</button><i></i><button class="b" data-d="L">◀</button><i></i><button class="b" data-d="R">▶</button><i></i><button class="b" data-d="D">▼</button><i></i></div></div>'), TYPES.maze.c);
      var rem = parseFloat(document.documentElement.style.fontSize), S = Math.floor(tall ? Math.min((innerWidth - rem * 3) / C, (innerHeight - rem * 24) / Rw) : Math.min((innerWidth - rem * 21) / C, (innerHeight - rem * 9) / Rw)), cv = $('canvas.g', ov), c = cv.getContext('2d');
      cv.width = C * S + 8; cv.height = Rw * S + 8;
      function paint() {
        c.setTransform(1, 0, 0, 1, 4, 4); c.fillStyle = '#e9f6d8'; c.fillRect(-4, -4, cv.width, cv.height);
        c.fillStyle = '#c4e3a4'; Object.keys(trail).forEach(function (k) { c.fillRect((k % C) * S, Math.floor(k / C) * S, S, S); });
        c.strokeStyle = '#1d4a2a'; c.lineWidth = Math.max(4, S * .1); c.lineCap = 'round'; c.beginPath();
        for (var k = 0; k < C * Rw; k++) { var x = k % C * S, y = Math.floor(k / C) * S; if (!w[k].R) { c.moveTo(x + S, y); c.lineTo(x + S, y + S); } if (!w[k].D) { c.moveTo(x, y + S); c.lineTo(x + S, y + S); } if (!w[k].L && k % C === 0) { c.moveTo(x, y); c.lineTo(x, y + S); } if (k < C) { c.moveTo(x, y); c.lineTo(x + S, y); } }
        c.stroke(); c.font = S * .62 + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        var put = function (k, e) { c.fillText(e, (k % C + .5) * S, (Math.floor(k / C) + .55) * S); };
        c.fillStyle = '#000'; put(door, '🚪'); if (!has) put(key, '🔑');
        c.fillStyle = CH[p.ch].c; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc((me % C + .5) * S, (Math.floor(me / C) + .5) * S, S * .32, 0, 7); c.fill(); c.stroke();
      }
      async function go(d) {      // klizi do sledeće raskrsnice, da ne treba sto pritisaka
        if (over) return; if (busy) { wait = d; return; } busy = true;
        while (w[me][d] && !over) {
          me += DX[d] + DY[d] * C; trail[me] = 1;
          if (me === key && !has) { has = true; sfx.zip(); }
          paint(); await sleep(45);
          if (me === door && has) { fin(true); break; }
          if (Object.keys(w[me]).length !== 2 || !w[me][d]) break;
        }
        busy = false; if (wait) { d = wait; wait = null; go(d); }
      }
      function fin(ok) { if (over) return; over = true; t.stop(); if (ok) sfx.ok(); else sfx.no(); setTimeout(function () { res({ ok: ok, info: ok ? 'Vrata su otvorena!' : has ? 'Ključ je bio tu, falila su samo vrata.' : 'Ključ je ostao u lavirintu.' }); }, 700); }
      $$('.dpad .b', ov).forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-d')); }; });
      keys = function (k) { if (DX[k] !== undefined) go(k); return k !== 'OK'; };
      var sx, sy; cv.onpointerdown = function (e) { sx = e.clientX; sy = e.clientY; };
      cv.onpointermove = function (e) { if (sx === undefined || (e.pointerType === 'mouse' && !e.buttons)) return; var a = e.clientX - sx, b = e.clientY - sy; if (Math.max(Math.abs(a), Math.abs(b)) < 22) return; go(Math.abs(a) > Math.abs(b) ? (a > 0 ? 'R' : 'L') : (b > 0 ? 'D' : 'U')); sx = e.clientX; sy = e.clientY; };
      paint(); var t = Timer([0, 60, 60, 50][L], function () { fin(false); });
    });
  },
  fam: async function (p) {
    var x = draw('porodica', SADRZAJ.porodica).split('|');
    show('<div class="scr"><div class="big-ic">👪</div><p class="q d">' + esc(x[0]) + '</p><p class="lead">Vreme: ' + x[1] + ' sekundi</p><button class="b main" data-af>Spremni smo</button></div>', TYPES.fam.c);
    await clicked([$('.b', ov)]);
    GLAS.next([]); show(frame('fam', p, '<p class="q d">' + esc(x[0]) + '</p>'), TYPES.fam.c);
    await new Promise(function (r) { Timer(+x[1], r); }); tone(880, .4);
    show('<div class="scr"><h2>Vreme! Jeste li uspeli?</h2><p class="lead">Budite pošteni.</p><div class="row"><button class="b main" data-af>Uspeli smo!</button><button class="b">Ovog puta ne</button></div></div>', TYPES.fam.c);
    var r = await clicked($$('.b', ov)); if (!r) sfx.ok(); else sfx.no();
    return { ok: !r, info: '' };
  }
};

/* ---------- potez ---------- */
async function challenge(type, p) {
  var T = TYPES[type], fam = type === 'fam';
  show('<div class="scr"><div class="big-ic pop">' + T.i + '</div><h1>' + T.n + '</h1><p class="lead">' + T.d + '</p><p class="lead">' + (fam ? 'Ustanite, igraju svi!' : 'Igra: <b>' + esc(p.name) + '</b>') + '</p><button class="b main" data-af>Kreni</button></div>', T.c);
  await clicked([$('.b', ov)]); hush();
  var r = await GAMES[type](p), gain;
  p.tot[type] = (p.tot[type] || 0) + 1; if (r.ok) p.good[type] = (p.good[type] || 0) + 1;
  if (r.ok) burst('conf', 70);
  gain = fam ? (r.ok ? 'Svi dobijaju ⭐ 1, a vulkan se hladi.' : 'Vulkan se ne hladi, ali niko ništa ne gubi.') : (r.ok ? '⭐ 2 zvezdice!' : 'Vulkan se zagreva.');
  var hl = r.ok ? pick(['Bravo!', 'Tačno tako!', 'Sjajno!', 'Majstorski!']) : r.late ? 'Vreme je isteklo!' : pick(['Za dlaku!', 'Ovog puta ne!', 'Skoro!']);
  GLAS.next([hl].concat(r.say || [r.info], [gain === '⭐ 2 zvezdice!' ? 'Dobijaš 2 zvezdice!' : gain]));
  show('<div class="scr"><h1 class="pop">' + hl + '</h1><p class="lead d" style="font-size:2rem">' + gain + '</p>' + (r.info ? '<p class="lead">' + esc(r.info) + '</p>' : '') + '<button class="b main" data-af>Dalje</button></div>', r.ok ? '#1f7a52' : '#7a4247');
  await clicked([$('.b', ov)]); hide();
  if (fam) { if (r.ok) { G.p.forEach(function (q) { q.stars++; }); await heat(-2); } }
  else if (r.ok) award(p, 2); else await heat(1);
}
var CHANCE = [
  ['Vetar u leđa!', 'Ideš 3 polja napred.', function (p) { return walk(p, Math.min(3, FINISH - 1 - p.pos)); }],
  ['Preskok!', 'Ideš 2 polja napred.', function (p) { return walk(p, Math.min(2, FINISH - 1 - p.pos)); }],
  ['Izgubljena mapa', 'Vraćaš se 2 polja nazad.', function (p) { return walk(p, -2); }],
  ['Skriveno blago!', 'Dobijaš ⭐ 3 zvezdice.', async function (p) { award(p, 3); }],
  ['Tropska kiša', 'Vulkan se hladi za dva stepena.', function () { return heat(-2); }],
  ['Zemlja podrhtava…', 'Vulkan se zagreva.', function () { return heat(1); }],
  ['Porodična užina', 'Svi dobijaju po ⭐ 1.', async function () { G.p.forEach(function (q) { q.stars++; }); hud(); }],
  ['Poklon za drugara', 'Ti dobijaš ⭐ 1, a poslednji na tabli ⭐ 2.', async function (p) { var l = G.p.slice().sort(function (a, b) { return a.pos - b.pos; })[0]; p.stars++; l.stars += 2; hud(); }],
  ['Pomoć stiže', 'Ponovo imaš pomoć porodice i dobijaš ⭐ 1.', async function (p) { p.help = true; award(p, 1); }]
];
async function chance(p) {
  var c = draw('iznenadjenje', CHANCE); sfx.zip();
  GLAS.next([TEKST.karta(c)]);
  show('<div class="scr"><div class="big-ic pop">🎁</div><h1>' + c[0] + '</h1><p class="lead d" style="font-size:2rem">' + c[1] + '</p><button class="b main" data-af>Važi</button></div>', TYPES.chance.c);
  await clicked([$('.b', ov)]); hide(); await c[2](p);
}
async function turn() {
  var p = G.p[G.turn]; save(); hide(); hud(); placeTokens(); camera();
  $('#bar').innerHTML = '<span class="who d">Na potezu: ' + esc(p.name) + '</span><button class="b main" data-af>Baci kockicu</button><button class="b small">Meni</button>'; GLAS.say([p.name + ' je na potezu.']);
  var bs = $$('#bar .b'); lockUntil = Date.now() + 350; focus(bs[0]);
  while (await clicked(bs) === 1) { await menu(); focus(bs[0]); }
  $('#bar').innerHTML = '<span class="who d" style="margin:0">' + esc(p.name) + ' baca…</span>';
  var n = await rollDice(); await walk(p, n); await sleep(250);
  if (p.pos === FINISH) {
    p.done = true; award(p, FINISH_STARS); G.last = true; sfx.win(); burst('conf', 120);
    GLAS.next([p.name + ' je na cilju!', 'Ostali završavaju ovaj krug, a pobeđuje ko ima najviše zvezdica.']);
    show('<div class="scr">' + '<div class="big-ic pop">🏆</div><h1>' + esc(p.name) + ' na cilju!</h1><p class="lead">Dobija ⭐ ' + FINISH_STARS + ' zvezdica. Ostali završavaju ovaj krug, a pobeđuje ko ima najviše zvezdica.</p><button class="b main" data-af>Dalje</button></div>', '#33256e');
    await clicked([$('.b', ov)]); hide();
  } else {
    if (FIELDS[p.pos] === 'portal') { toast('Prečica!'); sfx.zip(); await sleep(600); p.pos = PORTALS[p.pos]; placeTokens(); camera(); await sleep(700); }
    var t = FIELDS[p.pos];
    if (t === 'chance') await chance(p); else await challenge(t, p);
  }
  G.turn++;
  if (G.turn >= G.p.length) { G.turn = 0; if (G.last) return finish(); }
  await sleep(300); turn();
}
async function menu() {
  show('<div class="scr"><h2>Meni</h2><p class="lead">Partija je sačuvana na ovom uređaju.</p><div class="row"><button class="b main" data-af>Nazad u igru</button><button class="b">Zvuk: ' + (sound ? 'uključen' : 'isključen') + '</button><button class="b">Kako se igra</button><button class="b">Početni ekran</button></div></div>', '#1b1740');
  var i = await clicked($$('.b', ov));
  if (i === 1) { sound = !sound; store('zvuk', sound); return menu(); }
  if (i === 2) { await rules(); return menu(); }
  if (i === 3) { location.reload(); return new Promise(function () {}); }
  hide();
}
async function rules() {
  show('<div class="scr"><h2>Kako se igra</h2><p class="lead" style="text-align:left;max-width:44rem">Baci kockicu, pomeri se i odigraj izazov sa polja. Svako dobija pitanja za svoj uzrast.<br><br>⭐ Uspeh donosi 2 zvezdice. Cilj donosi još 5.<br>🌋 Promašaj zagreva vulkan. Kad se napuni, eruptira i svi se vraćaju 2 polja. Porodični zadaci ga hlade.<br>🌀 Prečica te prebacuje napred.<br><br>Svako jednom po partiji može da traži pomoć porodice. Kad neko stigne na cilj, završava se krug i pobeđuje ko ima najviše zvezdica.</p><button class="b main" data-af>Jasno</button></div>', '#1b1740');
  await clicked([$('.b', ov)]);
}
async function finish() {
  store('partija', null); var s = G.p.slice().sort(function (a, b) { return b.stars - a.stars; }), top = s[0].stars, win = s.filter(function (p) { return p.stars === top; });
  function best(p) { var k = Object.keys(p.good).filter(function (t) { return t !== 'fam'; }).sort(function (a, b) { return p.good[b] - p.good[a]; })[0]; return k ? 'Najjači izazov: ' + TYPES[k].n : 'Hrabro do kraja'; }
  sfx.win(); burst('conf', 160);
  GLAS.next([win.length > 1 ? 'Nerešeno!' : 'Pobedu odnosi ' + s[0].name + '!']);
  show('<div class="scr"><h1>' + (win.length > 1 ? 'Nerešeno!' : 'Pobeda: ' + esc(s[0].name) + '!') + '</h1><div class="pod">' + s.map(function (p) {
    return '<div>' + face(p.ch) + '<div class="st" style="min-height:' + (6.5 + 5 * (top ? p.stars / top : 0)) + 'rem"><b>' + esc(p.name) + '</b><span class="d">⭐ ' + p.stars + '</span>' + best(p) + '</div></div>';
  }).join('') + '</div><button class="b main" data-af>Početni ekran</button></div>', '#33256e');
  await clicked([$('.b', ov)]); home();
}

/* ---------- početni ekran ---------- */
var team = load('tim') || [{ name: 'Mama', ch: 0, lvl: 3 }, { name: 'Tata', ch: 4, lvl: 3 }, { name: 'Starije', ch: 1, lvl: 2 }, { name: 'Mlađe', ch: 2, lvl: 1 }];
var VOLCANO = '<svg viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice"><path d="M0 0h320v210H0z" fill="#1682ad"/><path d="M0 0h95q-25 60 5 105t-10 105H0z" fill="#1f7a52"/><path d="M232 0h88v210h-80q20-60-5-105t-3-105z" fill="#33256e"/><path d="M75 185q55-22 72-125h36q17 103 72 125-90 20-180 0z" fill="#7a4247"/><path d="M147 60h36l6 34-12-8-8 34-10-26-10 16-8-18z" fill="#ff5a2b"/><path d="M165 42q-20-16-6-32M178 40q14-10 4-26" stroke="#ffc928" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#ffe89a"><path d="M275 40l4 12 12 4-12 4-4 12-4-12-12-4 12-4zM300 120l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></g><circle cx="35" cy="60" r="20" fill="#46b35c"/><circle cx="55" cy="125" r="17" fill="#46b35c"/></svg>';
function home() {
  function cover(a, art, n, t, first) { return '<button class="b cover" data-a="' + a + '"' + (first ? ' data-af' : '') + '>' + art + '<span class="d">' + n + '</span><small>' + t + '</small></button>'; }
  function ph(f) { return '<div class="ph" style="background-image:url(foto-' + f + '.jpg)"></div>'; }
  show('<div class="scr home"><h1>Porodična igra</h1><div class="covers">' +
    cover('zver', ph('zverke'), 'Ne ljuti se, zverko!', 'Životinje, zamke i lude stvari', 1) + cover('grad', ph('kale'), 'Naš Beograd', 'Kupuj, gradi i pregovaraj') + cover('go', '<div class="ph">' + VOLCANO + '</div>', 'Ekspedicija', 'Trka pre nego što vulkan proradi') + cover('svet', '<div class="lights">' + ph('hram') + '</div>', 'Svetla Beograda', 'Svi zajedno protiv mraka') +
    '</div><div class="row crew">' + team.map(function (p) { return '<span>' + face(p.ch) + esc(p.name) + '</span>'; }).join('') + '</div><div class="row"><button class="b" data-a="team">Igrači i uzrast</button><button class="b" data-a="info">Za roditelje</button><button class="b" data-a="glas">Čitanje: ' + (GLAS.on() ? 'da' : 'ne') + '</button></div></div>', '#0e3b33');
  $$('.b', ov).forEach(function (b) { b.onclick = function () {
    var a = b.getAttribute('data-a'); sfx.tap();
    if (a === 'glas') { GLAS.on(!GLAS.on()); return home(); }
    if (a === 'team') return teamScreen(); if (a === 'zver') return ZVER.start(team); if (a === 'svet') return SVET.start(team); if (a === 'info') return SVET.info(); if (a === 'grad') return GRAD.start(team); expedition();
  }; });
}
async function expedition() {
  var old = load('partija');
  if (old) {
    var k = await ask('<div class="scr"><h2>Ekspedicija</h2><p class="lead">Imate započetu partiju.</p>', ['Nastavi partiju', 'Nova partija', 'Nazad'], '#0e3b33');
    if (k === 0) return begin(old); if (k === 2) return home();
  }
  begin({ p: team.map(function (q) { return { name: q.name, ch: q.ch, lvl: q.lvl, pos: 0, stars: 0, help: true, done: false, good: {}, tot: {} }; }), turn: 0, lava: 0, last: false });
}
function teamScreen(af) {
  show('<div class="scr home"><h2>Ko igra?</h2><p class="lead" style="margin:.3rem auto .4rem">Pritisni lik da ga promeniš. Svaki lik ima svoju moć.</p><div class="cards">' + team.map(function (p, i) {
    return '<div class="card"><button class="b ch" data-a="ch" data-i="' + i + '" aria-label="Promeni lika">' + face(p.ch) + '</button><input class="in" maxlength="10" data-i="' + i + '" aria-label="Име" value="' + esc(cyr(p.name)) + '"><button class="b small" data-a="lvl" data-i="' + i + '">' + LEVELS[p.lvl] + '</button>' + (team.length > 1 ? '<button class="b small" data-a="del" data-i="' + i + '">Ukloni</button>' : '') + '</div>';
  }).join('') + '</div><div class="row"><button class="b main" data-a="ok" data-af>Gotovo</button>' + (team.length < 6 ? '<button class="b" data-a="add">Dodaj igrača</button>' : '') + '</div></div>', '#0e3b33');
  function sel(a, i) { return $('[data-a="' + a + '"][data-i="' + i + '"]', ov); }
  if (af) focus(sel(af[0], af[1]));
  $$('.in', ov).forEach(function (e) { e.oninput = function () { team[+e.getAttribute('data-i')].name = e.value.trim() || 'Igrač'; store('tim', team); }; });
  $$('.b', ov).forEach(function (b) {
    b.onclick = function () {
      var a = b.getAttribute('data-a'), i = +b.getAttribute('data-i'), taken = function (c) { return team.some(function (q) { return q.ch === c; }); }; sfx.tap();
      if (a === 'ch') { var c = team[i].ch, k = 0; do { c = (c + 1) % CH.length; } while (taken(c) && ++k < CH.length); team[i].ch = c; }
      if (a === 'lvl') team[i].lvl = team[i].lvl % 3 + 1;
      if (a === 'del') team.splice(i, 1);
      if (a === 'add') { var f = 0; while (taken(f)) f++; team.push({ name: 'Igrač ' + (team.length + 1), ch: f, lvl: 2 }); }
      store('tim', team);
      if (a === 'ok') return home();
      teamScreen(a === 'del' ? null : a === 'add' ? ['ch', team.length - 1] : [a, i]);
    };
  });
}
function begin(g) { if (window.GRAD) GRAD.on = false; $('#app').className = ''; buildBoard(); G = g; hud(); makeTokens(); turn(); setTimeout(function () { camera(true); }, 50); }

// karta kao jedna rečenica: naslov, šta se radi i nagrada
function karta(c) { var n = typeof c[2] === 'number' ? c[2] : 0; return c[0] + (/[.!?…]$/.test(c[0]) ? ' ' : '. ') + c[1] + (n ? ' Nagrada' + (c[3] ? ' za oboje' : '') + ' je ' + n + ' novčića.' : ''); }
window.TEKST = { OKO: OKO, TYPES: TYPES, CHANCE: CHANCE, karta: karta };
window.EKS = { $: $, $$: $$, rnd: rnd, pick: pick, sleep: sleep, shuffle: shuffle, esc: esc, load: load, store: store, TYPES: TYPES, GAMES: GAMES, CH: CH, face: face, sfx: sfx, tone: tone,
  show: show, hide: hide, clicked: clicked, ask: ask, toast: toast, burst: burst, draw: draw, rollDice: rollDice, dieHtml: dieHtml, fit: fit, focus: focus, home: home, Timer: Timer, keys: function (f) { keys = f; },
  sound: function (v) { if (v !== undefined) { sound = v; store('zvuk', v); } return sound; }, lock: function () { lockUntil = Date.now() + 350; } };
// Taster Nazad u TV aplikaciji: vraća false samo na početnom ekranu, pa aplikacija tada izlazi.
window.tvBack = function () {
  if ($('.covers', ov) && !ov.hidden) return false;
  var m = $$(ov.hidden ? '#bar .b' : '#ov button.b').filter(function (b) { return (ov.hidden ? /^Мени$/ : /^(Назад|Готово|Јасно|Одустани|Не сад)/).test(b.textContent); })[0];
  if (m) m.click(); else toast('Prvo završite ovaj deo.', 1500); return true;
};
buildBoard(); resize(); addEventListener('resize', resize); home();
// Alat za proveru: otvori stranicu sa #test=math (ili drugom igrom) i dodaj ,1 ,2 ,3 za nivo.
var tm = /#test=(\w+)(?:,(\d))?/.exec(location.hash);
if (tm) { begin({ p: team.map(function (q) { return { name: q.name, ch: q.ch, lvl: +(tm[2] || q.lvl), pos: 5, stars: 3, help: true, done: false, good: {}, tot: {} }; }), turn: 0, lava: 3, last: false }); challenge(tm[1], G.p[0]); }
})();
