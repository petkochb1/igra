/* Ne ljuti se, zverko!: Ne ljuti se čoveče sa životinjama, zamkama i crtanim oružjima.
   Ovde su pravila i tok partije, a 3D prikaz je u zverke3d.js. */
(function () {
'use strict';
var E = window.EKS, $ = E.$, $$ = E.$$, rnd = E.rnd, pick = E.pick, esc = E.esc, sfx = E.sfx, tone = E.tone;

/* ---------- pravila: ovde menjaš brojeve ---------- */
var BOOST = 2, MAXI = 3, CRATES = 5, PW = 3, RANGE = 10, HOME = 40;
function black(i) { return i % 10 === 3 || i % 10 === 7; }       // crna polja
function safe(i) { return i % 10 === 0; }                         // startna polja su sigurna
var ic = function (s) { return '<svg viewBox="0 0 48 48" class="wi" fill="#1b1740" stroke-linecap="round" stroke-linejoin="round">' + s + '</svg>'; };
var W = {
  torta:   { n: 'Torta', a: 'tortu', d: 'Gađaš zverku do 10 polja daleko. Vraća se 4 polja.', w: 3, i: ic('<path d="M6 26h36v14H6z" fill="#c77b4a"/><path d="M5 20h38v9q-4 5-8 0-4 5-8 0-4 5-7 0-4 5-8 0-4 4-7 0z" fill="#ffd9e6"/><circle cx="24" cy="14" r="6" fill="#e0243f"/><path d="M25 9q2-5 7-6" stroke="#2f9455" stroke-width="3" fill="none"/>') },
  balon:   { n: 'Vodeni balon', a: 'vodeni balon', d: 'Pljusne metu i sve do nje. Mokri idu 2 polja nazad.', w: 3, i: ic('<path d="M24 5c12 0 17 9 17 17S32 39 24 39 7 30 7 22 12 5 24 5z" fill="#36a9f2"/><path d="M20 44l4-6 4 6z" fill="#1f86cc"/><path d="M15 21q0-8 7-10" stroke="#fff" stroke-width="4" fill="none"/>') },
  kokoska: { n: 'Luda kokoška', a: 'ludu kokošku', d: 'Trči napred, skuplja zamke i prvu zverku odgura 5 polja nazad.', w: 2, i: ic('<path d="M8 30q0-12 14-10l4-10q8-6 13 2l-1 14q-3 14-16 14T8 30z" fill="#fff" stroke="#b9b2c4" stroke-width="2"/><path d="M26 9q1-6 5-3 3-4 5 1 4 0 2 5z" fill="#e0243f"/><path d="M39 15l7 3-7 3z" fill="#ffb400"/><circle cx="33" cy="15" r="2.500"/><path d="M19 40v5M27 40v5" stroke="#ffb400" stroke-width="3"/>') },
  mreza:   { n: 'Mreža', a: 'mrežu', d: 'Staviš je na polje. Ko naiđe, upetlja se i preskače potez.', w: 3, t: 'net', i: ic('<path d="M6 6h36v36H6zM15 6v36M24 6v36M33 6v36M6 15h36M6 24h36M6 33h36" fill="none" stroke="#c96f35" stroke-width="3"/><path d="M6 6h36v36H6z" fill="none" stroke="#7a3a18" stroke-width="4"/>') },
  banana:  { n: 'Kora od banane', a: 'koru od banane', d: 'Staviš je na polje. Ko nagazi, klizi 3 polja nazad.', w: 2, t: 'ban', i: ic('<path d="M22 8h6l1 9q13 3 15 22-9-2-13-12 1 10-6 16-8-6-6-16-4 10-14 12 1-18 16-22z" fill="#ffd23f" stroke="#a5781b" stroke-width="2"/>') },
  magnet:  { n: 'Magnet', a: 'magnet', d: 'Privuče te do prve zverke ispred tebe.', w: 2, i: ic('<path d="M7 42V22a17 17 0 0 1 34 0v20H30V23a6 6 0 0 0-12 0v19z" fill="#e0243f"/><path d="M7 34h11v8H7zM30 34h11v8H30z" fill="#e8ecf3"/>') },
  mehur:   { n: 'Mehur', a: 'mehur', d: 'Čuva jednu tvoju zverku od prvog udarca ili zamke.', w: 2, i: ic('<circle cx="24" cy="24" r="18" fill="#9fe6ff" stroke="#fff" stroke-width="3"/><path d="M14 22q1-9 10-11" stroke="#fff" stroke-width="4" fill="none"/>') },
  sesir:   { n: 'Čarobni šešir', a: 'čarobni šešir', d: 'Zameniš mesto sa zverkom ispred sebe.', w: 1, i: ic('<path d="M13 8h22v26H13z" fill="#7a5cff"/><path d="M13 27h22v7H13z" fill="#ffc928"/><path d="M4 34h40v6H4z" fill="#7a5cff"/><path d="M40 6l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z" fill="#ffc928"/>') }
};
var POWER = [
  ['Lisičja krađa', 'Uzimaš jednu stvar drugom igraču. Ako niko nema ništa, nađeš novu.'],
  ['Pandin štit', 'Tvoje dve prve zverke na stazi dobijaju mehur.'],
  ['Žablji skok', 'Jedna tvoja zverka skače 5 polja, preko svih zamki.'],
  ['Mudrost sove', 'Umesto bacanja sam biraš broj od 1 do 6.'],
  ['Lavlja rika', 'Protivnici do 7 polja od tvojih zverki beže 4 polja nazad, a tvoja prva zverka dobija mehur.'],
  ['Zečja brzina', 'Tvoj broj se udvostručuje, pa bacaš još jednom.']
];
var DARK = '#17324f';

var G, V = null, TEST = null, F = [], tapFn = null, lib = null;
function wait(ms) { return TEST ? Promise.resolve() : E.sleep(ms); }
function toast(t, ms, say) { if (TEST) return Promise.resolve(); E.toast(t, ms || 2000, say); return wait(ms || 2000); }
function col(k) { return E.CH[G.p[k].ch].c; }
function an(k) { return E.CH[G.p[k].ch].n; }
function friend(a, b) { return a === b || (G.teams && G.p[a].team === G.p[b].team); }
function idx(k, s) { return (G.p[k].seat * 10 + s) % 40; }
function on(q) { return q.s >= 0 && q.s < HOME; }
function each(f) { G.p.forEach(function (p, k) { p.pc.forEach(function (q, j) { f(k, j, q, p); }); }); }
function at(i) { var o = []; each(function (k, j, q) { if (on(q) && idx(k, q.s) === i) o.push([k, j]); }); return o; }
function done(k) { return G.p[k].pc.every(function (q) { return q.s >= HOME; }); }
function won() { for (var k = 0; k < G.p.length; k++) if (G.p.every(function (_, m) { return !friend(k, m) || done(m); })) return k; return -1; }
function trapAt(i) { return G.traps.filter(function (t) { return t.i === i; })[0]; }
function foes(k) { var o = []; each(function (m, j, q) { if (!friend(k, m) && on(q)) o.push([m, j]); }); return o; }
function pawns(k) { return G.p[k].pc.map(function (_, j) { return [k, j]; }).filter(function (x) { return on(G.p[k].pc[x[1]]); }); }
function dist(a, b) { return (b - a + 40) % 40; }      // koliko je b ispred a
function pcOf(x) { return G.p[x[0]].pc[x[1]]; }
function iOf(x) { return idx(x[0], pcOf(x).s); }
function fg(x) { return F[x[0]][x[1]]; }

/* ---------- prikaz figura ---------- */
function place(k, j) {
  var p = G.p[k], q = p.pc[j], v;
  if (q.s < 0) return V.yard(p.seat, j, G.n); if (q.s >= HOME) return V.lane(p.seat, q.s - HOME);
  var i = idx(k, q.s), a = at(i), n = a.length, m = a.map(function (x) { return x + ''; }).indexOf([k, j] + ''); v = V.cell(i);
  if (n > 1) { v.x += (m % 2 ? .26 : -.26); v.z += n > 2 ? (m < 2 ? -.2 : .2) : (m % 2 ? .1 : -.1); } return v;
}
function settle(i) { at(i).forEach(function (x) { fg(x).position.copy(place(x[0], x[1])); }); }
function marks(k, j) { var f = F[k][j], q = G.p[k].pc[j]; f.bub.visible = !!q.sh; f.net.visible = !!q.net; }
function hot(list) { each(function (k, j) { F[k][j].hot = false; F[k][j].tag.visible = false; }); (list || []).forEach(function (x) { fg(x).hot = true; fg(x).tag.visible = G.n > 1; }); if (!list) { V.ring(null); V.spot(null); } }
function hud() {
  if (TEST) return;
  $('#hud').innerHTML = '<div class="chips">' + G.p.map(function (p, k) {
    var h = p.pc.filter(function (q) { return q.s >= HOME; }).length, d = ''; for (var i = 0; i < PW; i++) d += '<u class="' + (i < p.pw ? 'f' : '') + '"></u>';
    return '<div class="chip zc' + (k === G.turn ? ' on' : '') + '" style="border-color:' + col(k) + '">' + E.face(p.ch) + '<div><b>' + esc(p.name) + (G.teams ? ' <i class="tm">' + 'AB'[p.team] + '</i>' : '') + '</b><span>🏠 ' + h + '/' + G.n + '<em>' + d + '</em></span></div><div class="its">' + p.it.map(function (t) { return W[t].i; }).join('') + '</div></div>';
  }).join('') + '</div>';
}
/* traka sa dugmadima; onda bira i dodirom na tablu */
function bar(title, sub, opts, main) {
  if (TEST) throw new Error('bar in test');
  $('#bar').innerHTML = '<span class="who d' + (sub ? ' fix' : '') + '">' + title + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + opts.map(function (o, i) { return '<button class="b ' + (i === (main || 0) && !o.back ? 'main ' : '') + (o.c || '') + '">' + o.h + '</button>'; }).join('');
  var bs = $$('#bar .b');
  bs.forEach(function (b, i) { var f = function () { if (opts[i].on) opts[i].on(); }; b.addEventListener('focus', f); b.addEventListener('mouseenter', f); });
  tapFn = function (f, c) { opts.forEach(function (o, i) { if (bs[i] && ((f && o.f === f) || (!f && o.cell !== undefined && o.cell === c))) bs[i].click(); }); };
  E.lock(); E.focus(bs[main || 0]);
  return E.clicked(bs).then(function (r) { tapFn = null; return r; });
}
function say(l) { if (!TEST) GLAS.say(l); }
function status(t) { if (!TEST) $('#bar').innerHTML = '<span class="who d" style="margin:0">' + t + '</span>'; }

/* ---------- stvari ---------- */
function randItem() { var l = []; Object.keys(W).forEach(function (t) { for (var i = 0; i < W[t].w; i++) l.push(t); }); return pick(l); }
async function lupa(k, j, t) {       // lupa: kamera priđe i pokaže šta je u kutiji
  var p = G.p[k]; if (TEST) return;
  V.focus(F[k][j].position, .36); sfx.zip(); F[k][j].face = 0; V.puff(F[k][j].position, ['#ffc928', '#ffffff'], 14, 2, 4);
  var e = document.createElement('div'); e.className = 'lupa'; e.innerHTML = '<div class="gl"><div class="pop">' + W[t].i + '</div></div><div class="cap"><b class="d">' + W[t].n + '!</b><span>' + W[t].d + '</span></div>'; $('#stage').appendChild(e);
  say([W[t].n + '! ' + W[t].d]); await wait(500); sfx.ok();
  if (p.bot) { status(esc(p.name) + ' ima novu stvar!'); await wait(1900); } else await bar(esc(p.name) + ' ima novu stvar!', p.it.length > MAXI ? 'Ranac je pun, najstarija stvar ispada.' : 'Koristiš je pre bacanja kockice.', [{ h: 'Super!' }]);
  e.remove(); V.focus();
}
async function gain(k, j) { var t = randItem(), p = G.p[k]; p.it.push(t); await lupa(k, j, t); if (p.it.length > MAXI) p.it.shift(); hud(); }

/* ---------- kretanje ---------- */
async function step(k, j, s) { var q = G.p[k].pc[j], old = on(q) ? idx(k, q.s) : -1; q.s = s; if (!TEST) sfx.hop(s % 6); if (F[k][j].cream) F[k][j].cream.visible = false; await V.hop(F[k][j], place(k, j)); if (old >= 0) settle(old); if (on(q)) settle(idx(k, q.s)); }
async function goHome(k, j) {
  var p = G.p[k], q = p.pc[j], used = p.pc.map(function (x) { return x.s; }), d = 3; while (used.indexOf(HOME + d) >= 0) d--;
  var old = idx(k, q.s); q.sh = q.net = 0; q.s = HOME + d;
  for (var i = 0; i <= d; i++) { if (!TEST) sfx.hop(i + 4); await V.hop(F[k][j], V.lane(p.seat, i), 230); }
  settle(old); F[k][j].face = 0; marks(k, j); hud(); if (!TEST) { sfx.ok(); E.burst('conf', 70); V.puff(F[k][j].position, ['#ffc928', '#ff6b5e', '#59d98e', '#62b6ff'], 30, 3, 5); } await toast(p.name + ' ima zverku u kući!', 1700, 'Bravo! Zverka je stigla kući.');
}
async function back(k, j, n) {      // guranje unazad: bez zamki i izbacivanja
  var q = G.p[k].pc[j], f = F[k][j]; for (var i = 0; i < n && q.s > 0; i++) { var o = idx(k, q.s); q.s--; if (!TEST) tone(420 - i * 45, .1); await V.hop(f, place(k, j), 150, .3); settle(o); } settle(idx(k, q.s)); f.face = 0;
}
function pop(k, j, by) { var q = G.p[k].pc[j]; if (!q.sh) return false; q.sh = 0; marks(k, j); if (!TEST) { tone(1200, .09, 'sine'); tone(1700, .12, 'sine', .07); V.puff(F[k][j].position, ['#9fe6ff', '#ffffff'], 18, 3, 3); } return true; }
async function kick(k, j, by) {        // izbacivanje u kućicu, uz utešnu nagradu
  if (pop(k, j)) { await toast('Mehur je spasao zverku!', 1500); return; }
  var p = G.p[k], q = p.pc[j]; q.s = -1; q.net = 0; q.sh = 0; marks(k, j); G.kicks = (G.kicks || 0) + 1; G.p[by].hits = (G.p[by].hits || 0) + 1;
  if (!TEST) { V.focus(F[k][j].position, .62); sfx.zip(); tone(180, .3, 'square', .1, .08); }
  await V.fly(F[k][j], V.yard(p.seat, j, G.n)); V.focus();
  if (p.it.length < MAXI) { var t = randItem(); p.it.push(t); hud(); await toast('Ne ljuti se, ' + p.name + '! Utešna nagrada: ' + W[t].n.toLowerCase() + '.', 2600, 'Ne ljuti se, zverko! Dobijaš utešnu nagradu.'); } else await toast('Ne ljuti se, ' + p.name + '!', 1600, 'Ne ljuti se, zverko!');
}
async function land(k, j, o) {     // šta čeka na polju; o.n = koliko puta je već ubrzano, o.quiet = samo izbacivanje
  o = o || {}; var q = G.p[k].pc[j], i = idx(k, q.s), v = at(i).filter(function (x) { return !friend(k, x[0]); });
  if (v.length && (!safe(i) || o.exit)) for (var a = 0; a < v.length; a++) await kick(v[a][0], v[a][1], k);
  settle(i); if (o.quiet) return;
  if (G.crates.indexOf(i) >= 0) { G.crates.splice(G.crates.indexOf(i), 1); V.noCrate(i); await gain(k, j); }
  if (black(i) && (o.n || 0) < 3) { if (!TEST) { sfx.zip(); V.puff(V.cell(i), ['#ffc928', '#ff5a2b'], 16, 2, 2); } await toast('Crno polje! Još ' + BOOST + ' napred!', 900, 'Crno polje! Još dva polja napred.'); await walk(k, j, BOOST, { n: (o.n || 0) + 1 }); }
}
async function walk(k, j, n, o) {
  var q = G.p[k].pc[j]; V.focus(F[k][j].position, .72);
  for (var a = 0; a < n; a++) {
    if (q.s + 1 >= HOME) { V.focus(); return goHome(k, j); }
    await step(k, j, q.s + 1); V.focus(F[k][j].position, .72);
    var i = idx(k, q.s), t = trapAt(i);
    if (t && !friend(t.o, k)) {
      G.traps.splice(G.traps.indexOf(t), 1);
      if (pop(k, j)) { V.noTrap(i); await toast('Mehur je sačuvao zverku od zamke!', 1500); continue; }
      V.noTrap(i); G.p[t.o].traps = (G.p[t.o].traps || 0) + 1;
      if (t.t === 'net') { q.net = 2; marks(k, j); if (!TEST) { sfx.no(); V.focus(F[k][j].position, .45); V.puff(V.cell(i), ['#fffdf2'], 12, 2); } await toast('Upecana! Zverka preskače sledeći potez.', 2300); V.focus(); return land(k, j, { quiet: 1 }); }
      if (!TEST) [800, 650, 500, 350].forEach(function (f, x) { tone(f, .12, 'sine', x * .09); }); toast('Ups, banana! Klizi 3 polja nazad.', 1700);
      var old = idx(k, q.s); q.s = Math.max(0, q.s - 3); await V.glide(F[k][j], place(k, j), 850); settle(old); await wait(900); V.focus(); return land(k, j, { quiet: 1 });
    }
  }
  F[k][j].face = 0; V.focus(); await land(k, j, o);
}
async function leave(k, j) { var q = G.p[k].pc[j]; q.s = 0; if (!TEST) sfx.zip(); await V.hop(F[k][j], place(k, j), 500, 1.6); F[k][j].face = 0; await land(k, j, { exit: 1 }); }

/* ---------- predviđanje: šta te čeka ako pomeriš tu zverku ---------- */
function look(k, j, n) {
  var q = G.p[k].pc[j], s = q.s;
  function enemy(i, exit) { var v = at(i).filter(function (x) { return !friend(k, x[0]); }); return v.length && (!safe(i) || exit) ? v[0][0] : -1; }
  if (s < 0) { var f = enemy(idx(k, 0), true); return { s: 0, v: f >= 0 ? 60 : 32, t: f >= 0 ? 'izlazi i izbacuje: ' + an(f) : 'izlazi iz kućice', c: f >= 0 ? '#ff6b4a' : '#ffc928' }; }
  for (var a = 1; a <= n; a++) { if (s + a >= HOME) return { s: HOME, v: 55, t: 'ide kući!', c: '#59d98e' }; var t = trapAt(idx(k, s + a)); if (t && !friend(t.o, k)) return { s: s + a, v: q.sh ? 5 : -25, t: t.t === 'net' ? 'pazi, mreža!' : 'pazi, banana!', c: '#ff6b4a' }; }
  var i = idx(k, s + n), e = enemy(i), near = 0; each(function (m, _, x) { if (!friend(k, m) && on(x)) { var d = dist(idx(m, x.s), i); if (d > 0 && d < 7) near++; } });
  var base = 6 + (s + n) * .35 - (safe(i) ? 0 : near * 4);
  if (e >= 0) return { s: s + n, v: base + 45, t: 'izbacuje: ' + an(e), c: '#ff6b4a' };
  if (G.crates.indexOf(i) >= 0) return { s: s + n, v: base + 14, t: 'uzima kutiju', c: '#ffc928' };
  if (black(i)) return { s: s + n, v: base + 9, t: 'ubrzanje +' + BOOST, c: '#ffc928' };
  return { s: s + n, v: base + (safe(i) ? 7 : 0), t: safe(i) ? 'sigurno polje' : 'ide ' + n + ' napred', c: '#ffffff' };
}
function moves(k, n, raw) { var o = []; G.p[k].pc.forEach(function (q, j) { if (q.net || q.s >= HOME || (q.s < 0 && raw !== 6)) return; if (q.s < 0 && o.some(function (x) { return G.p[k].pc[x.j].s < 0; })) return; var l = look(k, j, n); l.j = j; o.push(l); }); return o; }
async function choosePc(title, sub, list, opt) {     // list: [[k, j, natpis, polje?, boja?]]
  hot(list); opt = opt || {};
  var o = list.map(function (x) { return { f: fg(x), h: '<b class="num" style="background:' + col(x[0]) + '">' + (x[1] + 1) + '</b>' + (x[2] || an(x[0])), on: function () { V.ring(fg(x)); V.spot(x[3], x[4]); } }; });
  if (opt.back) o.push({ h: 'Nazad', c: 'small', back: 1, on: function () { V.ring(null); V.spot(null); } });
  var r = await bar(title, sub, o); hot(null); return r < list.length ? r : -1;
}

/* ---------- gađanje: zaustavi strelicu u zelenom ---------- */
function meter(k) {
  var p = G.p[k];
  if (p.bot || TEST) { var x = Math.random(); return wait(500).then(function () { return x < .6 ? 0 : x < .8 ? 1 : -1; }); }
  var w = [0, 22, 16, 11][p.lvl] || 16, sp = [0, .55, .75, 1][p.lvl] || .75, e = document.createElement('div'); e.className = 'meter';
  e.innerHTML = '<span>Blizu</span><div><i style="left:' + (50 - w) + '%;width:' + w * 2 + '%"></i><b></b></div><span>Daleko</span>'; $('#stage').appendChild(e);
  var n = $('b', e), t0 = performance.now(), v = 0, stop = false;
  (function go(t) { if (stop) return; var u = ((t || t0) - t0) / 1000 * sp; u = u % 2; v = u < 1 ? u : 2 - u; n.style.left = v * 100 + '%'; requestAnimationFrame(go); })();
  return bar('Zaustavi strelicu u zelenom!', '', [{ h: 'Bacaj!' }]).then(async function () { stop = true; var d = v * 100 - 50, a = Math.abs(d); await wait(350); e.remove(); return a <= w ? 0 : (d > 0 ? 1 : -1) * (a <= w + 18 ? 1 : 2); });
}
async function hit(x, n, by) { var k = x[0], j = x[1]; if (pop(k, j)) return toast('Mehur je sačuvao zverku!', 1500); var q = pcOf(x); q.net = 0; marks(k, j); G.p[by].hits = (G.p[by].hits || 0) + 1; await back(k, j, n); }

/* ---------- oružja: vraća false ako je igrač odustao ili nema mete ---------- */
function targets(k, t) {       // [[k, j, natpis]] mete ili svoje zverke za tu stvar
  var me = pawns(k), o = [];
  if (t === 'torta' || t === 'balon') return foes(k).filter(function (x) { var i = iOf(x); return !safe(i) && me.some(function (m) { return Math.min(dist(iOf(m), i), dist(i, iOf(m))) <= RANGE; }); });
  if (t === 'kokoska') return me.filter(function (m) { return run(k, m).hit; });
  if (t === 'magnet') return me.filter(function (m) { return pull(k, m) > 0; });
  if (t === 'mehur') return me.filter(function (m) { return !pcOf(m).sh; });
  if (t === 'sesir') { foes(k).forEach(function (x) { if (!safe(iOf(x)) && swapper(k, x)) o.push(x); }); return o; }
  return free().length ? [1] : [];
}
function run(k, m) { var s = pcOf(m).s, l = [V.cell(iOf(m))]; for (var d = 1; d <= 12; d++) { var i = idx(k, s + d), v = at(i).filter(function (x) { return !friend(k, x[0]); }); l.push(V.cell(i)); if (v.length && !safe(i)) return { l: l, hit: v[0], d: d }; } return { l: l }; }
function pull(k, m) { var s = pcOf(m).s; if (pcOf(m).net) return 0; for (var d = 1; d <= 12 && s + d < HOME; d++) if (at(idx(k, s + d)).some(function (x) { return !friend(k, x[0]); })) return d - 1; return 0; }
function swapper(k, x) { var b = null; pawns(k).forEach(function (m) { var d = dist(iOf(m), iOf(x)); if (d > 0 && d <= 14 && !pcOf(m).net && !safe(iOf(m)) && pcOf(m).s + d < HOME && pcOf(x).s - d >= 0 && (!b || d > b.d)) b = { m: m, d: d }; }); return b; }
function free() { var o = []; for (var i = 0; i < 40; i++) if (!safe(i) && !black(i) && !trapAt(i) && G.crates.indexOf(i) < 0 && !at(i).length) o.push(i); return o; }
async function useItem(k, t, me) {        // k = čije zverke, me = ko igra (u timu može da pomaže)
  var p = G.p[me], bot = p.bot || TEST, l = targets(k, t), x, r;
  if (!l.length) { if (!bot) { sfx.no(); await toast({ torta: 'Nema mete u dometu.', balon: 'Nema mete u dometu.', kokoska: 'Kokoška nema koga da juri.', magnet: 'Nema zverke ispred tebe.', mehur: 'Nemaš zverku na stazi bez mehura.', sesir: 'Nema s kim da se zameniš.' }[t] || 'Nema slobodnog polja.', 1600); } return false; }
  async function choice(title, list) { if (bot) return list[rnd(0, list.length - 1)]; var i = await choosePc(title, W[t].d, list, { back: 1 }); return i < 0 ? null : list[i]; }
  function spend() { p.it.splice(p.it.indexOf(t), 1); hud(); status(esc(p.name) + ': ' + W[t].n + '!'); }
  if (t === 'torta' || t === 'balon') {
    if (bot) x = l.sort(function (a, b) { return pcOf(b).s - pcOf(a).s; })[0]; else x = await choice('Koga gađaš?', l); if (!x) return false;
    var from = pawns(k).sort(function (a, b) { function d(m) { return Math.min(dist(iOf(m), iOf(x)), dist(iOf(x), iOf(m))); } return d(a) - d(b); })[0], c = iOf(x);
    V.ring(fg(x)); var off = await meter(me); V.ring(null); spend(); c = (c + off + 40) % 40;
    V.focus(V.cell(c), .7); if (!TEST) sfx.zip(); await V.shoot(fg(from).position, V.cell(c), t); if (!TEST) { tone(120, .25, 'square', 0, .1); tone(70, .35, 'sawtooth', .05, .1); }
    var v = foes(k).filter(function (y) { var i = iOf(y), d = Math.min(dist(c, i), dist(i, c)); return !safe(i) && d <= (t === 'balon' ? 1 : 0); });
    if (!v.length) await toast('Promašaj!', 1200, 'Promašaj!'); else { toast(t === 'torta' ? 'Pljas! Torta pravo u njušku!' : 'Pljus! Svi su mokri!', 1500); if (t === 'torta') fg(v[0]).cream.visible = true; await wait(900); for (r = 0; r < v.length; r++) await hit(v[r], t === 'torta' ? 4 : 2, me); await wait(500); }
    V.focus(); return true;
  }
  if (t === 'kokoska') {
    x = await choice('Odakle kreće kokoška?', l); if (!x) return false; spend(); var go = run(k, x); V.focus(go.l[Math.floor(go.l.length / 2)], .75);
    for (r = 1; r <= go.d; r++) { var ti = idx(k, pcOf(x).s + r), tr = trapAt(ti); if (tr) { G.traps.splice(G.traps.indexOf(tr), 1); V.noTrap(ti); } }
    await V.chicken(go.l, true); toast('Ko-ko-daaa!', 1400, 'Ko, ko, da!'); await hit(go.hit, 5, me); await wait(500); V.focus(); return true;
  }
  if (t === 'magnet') {
    x = await choice('Koju zverku vuče magnet?', l); if (!x) return false; spend(); var n = pull(k, x), old = iOf(x); V.focus(fg(x).position, .7); if (!TEST) sfx.zip(); await V.above(fg(x), 'magnet', 900); pcOf(x).s += n; await V.glide(fg(x), place(k, x[1]), 800); settle(old); V.focus(); await land(k, x[1], {}); return true;
  }
  if (t === 'mehur') { x = bot ? l.sort(function (a, b) { return pcOf(b).s - pcOf(a).s; })[0] : await choice('Koju zverku čuvaš?', l); if (!x) return false; spend(); pcOf(x).sh = 1; marks(k, x[1]); if (!TEST) { tone(700, .15, 'sine'); tone(1000, .2, 'sine', .1); } await wait(800); return true; }
  if (t === 'sesir') {
    x = await choice('Sa kim menjaš mesto?', l); if (!x) return false; spend(); var sw = swapper(k, x), m = sw.m; await Promise.all([V.above(fg(x), 'sesir', 1000), V.above(fg(m), 'sesir', 1000)]); if (!TEST) sfx.zip();
    V.puff(fg(x).position, ['#b79bff', '#ffc928'], 20, 2.5); V.puff(fg(m).position, ['#b79bff', '#ffc928'], 20, 2.5); pcOf(m).s += sw.d; pcOf(x).s -= sw.d; pcOf(x).net = 0; marks(x[0], x[1]);
    await Promise.all([V.glide(fg(m), place(m[0], m[1]), 800), V.glide(fg(x), place(x[0], x[1]), 800)]); settle(iOf(m)); settle(iOf(x)); await toast('Abrakadabra! Zamena mesta!', 1500); return true;
  }
  // mreža i banana: izaberi polje
  var f = free(), lead = pawns(k).sort(function (a, b) { return pcOf(b).s - pcOf(a).s; })[0], base = lead ? iOf(lead) : G.p[k].seat * 10, cur;
  if (bot) { var best = foes(k); cur = best.length ? f.slice().sort(function (a, b) { function d(i) { return Math.min.apply(null, best.map(function (y) { var z = dist(iOf(y), i); return z ? Math.abs(z - 3.5) : 9; })); } return d(a) - d(b); })[0] : pick(f); }
  else cur = await chooseCell(W[t].n + ': gde je postavljaš?', W[t].d, f, base);
  if (cur < 0) return false; spend(); G.traps.push({ i: cur, t: W[t].t, o: me }); V.trap(cur, W[t].t); if (!TEST) { sfx.hop(2); V.puff(V.cell(cur), ['#ffffff'], 8, 1.5); } await wait(700); return true;
}
function chooseCell(title, sub, f, base) {
  var a = f.slice().sort(function (x, y) { return dist(x, base) - dist(y, base); }), n = 0;      // prvo polje odmah iza tvoje zverke
  function show() { V.spot(V.cell(a[n])); }
  function mv(d) { n = (n + d + a.length) % a.length; tone(500, .05, 'square', 0, .04); show(); }
  show();
  $('#bar').innerHTML = '<span class="who d fix">' + title + '<small>' + sub + ' Levo i desno pomeraju polje.</small></span><button class="b" data-d="1" aria-label="Unazad">◀</button><button class="b main">Postavi</button><button class="b" data-d="-1" aria-label="Napred">▶</button><button class="b small">Nazad</button>';
  var bs = $$('#bar .b'); E.lock(); E.focus(bs[1]);
  return new Promise(function (res) {
    function end(v) { E.keys(null); tapFn = null; V.spot(null); sfx.tap(); res(v); }
    E.keys(function (k) { if (document.activeElement !== bs[1]) { if (k !== 'OK') { if (k === 'U' || k === 'L') E.focus(bs[1]); return true; } return false; } if (k === 'L') mv(1); else if (k === 'R') mv(-1); else if (k === 'D') E.focus(bs[3]); return k !== 'OK'; });
    bs[0].onclick = function () { mv(1); }; bs[2].onclick = function () { mv(-1); }; bs[1].onclick = function () { end(a[n]); }; bs[3].onclick = function () { end(-1); };
    tapFn = function (_, c) { if (a.indexOf(c) >= 0) { n = a.indexOf(c); show(); } };
  });
}

/* ---------- super moći: vraća false (ništa), true, 'six' (sova bira) ili 'x2' ---------- */
async function power(k, me) {
  var p = G.p[me], c = p.ch, bot = p.bot || TEST, l, x, i;
  function spend() { p.pw = 0; hud(); if (!TEST) { sfx.win(); say([POWER[c][0] + '!']); } }
  if (c === 0) {
    l = G.p.map(function (_, i) { return i; }).filter(function (i) { return !friend(me, i) && G.p[i].it.length; });
    if (!l.length) { spend(); var t = randItem(); p.it.push(t); if (p.it.length > MAXI) p.it.shift(); hud(); await toast('Lisica je nanjušila novu stvar: ' + W[t].n.toLowerCase() + '!', 2200); return true; }
    if (bot) i = pick(l); else { x = await bar('Kome lisica krade?', POWER[0][1], l.map(function (q) { return { h: '<span class="fc">' + E.face(G.p[q].ch) + '</span>' + esc(G.p[q].name) }; }).concat([{ h: 'Nazad', c: 'small', back: 1 }])); if (x >= l.length) return false; i = l[x]; }
    spend(); var o = G.p[i].it, s = o.splice(rnd(0, o.length - 1), 1)[0]; p.it.push(s); if (p.it.length > MAXI) p.it.shift(); hud(); await toast('Lisica odnosi: ' + W[s].n.toLowerCase() + '!', 2200); return true;
  }
  if (c === 1) { l = pawns(k).filter(function (x) { return !pcOf(x).sh; }); if (!l.length) { if (!bot) await toast('Nemaš zverku na stazi bez mehura.', 1500); return false; } spend(); l.sort(function (a, b) { return pcOf(b).s - pcOf(a).s; }).slice(0, 2).forEach(function (x) { pcOf(x).sh = 1; marks(x[0], x[1]); V.wave(fg(x).position, '#9fe6ff', 1.6); }); await wait(900); return true; }
  if (c === 2) {
    l = pawns(k).filter(function (x) { return !pcOf(x).net; }); if (!l.length) { if (!bot) await toast('Nemaš zverku na stazi za skok.', 1500); return false; }
    if (bot) x = l.sort(function (a, b) { return look(k, b[1], 5).v - look(k, a[1], 5).v; })[0];
    else { i = await choosePc('Ko skače 5 polja?', POWER[2][1], l.map(function (x) { var s = pcOf(x).s + 5; return [x[0], x[1], '', s >= HOME ? V.lane(G.p[k].seat, 0) : V.cell(idx(k, s))]; }), { back: 1 }); if (i < 0) return false; x = l[i]; }
    spend(); var q = pcOf(x), old = iOf(x); if (q.s + 5 >= HOME) { await goHome(k, x[1]); return true; } q.s += 5; await V.hop(fg(x), place(k, x[1]), 1000, 3.4); settle(old); fg(x).face = 0; await land(k, x[1], {}); return true;
  }
  if (c === 3) { spend(); return 'six'; }
  if (c === 4) {
    var me2 = pawns(k); l = foes(k).filter(function (y) { return !safe(iOf(y)) && me2.some(function (m) { return Math.min(dist(iOf(m), iOf(y)), dist(iOf(y), iOf(m))) <= 7; }); });
    if (!l.length) { if (!bot) await toast('Niko nije dovoljno blizu da čuje riku.', 1600); return false; } spend();
    if (!TEST) for (i = 0; i < 6; i++) tone(150 - i * 12, .3, 'sawtooth', i * .09, .13); await Promise.all(me2.map(function (m) { return V.wave(fg(m).position, '#ffc928', 5); })); for (i = 0; i < l.length; i++) await hit(l[i], 4, me); me2.sort(function (a, b) { return pcOf(b).s - pcOf(a).s; }); pcOf(me2[0]).sh = 1; marks(me2[0][0], me2[0][1]); return true;
  }
  spend(); await toast('Broj na kockici važi duplo!', 1300); return 'x2';
}

/* ---------- potez ---------- */
async function throwDie(k, me, mode) {
  var p = G.p[me], n;
  if (mode === 'six') {
    if (p.bot || TEST) { var b = 6, bv = -99; for (var a = 1; a < 7; a++) moves(k, a, a).forEach(function (m) { if (m.v + a * .1 > bv) { bv = m.v + a * .1; b = a; } }); n = b; }
    else n = 1 + await bar('Koji broj biraš?', 'Sova uvek zna najbolje.', [1, 2, 3, 4, 5, 6].map(function (x) { return { h: '' + x, c: 'dn', on: function () { var m = moves(k, x, x).sort(function (a, b) { return b.v - a.v; })[0]; if (m) { V.ring(F[k][m.j]); V.spot(m.s >= HOME ? V.lane(G.p[k].seat, 0) : V.cell(idx(k, m.s)), m.c); } else { V.ring(null); V.spot(null); } } }; }), 5);
    hot(null); return n;
  }
  status(esc(p.name) + ' baca…'); n = rnd(1, 6); await V.roll(n, sfx.dice); if (!TEST) tone(700, .2); return n;
}
async function play(k, me, mode) {       // jedno ili više bacanja
  var p = G.p[me], six = 0;
  for (;;) {
    var none = !pawns(k).length, tries = none && mode !== 'six' ? 3 : 1, n, ms = [];
    while (tries--) {
      n = await throwDie(k, me, mode); ms = moves(k, mode === 'x2' ? n * 2 : n, n);
      if (ms.length) break;
      if (tries) { status('Broj ' + n + '. Treba ti šestica, probaj opet!'); await wait(900); if (!p.bot && !TEST) await bar(esc(p.name), 'Broj ' + n + '. Treba ti šestica. Još pokušaja: ' + (tries), [{ h: 'Baci opet' }]); }
    }
    var step = mode === 'x2' ? n * 2 : n;
    if (!ms.length) { await toast(none ? 'Nema šestice. Sledeći put!' : 'Broj ' + n + ': nema poteza.', 1300, none ? 'Nema šestice. Sledeći put!' : 'Nema poteza.'); }
    else {
      var m = ms[0];
      if (ms.length > 1) {
        if (p.bot || TEST) m = ms.sort(function (a, b) { return b.v - a.v; })[0];
        else m = ms[await choosePc('Broj ' + step + ': koga pomeraš?', 'Pogledaj gde staje, pa izaberi.', ms.map(function (q) { return [k, q.j, q.t, q.s >= HOME ? V.lane(G.p[k].seat, 0) : V.cell(idx(k, q.s)), q.c]; }))];
      }
      status(esc(p.name) + ': ' + step); if (G.p[k].pc[m.j].s < 0) await leave(k, m.j); else await walk(k, m.j, step); hud();
      if (won() >= 0) return;
    }
    var dup = mode === 'x2'; if ((n !== 6 && !dup) || ++six > 2) return; mode = null; if (done(k)) return;
    await toast(n === 6 ? 'Šestica! Bacaš još jednom.' : 'Zec baca još jednom!', 1300); if (!p.bot && !TEST) await bar(esc(p.name) + ' baca još jednom', '', [{ h: 'Baci opet' }]);
  }
}
async function turn() {
  var me = G.turn, p = G.p[me], k = me, r, mode = null, used = false;
  if (!TEST) E.store('zver', G); hot(null); V.focus();
  if (done(me)) k = G.p.map(function (_, i) { return i; }).filter(function (i) { return i !== me && friend(me, i) && !done(i); })[0];     // ko je završio, baca za saigrača
  p.pw = Math.min(PW, p.pw + 1); hud(); say([p.name + ' je na potezu.']);
  if (p.bot || TEST) { status(esc(p.name) + ' razmišlja…'); await wait(900);
    if (p.pw === PW && Math.random() < .7) { r = await power(k, me); if (r) { used = true; if (r !== true) mode = r; } }
    var its = p.it.slice(); for (var a = 0; a < its.length && !used; a++) if (Math.random() < .65) used = await useItem(k, its[a], me);
  } else for (;;) {
    var o = [{ h: 'Baci kocku', k: 'r' }];
    if (!used) { p.it.forEach(function (t) { o.push({ h: W[t].i + '<span>' + W[t].n + '</span>', k: t, c: 'itb', on: function () { note(W[t].d); } }); }); if (p.pw === PW) o.push({ h: '<svg viewBox="0 0 48 48" class="wi"><path d="M27 3L9 27h12l-3 18 21-26H26z" fill="#ffc928" stroke="#1b1740" stroke-width="3" stroke-linejoin="round"/></svg><span>' + POWER[p.ch][0] + '</span>', k: 'p', c: 'itb pwr', on: function () { note(POWER[p.ch][1]); } }); }
    o.push({ h: 'Meni', k: 'm', c: 'small' }); o[0].on = function () { note(sub); };
    var sub = k !== me ? 'Pomažeš: ' + esc(G.p[k].name) : used ? 'Sad baci kocku.' : p.it.length || p.pw === PW ? 'Pre bacanja možeš jednu stvar ili moć.' : 'Skupljaj kutije!';
    hot(pawns(k)); each(function (a, b) { F[a][b].tag.visible = false; });
    var c = o[await bar(esc(p.name) + ' je na potezu', sub, o)].k; hot(null);
    if (c === 'r') break;
    if (c === 'm') { await menu(); continue; }
    r = c === 'p' ? await power(k, me) : await useItem(k, c, me); if (r) { used = true; if (r !== true) mode = r; } V.focus();
    if (won() >= 0) return finish(); if (mode === 'six') break;
  }
  if (won() >= 0) return finish(); if (done(k)) return next();
  await play(k, me, mode); if (won() >= 0) return finish(); await next();
}
function note(t) { var e = $('#bar .who small'); if (e) e.textContent = t; }
async function next() {
  G.p[G.turn].pc.forEach(function (q, j) { if (q.net) { q.net--; marks(G.turn, j); } });
  G.turns++; G.turn = (G.turn + 1) % G.p.length;
  if (G.turn === 0) { G.round++; if (G.crates.length < CRATES) { var n = Math.min(2, CRATES - G.crates.length), l = []; while (n--) { var f = free(); if (f.length) { var i = pick(f); G.crates.push(i); l.push(i); } } V.focus(); if (!TEST) { sfx.zip(); toast('Padaju nove kutije!', 1500); } await Promise.all(l.map(function (i) { return V.crate(i, true); })); } }
  await wait(250); if (TEST) return; turn();
}

/* ---------- kraj, meni i početak ---------- */
async function finish() {
  if (TEST) return; E.store('zver', null); hot(null); var w = won(), win = G.p.map(function (_, i) { return i; }).filter(function (i) { return friend(w, i); });
  function sum(p) { return p.pc.reduce(function (a, q) { return a + q.s + 1; }, 0); }
  var s = G.p.map(function (p, i) { return { p: p, w: win.indexOf(i) >= 0, v: sum(p) }; }).sort(function (a, b) { return b.w - a.w || b.v - a.v; }), top = s[0].v;
  status('Kraj partije!'); sfx.win(); E.burst('conf', 180); win.forEach(function (i) { G.p[i].pc.forEach(function (_, j) { F[i][j].hot = true; }); }); await wait(2200);
  GLAS.next([win.length > 1 ? 'Pobedio je tim! Svaka čast svima.' : 'Pobedu odnosi ' + G.p[w].name + '!']);
  var r = await E.ask('<div class="scr"><h1>' + (win.length > 1 ? 'Pobeđuje tim ' + 'AB'[G.p[w].team] + '!' : 'Pobeda: ' + esc(G.p[w].name) + '!') + '</h1><div class="pod">' + s.map(function (q) { return '<div>' + E.face(q.p.ch) + '<div class="st" style="min-height:' + (7 + 6 * q.v / top) + 'rem"><b>' + esc(q.p.name) + '</b><span class="d">🏠 ' + q.p.pc.filter(function (x) { return x.s >= HOME; }).length + '/' + G.n + '</span>Pogoci: ' + (q.p.hits || 0) + '<br>Ulov u zamke: ' + (q.p.traps || 0) + '</div></div>'; }).join('') + '</div><p class="lead" style="margin:0 auto 1rem">Pružite ruku jedni drugima. Dobra igra!</p>', ['Početni ekran'], DARK);
  close(); E.home(); return r;
}
function close() { if (V) V.destroy(); V = null; F = []; tapFn = null; ZVER.on = false; $('#app').className = ''; $('#hud').innerHTML = $('#bar').innerHTML = ''; }
async function rules() {
  function r(i, t) { return '<div class="rl">' + i + '<span>' + t + '</span></div>'; }
  await E.ask('<div class="scr"><h2>Kako se igra</h2><p class="lead" style="margin:.5rem auto .8rem">Dovedi sve svoje zverke kući. Šestica izvodi zverku iz kućice i donosi još jedno bacanje. Ko te stigne, vraća te u kućicu, ali dobijaš utešnu nagradu. Na startnim poljima si na sigurnom.</p><div class="rls">' +
    r('<i class="bl">»</i>', '<b>Crno polje</b> te ubrza 2 polja napred.') + r('<i class="bx">?</i>', '<b>Kutija</b> krije stvar. Koristiš je pre bacanja.') + Object.keys(W).map(function (t) { return r(W[t].i, '<b>' + W[t].n + '.</b> ' + W[t].d); }).join('') + '</div>', ['Dalje: super moći'], DARK);
  await E.ask('<div class="scr"><h2>Super moći</h2><p class="lead" style="margin:.5rem auto .8rem">Moć se puni 3 poteza. Koristiš je pre bacanja, umesto stvari.</p><div class="rls">' + POWER.map(function (m, i) { return r(E.face(i), '<b>' + m[0] + '.</b> ' + m[1]); }).join('') + '</div>', ['Jasno'], DARK);
}
async function menu() {
  for (;;) {
    var i = await E.ask('<div class="scr"><h2>Meni</h2><p class="lead">Partija je sačuvana na ovom uređaju.</p>', ['Nazad u igru', 'Zvuk: ' + (E.sound() ? 'uključen' : 'isključen'), 'Kako se igra', 'Početni ekran'], DARK);
    if (i === 0) return E.hide(); if (i === 1) E.sound(!E.sound()); if (i === 2) await rules(); if (i === 3) { location.reload(); return new Promise(function () {}); }
  }
}
function make(team, n, teams) {       // teams: null ili [0,1,0,1]
  var seats = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] }[team.length], g;
  var order = team.map(function (_, i) { return i; }); if (teams) order = [0, 1].reduce(function (a, r) { return a.concat([0, 1].map(function (t) { return order.filter(function (i) { return teams[i] === t; })[r]; })); }, []);     // timovi igraju naizmenično
  g = { n: n, teams: !!teams, turn: 0, round: 1, turns: 0, crates: [], traps: [], p: order.map(function (i, s) { var q = team[i], pc = []; for (var j = 0; j < n; j++) pc.push({ s: j ? -1 : 0, net: 0, sh: 0 }); return { name: q.name, ch: q.ch, lvl: q.lvl, bot: !!q.bot, team: teams ? teams[i] : i, seat: seats[s], it: [], pw: 0, pc: pc }; }) };
  G = g; while (G.crates.length < CRATES) G.crates.push(pick(free())); return g;
}
function loadLib() {
  if (window.THREE) return Promise.resolve(); if (lib) return lib;
  return lib = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'three.min.js'; s.onload = res; s.onerror = function () { lib = null; rej(); }; document.body.appendChild(s); });
}
function board(o) {
  o = o || {}; var w = innerWidth, h = innerHeight; if (!TEST) $('#app').className = 'zver'; ZVER.on = true;
  V = ZV3($('#stage'), { sx: w > h ? 1.34 : 1, n: G.n, fast: !!TEST, still: o.still, lock: o.still, black: black, tier: o.tier !== undefined ? o.tier : E.load('kvalitet') || 0, onTier: function (t) { if (!TEST && !o.still) E.store('kvalitet', t); },
    seats: G.p.map(function (p, k) { return { seat: p.seat, color: col(k) }; }), onTap: function (f, c) { if (tapFn && $('#ov').hidden) tapFn(f, c); }, cluck: function (q) { if (!TEST) { tone(900 + (q % 2) * 250, .06, 'square', 0, .05); } } });
  F = G.p.map(function (p, k) { return p.pc.map(function (_, j) { return V.fig(p.ch, p.ch, col(k), j + 1); }); });
  each(function (k, j) { F[k][j].position.copy(place(k, j)); marks(k, j); }); G.crates.forEach(function (i) { V.crate(i); }); G.traps.forEach(function (t) { V.trap(t.i, t.t); });
}
/* ---------- ko vodi koju zverku: nasumično, a svako može i da izabere ---------- */
function deal(pl) {       // meša dok svako ne dobije drugu zverku nego prošli put
  var last = E.load('zverke') || {}, a, t = 0;
  do { a = E.shuffle([0, 1, 2, 3, 4, 5]); } while (++t < 60 && pl.some(function (q, i) { return last[q.name] === a[i] || q.ch === a[i]; }));
  pl.forEach(function (q, i) { q.ch = a[i]; });
}
async function cast(pl) {       // vraća false za Nazad
  deal(pl);
  for (;;) {
    E.show('<div class="scr"><h2>Ko je koja zverka?</h2><p class="lead" style="margin:.5rem auto .9rem">Zverke su podeljene nasumično. Pritisni svoju ako hoćeš drugu.</p><div class="zp n' + pl.length + '">' + pl.map(function (q) {
      return '<button class="b" style="border-color:' + E.CH[q.ch].c + '">' + E.face(q.ch) + '<b>' + esc(q.name) + '</b><span>' + E.CH[q.ch].n + '</span><small>' + POWER[q.ch][0] + '</small></button>'; }).join('') +
      '</div><div class="row"><button class="b main" data-af>Igramo!</button><button class="b">Promešaj ponovo</button><button class="b">Nazad</button></div></div>', DARK);
    var r = await E.clicked($$('#ov .b')), n = pl.length;
    if (r === n) { var m = E.load('zverke') || {}; pl.forEach(function (q) { m[q.name] = q.ch; }); E.store('zverke', m); return true; }
    if (r === n + 1) { deal(pl); sfx.zip(); continue; } if (r === n + 2) return false;
    var me = pl[r];
    E.show('<div class="scr"><h2>' + esc(me.name) + ', izaberi zverku</h2><div class="zp n6">' + E.CH.map(function (c, i) {
      var o = pl.filter(function (q) { return q !== me && q.ch === i; })[0];
      return '<button class="b" style="border-color:' + c.c + '"' + (i === me.ch ? ' data-af' : '') + '>' + E.face(i) + '<b>' + c.n + '</b><small><b>' + POWER[i][0] + '.</b> ' + POWER[i][1] + '</small>' + (o ? '<em>Menjaš se: ' + esc(o.name) + '</em>' : i === me.ch ? '<em>Tvoja sada</em>' : '') + '</button>'; }).join('') + '</div></div>', DARK);
    var c = await E.clicked($$('#ov .b')), other = pl.filter(function (q) { return q !== me && q.ch === c; })[0];
    if (other) other.ch = me.ch; me.ch = c; sfx.ok();
  }
}
async function start(team) {
  var T = '<div class="scr"><h2>Ne ljuti se, zverko!</h2><p class="lead">', r = 1, old = E.load('zver');
  if (old) { r = await E.ask(T + 'Imate započetu partiju.</p>', ['Nastavi partiju', 'Nova partija', 'Nazad'], DARK); if (r === 2) return E.home(); }
  if (r === 0) G = old;
  else {
    var pl = team.slice(0, 4).map(function (q) { return { name: q.name, ch: q.ch, lvl: q.lvl }; }), n, tm = null;
    for (;;) { r = await E.ask(T + (team.length > 4 ? 'Na tabli ima mesta za četvoro, pa igraju prva četiri igrača.<br>' : '') + 'Koliko zverki vodi svako?</p>', ['Dve: oko pola sata', 'Tri: oko sat', 'Četiri: baš dugo', 'Kako se igra', 'Nazad'], DARK); if (r === 4) return E.home(); if (r !== 3) break; await rules(); }
    n = r + 2; if (!await cast(pl)) return start(team);
    if (pl.length < 4) {
      r = pl.length === 1 ? 1 : await E.ask(T + 'Ima praznih mesta. Da li da igra i računar?</p>', ['Samo mi', 'Računar popunjava'], DARK);
      if (r === 1) E.shuffle([0, 1, 2, 3, 4, 5]).forEach(function (c) { if (pl.length < 4 && !pl.some(function (q) { return q.ch === c; })) pl.push({ name: E.CH[c].n + ' 🤖', ch: c, lvl: 2, bot: true }); });
    }
    if (pl.length === 4) {
      r = await E.ask(T + 'Ko igra protiv koga?</p>', ['Svako za sebe', 'Dva tima po dvoje'], DARK);
      if (r === 1) { var N = pl.map(function (q) { return esc(q.name); }), P = [[0, 1, 1, 0], [0, 1, 0, 1], [0, 0, 1, 1]]; r = await E.ask(T + 'Timovi pobeđuju zajedno: saigrači se ne izbacuju, a ko prvi završi, baca za drugog.</p>', P.map(function (t) { function f(x) { return N.filter(function (_, i) { return t[i] === x; }).join(' i '); } return f(0) + ' protiv ' + f(1); }), DARK); tm = P[r]; }
    }
    make(pl, n, tm);
  }
  E.show('<div class="scr"><h2>Pravim ostrvo…</h2></div>', DARK); await E.sleep(60);
  try { await loadLib(); board(); } catch (e) {
    if (window.console) console.error(e); if (V) try { V.destroy(); } catch (x) {} V = null; $$('.tabla3d').forEach(function (x) { x.remove(); }); ZVER.on = false; $('#app').className = '';
    await E.ask(T + (window.THREE ? 'Ovaj uređaj ne podržava 3D prikaz. Probaj na telefonu, tabletu ili računaru.' : 'Nije učitano. Proveri internet, pa probaj ponovo.') + '</p>', ['Početni ekran'], DARK); return E.home();
  }
  E.hide(); hud(); turn();
}
window.TEKST.ZW = W; window.TEKST.ZP = POWER;
window.ZVER = { on: false, start: start, names: function () { return G && G.p; },
  // alati za proveru: partija bez crtanja i pojedinačni kadrovi
  sim: async function (team, n, tm, max) { TEST = 1; await loadLib(); make(team, n, tm); board(); while (won() < 0 && G.turns < max) await turn(); var r = { turns: G.turns, w: won(), kicks: G.kicks || 0, g: G }; V.destroy(); TEST = null; ZVER.on = false; return r; },
  scene: async function (g, o) { await loadLib(); G = g; board(o); hud(); return V; }, make: make, api: function () { return { G: G, V: V, F: F, hot: hot, lupa: lupa, place: place, marks: marks }; } };
})();
