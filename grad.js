/* Naš Beograd: kupovina, gradnja i ulaznice. Koristi likove, kockicu i mini-igre iz igra.js. */
(function () {
'use strict';
var E = window.EKS, $ = E.$, $$ = E.$$, rnd = E.rnd, pick = E.pick, sleep = E.sleep, esc = E.esc, sfx = E.sfx;
var N = 24, START_MONEY = 15, PASS = 5, JOB = 6, MAXL = 3, COIN = '<i class="coin"></i>', VEIL = 'rgba(16,20,48,.62)';

/* ---------- mesta: ovde menjaš nazive, cene i zanimljivosti ---------- */
var SETS = [{ n: 'Zelene oaze', c: '#2f8a4a', r: 1 }, { n: 'Vesele ulice', c: '#c93a83', r: 2 }, { n: 'Zverke i zvezde', c: '#c8630c', r: 2 }, { n: 'Velike zgrade', c: '#2463b8', r: 3 }, { n: 'Simboli grada', c: '#b92f2f', r: 4 }];
var P = {
  1:  { n: 'Banjička šuma', s: 0, p: 3, a: 'banjica', x: 330, y: 158, f: 'Zaštićena je kao prirodno dobro i u njoj živi mnogo vrsta ptica.' },
  3:  { n: 'Košutnjak', s: 0, p: 3, a: 'kosutnjak', x: 560, y: 158, f: 'Ime je dobio po košutama koje su tu nekad živele.' },
  4:  { n: 'Ada Ciganlija', s: 0, p: 4, a: 'ada', x: 350, y: 412, f: 'Nekada je bila pravo rečno ostrvo, a danas je poluostrvo.' },
  6:  { n: 'Skadarlija', s: 1, p: 5, a: 'skadarlija', x: 1120, y: 412, f: 'Čuvena boemska ulica sa kaldrmom. Tu je živeo pesnik Đura Jakšić.' },
  7:  { n: 'Knez Mihailova', s: 1, p: 5, a: 'knez', x: 620, y: 274, f: 'Pešačka ulica nazvana po knezu Mihailu Obrenoviću.' },
  9:  { n: 'Zemun', s: 1, p: 6, a: 'kej', x: 130, y: 412, f: 'Stari grad na Dunavu. Iznad krovova je kula na Gardošu iz 1896. godine.' },
  11: { n: 'Zoo-vrt', s: 2, p: 7, a: 'zoo', x: 890, y: 412, f: 'Aligator Muja stigao je ovde još 1937. godine.' },
  13: { n: 'Muzej Nikole Tesle', s: 2, p: 7, a: 'tesla', x: 190, y: 274, f: 'Čuva Tesline lične stvari, pisma i modele njegovih izuma.' },
  14: { n: 'Planetarijum', s: 2, p: 8, a: 'planet', x: 850, y: 274, f: 'Zvezde se gledaju u zgradi starog turskog kupatila, hamama.' },
  16: { n: 'Narodno pozorište', s: 3, p: 9, a: 'pozoriste', x: 405, y: 274, f: 'Osnovano je 1868. godine. Tu se igraju drama, opera i balet.' },
  18: { n: 'Narodni muzej', s: 3, p: 9, a: 'muzej', x: 1110, y: 158, f: 'Osnovan je 1844. godine. Tu se čuva Miroslavljevo jevanđelje.' },
  19: { n: 'Hram Svetog Save', s: 3, p: 10, a: 'hram', x: 830, y: 158, f: 'Jedan je od najvećih pravoslavnih hramova na svetu.' },
  21: { n: 'Most na Adi', s: 4, p: 11, a: 'most', x: 620, y: 412, f: 'Drži ga samo jedan stub, visok oko 200 metara.' },
  22: { n: 'Avalski toranj', s: 4, p: 11, a: 'avala', x: 100, y: 158, f: 'Visok je skoro 205 metara i stoji na tri noge.' },
  23: { n: 'Kalemegdan', s: 4, p: 12, a: 'kale', x: 1080, y: 274, f: 'Tvrđava iznad mesta gde se Sava uliva u Dunav.' }
};
var SPEC = {
  0: { n: 'Slavija', t: 'Start: +' + PASS + ' novčića', e: '🏁', c: '#17324f' }, 8: { n: 'Gradska kasa', t: 'Uzmi sve iz nje!', e: '💰', c: '#8a5a00' },
  12: { n: 'Gužva na Gazeli', t: 'Baci 4 ili više', e: '🚦', c: '#4a4a5e' }, 20: { n: 'Taksi', t: 'Vozi gde želiš', e: '🚕', c: '#a8740a' },
  2: { n: 'Posao', t: '', e: '💼', c: '#0d7a72' }, 10: { n: 'Posao', t: '', e: '💼', c: '#0d7a72' }, 17: { n: 'Posao', t: '', e: '💼', c: '#0d7a72' },
  5: { n: 'Iznena-đenje', t: '', e: '🎁', c: '#6a3fb0' }, 15: { n: 'Iznena-đenje', t: '', e: '🎁', c: '#6a3fb0' }
};
var JOBS = { math: 'Kasir u prodavnici', odd: 'Detektiv', echo: 'Muzičar', quiz: 'Turistički vodič', word: 'Novinar', eye: 'Čuvar parka', katch: 'Golman', maze: 'Dostavljač', train: 'Mašinovođa', act: 'Glumac' };

/* ---------- crteži (100 × 100) ---------- */
var tree = function (x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-4 0h8v-20h-8z" fill="#7a4a24"/><circle cy="-34" r="20" fill="' + (c || '#2f9455') + '"/><circle cx="-7" cy="-40" r="8" fill="#57b96f"/></g>'; };
var pine = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-3 0h6v-12h-6z" fill="#7a4a24"/><path d="M0-62l18 28H8l14 24h-44l14-24h-10z" fill="#1f7a52"/></g>'; };
var win = function (xs, y, w, h, c) { return xs.map(function (x) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (c || '#ffd766') + '"/>'; }).join(''); };
var ART = {
  banjica: tree(22, 98, 1.1) + tree(78, 98, 1.25, '#3aa562') + tree(50, 100, 1.5) + '<path d="M60 18q6-8 12 0 6-8 12 0-6-2-12 5-6-7-12-5z" fill="#1b1740"/><path d="M8 100q42-12 84 0z" fill="#8a5a34"/>',
  kosutnjak: pine(16, 98, 1.2) + pine(86, 98, 1.3) + '<path d="M36 100l3-26h26l3 26h-6l-2-14H44l-2 14z" fill="#b06a35"/><path d="M34 60q18-6 34 6l-2 16H38z" fill="#c07a42"/><path d="M62 68l8-26h12l6 9-10 3-6 18z" fill="#c07a42"/><path d="M74 42l-6-13m4 6l-8-2M79 42l4-13m-2 6l8-3" stroke="#6b3a1d" stroke-width="3" fill="none"/><circle cx="79" cy="48" r="2"/>',
  ada: '<circle cx="78" cy="22" r="13" fill="#ffc928"/><path d="M0 84q25-9 50 0t50 0v16H0z" fill="#35a7d3"/><path d="M4 88q40-22 78-2-30 12-78 2z" fill="#f3d98b"/><path d="M44 84L38 34" stroke="#7a4a24" stroke-width="4"/><path d="M4 46q26-34 66-20z" fill="#e0452f"/><path d="M18 34l12 8 11-18zM52 23l-2 12 20-9z" fill="#fff"/>',
  skadarlija: '<path d="M8 98V42l28-18 28 18v56z" fill="#e8a24e"/><path d="M2 44l34-24 34 24-4 5L36 29 6 49z" fill="#a83a2a"/>' + win([17, 43], 50, 11, 14) + '<path d="M29 98V74h14v24z" fill="#7a3a24"/><path d="M82 98V40" stroke="#1b1740" stroke-width="5"/><path d="M73 40l3-19h12l3 19z" fill="#ffd766" stroke="#1b1740" stroke-width="3"/><path d="M71 21h22L82 11z"/><path d="M2 98h96" stroke="#8b8597" stroke-width="5" stroke-dasharray="9 3"/>',
  knez: '<path d="M10 98V34h80v64z" fill="#f1d3c0"/><path d="M6 34l10-20h68l10 20z" fill="#5a7f86"/><path d="M38 34V6h24v28z" fill="#e6bda5"/><path d="M34 8L50-6 66 8z" fill="#5a7f86"/>' + win([17, 30, 63, 76], 42, 8, 14, '#7fc4dc') + win([45], 14, 10, 14, '#7fc4dc') + '<path d="M16 98V72q8-10 16 0v26zM42 98V68q8-12 16 0v30zM68 98V72q8-10 16 0v26z" fill="#7a3f55"/><path d="M12 64h24l-4 8H16zM64 64h24l-4 8H68z" fill="#e0457b"/>',
  kej: '<path d="M26 82V34h26v48z" fill="#c2603a"/><path d="M21 36v-9h36v9z" fill="#e8dcc4"/><path d="M25 27L39-2l14 29z" fill="#7a2f25"/>' + win([35], 42, 8, 13) + '<path d="M8 84V64h64v20z" fill="#d77a4c"/><path d="M4 65h72l-7-9H11z" fill="#7a2f25"/>' + win([14, 56], 69, 8, 9) + '<path d="M0 84h100v5H0z" fill="#e8dcc4"/><path d="M0 91q12-6 25 0t25 0 25 0 25 0v9H0z" fill="#35a7d3"/><path d="M72 84h24l-4-8H78z" fill="#fff"/><path d="M84 76V54l12 18z" fill="#ffc928"/>',
  zoo: '<path d="M32 98V46l-2-24 10-10 14 6 3 7-14 4-2 17 21 14h22v38h-8V80H58v18h-8V78l-9-6v26z" fill="#f2b33d"/><g fill="#a5621b"><circle cx="37" cy="42" r="4"/><circle cx="39" cy="58" r="4"/><circle cx="56" cy="68" r="5"/><circle cx="73" cy="70" r="5"/><circle cx="36" cy="28" r="3"/></g><path d="M38 13l-1-9M44 14l2-9" stroke="#a5621b" stroke-width="3"/><circle cx="46" cy="20" r="2.2"/><path d="M2 98V72M16 98V72M2 78h14M2 90h14M84 98V72M98 98V72M84 78h14M84 90h14" stroke="#7a4a24" stroke-width="5"/>',
  tesla: '<path d="M4 98V52h44v46z" fill="#e9dcc3"/><path d="M0 53l26-18 26 18z" fill="#8a4a3a"/>' + win([11, 32], 60, 9, 12, '#7fc4dc') + '<path d="M20 98V80h12v18z" fill="#7a4a24"/><path d="M68 98l4-52h8l4 52z" fill="#c8772e"/><path d="M69 60h14M68 70h16M67 80h18M66 90h20" stroke="#ffc07a" stroke-width="3"/><ellipse cx="76" cy="42" rx="19" ry="9" fill="#a9b3c4"/><path d="M58 38l-9-7 3-4-10-9M94 38l5-10-5-3 5-12M76 32l-5-11 7-2-5-14" stroke="#7a5cff" stroke-width="3.5" fill="none"/>',
  planet: '<path d="M10 98V62h80v36z" fill="#d9c7a6"/><path d="M14 62q2-42 36-44 34 2 36 44z" fill="#33256e"/><g fill="#ffe89a"><path d="M36 38l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM62 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><circle cx="54" cy="52" r="2"/><circle cx="72" cy="50" r="2"/><circle cx="46" cy="28" r="2"/></g><path d="M42 98V78q8-10 16 0v20z" fill="#7a5a3a"/>' + win([18, 72], 72, 10, 12) + '<path d="M47 18h6V8h-6z" fill="#ffc928"/>',
  pozoriste: '<path d="M8 98V42h84v56z" fill="#e7b98e"/><path d="M4 43h92v-6H4z" fill="#fff3d1"/><path d="M26 37L50 18l24 19z" fill="#c78d5e"/><circle cx="50" cy="30" r="4" fill="#ffc928"/><path d="M28 98V52h44v46z" fill="#8e1f3a"/><path d="M28 52h22q-3 27-22 32zM72 52H50q3 27 22 32z" fill="#d23a55"/>' + win([13, 79], 52, 8, 16) + win([13, 79], 76, 8, 14) + '<path d="M26 98V50h5v48zM69 98V50h5v48z" fill="#fff3d1"/><path d="M4 98h92v4H4z" fill="#b9a68c"/>',
  muzej: '<path d="M6 98V46h88v52z" fill="#e6dbc6"/><path d="M32 46V32h36v14z" fill="#d6c7ab"/><path d="M34 32q2-22 16-23 14 1 16 23z" fill="#4f8a80"/><path d="M48 10V0h4v10z" fill="#ffc928"/><path d="M4 47h92v-6H4z" fill="#fff"/>' + win([13, 25, 69, 81], 54, 7, 13, '#5b87a8') + win([13, 25, 69, 81], 76, 7, 13, '#5b87a8') + '<path d="M38 98V56h4v42zM47 98V56h6v42zM58 98V56h4v42z" fill="#fff"/><path d="M36 56l14-9 14 9z" fill="#fff"/>',
  hram: '<path d="M10 98V58h80v40z" fill="#fbf8f0"/><path d="M26 60q0-22 24-23 24 1 24 23z" fill="#ece5d6"/><path d="M28 44V34h44v10z" fill="#fbf8f0"/><path d="M27 35q3-29 23-30 20 1 23 30z" fill="#6fa394"/><path d="M50 6V-8M45-3h10" stroke="#e8b01e" stroke-width="3"/><g fill="#fbf8f0"><path d="M8 60V34h11v26zM81 60V34h11v26z"/></g><path d="M7 35q1-14 6.500-14t6.500 14zM80 35q1-14 6.500-14t6.500 14z" fill="#6fa394"/><path d="M13.500 21v-9M86.500 21v-9" stroke="#e8b01e" stroke-width="2.500"/>' + win([33, 42, 51, 60], 36, 5, 7, '#5b87a8') + '<path d="M40 98V74q10-13 20 0v24zM18 90V74q5-7 10 0v16zM72 90V74q5-7 10 0v16z" fill="#5b87a8"/>',
  most: '<path d="M0 86q12-7 25 0t25 0 25 0 25 0v14H0z" fill="#35a7d3"/><path d="M45 92L50-6l5 98z" fill="#e8ecf3"/><path d="M50 4L4 74M50 14L16 74M50 26L28 74M50 38L39 74M50 4l46 70M50 14l34 60M50 26l22 48M50 38l11 36" stroke="#8a93a8" stroke-width="1.800"/><path d="M-6 74h112v7H-6z" fill="#5a6178"/><path d="M12 74v-7h16v7z" fill="#e0452f"/><path d="M66 74v-6h10v6z" fill="#ffc928"/>',
  avala: '<path d="M0 100q50-40 100 0z" fill="#2f8a4a"/><path d="M48 68L30 94M52 68l18 26M50 68v26" stroke="#cfd5e0" stroke-width="5"/><path d="M46 70l2-46h4l2 46z" fill="#e8ecf3"/><path d="M39 34l3-14h16l3 14-5 7H44z" fill="#aab4c6"/><path d="M41 27h18" stroke="#2463b8" stroke-width="4"/><path d="M50 20V-10" stroke="#e0452f" stroke-width="3" stroke-dasharray="6 4"/>',
  kale: '<path d="M0 98V60h100v38z" fill="#b98f68"/><path d="M4 98V38h26v60zM70 98V38h26v60z" fill="#cda27a"/><path d="M4 40v-9h6v5h7v-5h6v5h7v4zM70 40v-9h6v5h7v-5h6v5h7v4z" fill="#cda27a"/><path d="M30 60v-7h7v4h9v-4h8v4h9v-4h7v7z" fill="#b98f68"/><path d="M38 98V80q12-16 24 0v18z" fill="#5d3b2a"/><path d="M14 58h6v12h-6zM80 58h6v12h-6z" fill="#5d3b2a"/><path d="M50 53V22" stroke="#7a4a24" stroke-width="3"/><path d="M50 22h22l-6 7 6 7H50z" fill="#e0452f"/><path d="M8 72h12M76 84h12M10 88h10" stroke="#a37a55" stroke-width="3"/>'
};
var STAD = ['<ellipse cx="50" cy="86" rx="46" ry="12" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"/><path d="M50 84V60" stroke="#7a4a24" stroke-width="4"/><path d="M28 44h44v18H28z" fill="#fffaf0"/><circle cx="50" cy="53" r="6" fill="none" stroke="#1b1740" stroke-width="3"/>',
  '<ellipse cx="50" cy="82" rx="48" ry="16" fill="#b9b2c4"/><ellipse cx="50" cy="80" rx="38" ry="11" fill="#57b45a"/>',
  '<path d="M2 80q0-26 48-26t48 26q0 16-48 16T2 80z" fill="#b9b2c4"/><ellipse cx="50" cy="76" rx="37" ry="13" fill="#57b45a"/><path d="M50 63v26" stroke="#fff" stroke-width="2"/><ellipse cx="50" cy="76" rx="8" ry="4" fill="none" stroke="#fff" stroke-width="2"/>',
  '<path d="M0 80V58q0-20 50-20t50 20v22q0 16-50 16T0 80z" fill="#e0452f"/><path d="M0 66q50 24 100 0v6q-50 24-100 0z" fill="#fffaf0"/><ellipse cx="50" cy="60" rx="41" ry="15" fill="#8e8798"/><ellipse cx="50" cy="62" rx="32" ry="10" fill="#57b45a"/><path d="M50 52v20" stroke="#fff" stroke-width="2"/><ellipse cx="50" cy="62" rx="7" ry="3" fill="none" stroke="#fff" stroke-width="2"/>',
  '<path d="M0 80V58q0-20 50-20t50 20v22q0 16-50 16T0 80z" fill="#e0452f"/><path d="M0 66q50 24 100 0v6q-50 24-100 0z" fill="#fffaf0"/><ellipse cx="50" cy="60" rx="41" ry="15" fill="#ffd766"/><ellipse cx="50" cy="62" rx="32" ry="10" fill="#57b45a"/><path d="M50 52v20" stroke="#fff" stroke-width="2"/><ellipse cx="50" cy="62" rx="7" ry="3" fill="none" stroke="#fff" stroke-width="2"/><path d="M10 48V8M90 48V8" stroke="#5a6178" stroke-width="4"/><path d="M1 2h18v9H1zM81 2h18v9H81z" fill="#fff6c2" stroke="#5a6178" stroke-width="2"/><path d="M50 38V14" stroke="#5a6178" stroke-width="3"/><path d="M50 14h20l-5 6 5 6H50z" fill="#ffc928"/>'];
function stadArt() { return '<svg viewBox="0 0 100 102" fill="#1b1740">' + STAD[Math.min(4, Math.floor(G.stad / G.goal * 4))] + '</svg>'; }
function art(a, lvl, color) {
  var x = '';
  if (color) for (var i = 0; i < lvl; i++) x += '<path d="M' + (4 + i * 13) + ' 102V70" stroke="#5a3a24" stroke-width="2.500"/><path d="M' + (4 + i * 13) + ' 70h12l-4 5 4 5h-12z" fill="' + color + '" stroke="#fff" stroke-width="1"/>';
  if (lvl === MAXL) x += '<path d="M50-34l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffc928" stroke="#fff" stroke-width="2"/>';
  return '<svg viewBox="-2 0 104 102" fill="#1b1740">' + ART[a] + x + '</svg>';
}

/* ---------- stanje i pravila ---------- */
var G, els = [];
function cost(i) { return Math.max(1, Math.ceil(P[i].p / 2) - (pal(i) >= 0 ? 1 : 0) - (news().b || 0)); }
function lvl(i) { return G.own[i] ? G.own[i].l : 0; }
function fname(i) { return P[i] ? P[i].n : SPEC[i].n.replace('-', ''); }
function zad(m) { return 'Tvoj zadatak: ' + m[0].charAt(0).toLowerCase() + m[0].slice(1) + '.'; }
function owner(i) { return G.own[i] ? G.own[i].o : -1; }
function pal(i) { var o = G.own[i]; return o && o.o2 !== undefined ? o.o2 : -1; }     // ortak
function has(k, i) { return owner(i) === k || pal(i) === k; }
function mine(k) { return Object.keys(G.own).map(Number).filter(function (i) { return has(k, i); }); }
function shut(i) { return G.broken === i; }
function full(i) { var s = P[i].s, o = owner(i); return o >= 0 && [o, pal(i)].some(function (k) { return k >= 0 && Object.keys(P).every(function (j) { return P[j].s !== s || has(k, +j); }); }); }
function rent(i, l) { return (SETS[P[i].s].r * (l || lvl(i)) * (!l && full(i) ? 2 : 1) + (!l && pal(i) >= 0 ? 1 : 0)) * (l ? 1 : newsMul(i)); }
/* Gradske vesti: menjaju pravila na jedan krug */
var NEWS = [
  { t: 'Noć muzeja', d: 'Tesla, Planetarijum i Narodni muzej naplaćuju duplo.', on: [13, 14, 18], m: 2 },
  { t: 'Veče u centru', d: 'Skadarlija, Knez Mihailova i pozorište naplaćuju duplo.', on: [6, 7, 16], m: 2 },
  { t: 'Prvi topao dan', d: 'Banjička šuma, Košutnjak, Ada i Zemun naplaćuju duplo.', on: [1, 3, 4, 9], m: 2 },
  { t: 'Dan otvorenih vrata', d: 'Kalemegdan, Avala i Most na Adi danas ne naplaćuju.', on: [21, 22, 23], m: 0 },
  { t: 'Školski izlet', d: 'Zoo-vrt, Avala i Kalemegdan naplaćuju duplo.', on: [11, 22, 23], m: 2 },
  { t: 'Majstori na popustu', d: 'Gradnja ovog kruga košta 2 novčića manje.', b: 2 },
  { t: 'Traže se radnici', d: 'Posao ovog kruga plaća duplo.', j: 2 },
  { t: 'Beogradski maraton', d: 'Ceo grad trči! Svako odmah dobija 2 novčića.', all: 2 },
  { t: 'Tramvaji voze brže', d: 'Ko prođe Slaviju, dobija duplo.', s: 2 }
];
function news() { return G.news === undefined || G.news < 0 ? {} : NEWS[G.news]; }
function newsMul(i) { var n = news(); return n.on && n.on.indexOf(i) >= 0 ? n.m : 1; }
function worth(k) { return mine(k).reduce(function (a, i) { var v = P[i].p + Math.ceil(P[i].p / 2) * (lvl(i) - 1); return a + (pal(i) >= 0 ? Math.ceil(v / 2) : v); }, G.p[k].money); }
function col(k) { return E.CH[G.p[k].ch].c; }
function xy(i) { var c = i <= 8 ? i : i <= 12 ? 8 : i <= 20 ? 20 - i : 0, r = i <= 8 ? 4 : i <= 12 ? 12 - i : i <= 20 ? 0 : i - 20; return [c * 177.8, r * 140]; }
function buildable(k) { return mine(k).filter(function (i) { return lvl(i) < MAXL && G.broken !== i && G.p[k].money >= cost(i); }); }

/* ---------- prikaz ---------- */
function board() {
  $('#app').className = 'grad'; $('#tokens').innerHTML = '';
  var h = '<div class="pan"><svg width="1244" height="420"><path d="M0 112q160-70 330-22t330-14 330 4 254-22v362H0z" fill="#8cc97e"/><path d="M0 168q300-40 640-4t604-10v266H0z" fill="#74b86d"/><path d="M0 282q180-22 400-6t420-4 424-6v72q-220 12-420 2t-430 8-394 0z" fill="#2f9bc8"/><path d="M60 306h60M300 318h80M560 304h50M820 322h70M1080 300h60" stroke="#8ed4ee" stroke-width="4" stroke-linecap="round"/><path d="M0 338q200 14 420 0t420 4 404-6v84H0z" fill="#93cf86"/><path d="M0 172h1244" stroke="#d9d2c0" stroke-width="12"/><path d="M0 172h1244" stroke="#8a8494" stroke-width="2"/></svg>' +
    '<div class="amb tram" style="top:146px"><svg width="96" height="32"><rect y="3" width="46" height="23" rx="5" fill="#d8262f"/><rect x="50" y="3" width="46" height="23" rx="5" fill="#d8262f"/><path d="M5 8h10v9H5zM18 8h10v9H18zM31 8h10v9H31zM55 8h10v9H55zM68 8h10v9H68zM81 8h10v9H81z" fill="#fff3d1"/><path d="M8 28h8M32 28h8M58 28h8M82 28h8" stroke="#1b1740" stroke-width="5"/></svg></div>' +
    '<div class="amb boat" style="top:284px"><svg width="110" height="46"><path d="M0 24h110l-14 20H14z" fill="#fff"/><path d="M18 24V10h62v14z" fill="#ffc928"/><path d="M26 14h9v6h-9zM41 14h9v6h-9zM56 14h9v6h-9z" fill="#2463b8"/></svg></div>' +
    Object.keys(P).map(function (i) { return '<div class="lot" data-i="' + i + '" style="left:' + (P[i].x - 60) + 'px;top:' + (P[i].y - 120) + 'px;z-index:' + (P[i].y > 300 ? 3 : 1) + '"></div>'; }).join('') + '<div class="lot" data-i="s" style="left:415px;top:296px;width:135px;height:135px;z-index:4"></div><div class="dusk"></div><div class="news"></div></div>';
  for (var i = 0; i < N; i++) { var q = xy(i); h += '<div class="tile' + (SPEC[i] ? ' sp' : '') + '" data-t="' + i + '" style="left:' + q[0] + 'px;top:' + q[1] + 'px"></div>'; }
  $('#art').innerHTML = h;
  for (i = 0; i < N; i++) tile(i);
  Object.keys(P).forEach(function (j) { lot(+j); }); stad();
  els = G.p.map(function (p) { var e = document.createElement('div'); e.className = 'tok'; e.innerHTML = '<div>' + E.face(p.ch) + '</div>'; $('#tokens').appendChild(e); return e; });
  place();
}
function tile(i) {
  var e = $('[data-t="' + i + '"]'), s = SPEC[i];
  if (s) { e.innerHTML = '<div style="background:' + s.c + ';border-color:' + s.c + '"><div class="nm d">' + s.n.replace('-', '&shy;') + (i === 8 ? '<small>U kasi: ' + G.pot + '</small>' : '<small>' + s.t + '</small>') + '</div><div class="em">' + s.e + '</div></div>'; return; }
  var p = P[i], o = owner(i);
  e.innerHTML = '<div style="' + (o >= 0 ? 'border-color:' + col(o) + (pal(i) >= 0 ? ' ' + col(pal(i)) + ' ' + col(pal(i)) + ' ' + col(o) : '') + ';background:#fff' : '') + '"><div class="band" style="background:' + SETS[p.s].c + '"><span>' + (o >= 0 ? '★'.repeat(lvl(i)) : 'Cena') + '</span><span>' + COIN + (o >= 0 ? rent(i) : p.p) + '</span></div><div class="nm">' + p.n + '</div><div class="im pht" style="background-image:url(foto-' + p.a + '.jpg)' + (G.broken === i ? ';filter:grayscale(1)' : '') + '"></div>' + (G.broken === i ? '<div class="brk">Kvar</div>' : '') + '</div>';
}
function lot(i, fresh) {
  var e = $('.lot[data-i="' + i + '"]'), o = owner(i), k = [0, .74, .88, 1][lvl(i)];
  e.innerHTML = o < 0 ? '<svg viewBox="0 0 120 120"><ellipse cx="60" cy="110" rx="46" ry="10" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 7" opacity=".75"/></svg>' : '<div style="transform:scale(' + k + ');transform-origin:50% 100%;height:100%">' + art(P[i].a, lvl(i), col(o)) + '</div>';
  e.classList.remove('new'); if (fresh) { void e.offsetWidth; e.classList.add('new'); }
}
function stad(fresh) { var e = $('.lot[data-i="s"]'); e.innerHTML = stadArt(); e.classList.remove('new'); if (fresh) { void e.offsetWidth; e.classList.add('new'); } }
function refresh() { for (var i = 0; i < N; i++) tile(i); }
function place() {
  G.p.forEach(function (p, i) {
    var same = G.p.filter(function (q) { return q.pos === p.pos; }), k = same.indexOf(p), n = same.length, q = xy(p.pos);
    els[i].style.transform = 'translate(' + (q[0] + 142 - k * (n > 4 ? 22 : 30)) + 'px,' + (q[1] + 134 - (k % 2) * 6) + 'px)';
    els[i].style.zIndex = i === G.turn ? 20 : 10 - k; els[i].classList.toggle('me', i === G.turn);
  });
}
function hud() {
  $('#hud').innerHTML = '<div class="chips">' + G.p.map(function (p, i) { return '<div class="chip' + (i === G.turn ? ' on' : '') + '" style="border-bottom:.3rem solid ' + col(i) + '">' + E.face(p.ch) + '<div><b>' + esc(p.name) + '</b><span>' + COIN + p.money + '</span></div></div>'; }).join('') + '</div><div class="round d">Stadion ' + (G.stad >= G.goal ? 'je gotov!' : G.stad + '/' + G.goal) + ' &nbsp; Krug ' + Math.min(G.round, G.rounds) + ' od ' + G.rounds + '</div>';
  var t = (G.round - 1) / Math.max(1, G.rounds - 1);     // tokom partije pada veče
  $('.pan').style.background = t < .5 ? '#9fdcf2' : t < .8 ? '#ffc27a' : '#5b4a9c'; $('.dusk').style.opacity = t < .5 ? 0 : t < .8 ? .1 : .3;
}
function camera(instant) { if (G) E.fit(xy(G.p[G.turn].pos)[0] + 89, instant); }
function hit(i) { var e = $('[data-t="' + i + '"]'); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }

/* ---------- novac ---------- */
function spot(k) {     // -1 banka, -2 kasa
  var e = k >= 0 ? $$('.chip')[k] : k === -2 ? $('[data-t="8"]') : $('.pan'), b = e.getBoundingClientRect();
  return [Math.max(10, Math.min(innerWidth - 40, b.left + b.width / 2)), Math.max(10, Math.min(innerHeight - 40, b.top + b.height / 2))];
}
async function pay(from, to, n) {     // vraća koliko je zaista plaćeno; niko ne ide u minus
  if (from >= 0) n = Math.min(n, G.p[from].money); else if (from === -2) n = G.pot;
  if (n <= 0) return 0;
  E.hide(); var a = spot(from), b = spot(to), c = Math.min(n, 9), up = Math.min(a[1], b[1]) - innerHeight * .08;
  for (var i = 0; i < c; i++) (function (i) {
    var e = document.createElement('div'); e.className = 'fly'; e.innerHTML = COIN; document.body.appendChild(e);
    var t = function (x, y) { return 'translate(' + x + 'px,' + y + 'px)'; };
    e.animate([{ transform: t(a[0], a[1]) }, { transform: t((a[0] + b[0]) / 2 + i * 5, up), offset: .5 }, { transform: t(b[0], b[1]) }], { duration: 750, delay: i * 70, fill: 'both', easing: 'ease-in-out' });
    setTimeout(function () { e.remove(); E.tone(900 + i * 60, .09, 'square', 0, .05); }, 760 + i * 70);
  })(i);
  await sleep(820 + c * 70);
  if (from >= 0) G.p[from].money -= n; else if (from === -2) G.pot = 0;
  if (to >= 0) G.p[to].money += n; else if (to === -2) G.pot += n;
  hud(); tile(8); return n;
}

/* ---------- ekrani ---------- */
function deed(head, color, body, btns, say) { if (say) GLAS.next(say); return E.ask('<div class="scr"><div class="deed pop"><div class="hd d" style="background:' + color + '">' + head + '</div>' + body, btns, VEIL); }
function info(i) { return '<div class="bd"><div class="ph" style="background-image:url(foto-' + P[i].a + '.jpg)"></div><div>' + P[i].f + '<br><br>Boja: <b>' + SETS[P[i].s].n + '</b><br>Ulaznica: ' + [1, 2, 3].map(function (l) { return COIN + rent(i, l); }).join(' ') + '</div></div>'; }
function who(i) { return esc(G.p[owner(i)].name) + (pal(i) >= 0 ? ' i ' + esc(G.p[pal(i)].name) : ''); }
async function person(title, sub, list, no) {     // izbor igrača, vraća njegov broj ili -1
  E.show('<div class="scr"><div class="deed pop"><div class="hd d" style="background:#17324f">' + title + '</div><p class="lead">' + sub + '</p><div class="row ppl">' + list.map(function (k) { return '<button class="b">' + E.face(G.p[k].ch) + esc(G.p[k].name) + '</button>'; }).join('') + '</div>' + (no ? '<div class="row"><button class="b">' + no + '</button></div>' : '') + '</div></div>', VEIL);
  var a = await E.clicked($$('#ov .b')); E.hide(); return a < list.length ? list[a] : -1;
}
function others(k) { return G.p.map(function (_, i) { return i; }).filter(function (i) { return i !== k; }); }
function team(t, say) { G.coop++; if (t) E.toast(t, 2400, say); }
async function breathe(k) {     // Stani, udahni, reci: baš u trenutku kad zaboli
  GLAS.next(['Udahni… i izdahni. Kad izdahneš, reci naglas kako se osećaš.']);
  E.show('<div class="scr"><div class="lung"></div><h2 id="br">Udahni…</h2><p class="lead">Kad izdahneš, reci naglas kako se osećaš.</p></div>', '#23506b');
  for (var i = 0; i < 2; i++) { $('#br').textContent = 'Udahni…'; $('.lung').className = 'lung in'; E.tone(330, 1.2, 'sine', 0, .05); await sleep(3200); $('#br').textContent = 'Izdahni…'; $('.lung').className = 'lung'; E.tone(247, 1.2, 'sine', 0, .05); await sleep(3200); }
  E.hide();
}
async function choose(title, list, back) {
  GLAS.next([title]);
  E.show('<div class="scr"><h2>' + title + '</h2><div class="props">' + list.map(function (i) { var o = owner(i); return '<button class="b" style="border-color:' + SETS[P[i].s].c + '"><div class="ph" style="background-image:url(foto-' + P[i].a + '.jpg)"></div>' + P[i].n + '<small>' + (o >= 0 ? who(i) + ', ulaznica ' + rent(i) : 'Cena ' + P[i].p) + '</small></button>'; }).join('') + '</div>' + (back ? '<div class="row"><button class="b">' + back + '</button></div>' : '') + '</div>', '#17324f');
  var k = await E.clicked($$('#ov .b')); E.hide(); return k < list.length ? list[k] : -1;
}
async function job(p, t, why) {
  var T = E.TYPES[t];
  await E.ask('<div class="scr"><div class="big-ic pop">' + T.i + '</div><h1>' + T.n + '</h1><p class="lead">' + T.d + '</p><p class="lead">' + esc(p.name) + ': ' + why + '</p>', ['Kreni'], T.c);
  var r = await E.GAMES[t](p); if (r.ok) E.burst('conf', 60);
  p.jobs[r.ok ? 0 : 1]++;
  var hl = r.ok ? pick(['Bravo!', 'Sjajno!', 'Majstorski!']) : r.late ? 'Vreme je isteklo!' : 'Ovog puta ne!'; GLAS.next([hl].concat(r.say || [r.info]));
  await E.ask('<div class="scr"><h1 class="pop">' + hl + '</h1><p class="lead">' + esc(r.info || '') + '</p>', ['Dalje'], r.ok ? '#1f7a52' : '#7a4247');
  E.hide(); return r.ok;
}
function anyJob() { return pick(Object.keys(JOBS).filter(function (t) { return t !== 'act' && t !== 'guide'; })); }

/* ---------- potezi na poljima ---------- */
async function buy(k, i, q) {
  await pay(k, -1, q === undefined ? P[i].p : Math.ceil(P[i].p / 2)); G.own[i] = { o: k, l: 1 }; if (q !== undefined) G.own[i].o2 = q; lot(i, true); refresh(); hit(i); sfx.ok(); await sleep(900);
  if (full(i)) { E.burst('conf', 110); sfx.win(); E.toast('Komplet „' + SETS[P[i].s].n + '“! Dupla ulaznica!', 2800); await sleep(1500); }
}
async function build(k, i, free) {
  if (!free) await pay(k, -1, cost(i));
  G.own[i].l++; lot(i, true); refresh(); hit(i); sfx.zip(); if (lvl(i) === MAXL) { E.burst('conf', 80); E.toast(P[i].n + ': najviši nivo!', 0, 'Najviši nivo!'); } await sleep(1000);
}
async function property(k, i) {
  var p = G.p[k], o = owner(i), T = P[i], c = SETS[T.s].c, r;
  if (o < 0) {
    if (p.money < T.p && !(p.money >= Math.ceil(T.p / 2) && others(k).some(function (q) { return G.p[q].money >= Math.ceil(T.p / 2); }))) {
      r = await deed(T.n, c, info(i) + '<p class="lead">Fali ti ' + COIN + (T.p - p.money) + '. Mini-igra donosi ' + COIN + JOB + '.</p>', ['Zaradi', 'Ne sad'], [T.f]); E.hide();
      if (r === 1) return;
      if (await job(p, anyJob(), 'za uspeh dobijaš ' + JOB + ' novčića.')) await pay(-1, k, JOB);
      if (p.money < T.p) { E.toast('Ovog puta nema dovoljno novčića.'); await sleep(1200); return; }
    }
    var half = Math.ceil(T.p / 2), can = others(k).filter(function (q) { return G.p[q].money >= half; });
    r = await deed(T.n, c, info(i) + '<p class="lead">Imaš ' + COIN + p.money + '.' + (can.length ? ' U pola je jeftinije, a zajedničko mesto naplaćuje 1 više.' : '') + '</p>', [p.money >= T.p ? 'Kupi za ' + T.p : '', can.length ? 'U pola za ' + half : '', 'Ne sad'], [T.f]); E.hide();
    if (r === 0) await buy(k, i);
    if (r === 1) {
      var q = await person('S kim deliš?', T.n + ' biće vaše zajedničko mesto. Ulaznice delite.', can, 'Ipak ne'); if (q < 0) return property(k, i);
      r = await deed('Pita se ' + esc(G.p[q].name), col(q), '<p class="lead">' + esc(p.name) + ' te zove u ortake: ' + T.n + ' za po ' + COIN + half + '.</p>', ['Može!', 'Ne ovog puta'], [G.p[q].name + ', da li želiš da budeš ortak?']); E.hide();
      if (r) return property(k, i);
      await pay(q, -1, half); await buy(k, i, q); team('Ortaci! ' + T.n + ' je vaše.', 'Ortaci! Mesto je vaše.'); await sleep(1200);
    }
  } else if (has(k, i)) {
    if (G.broken === i) return repair(k);
    if (!shut(i)) { E.toast('Tvoje mesto! Posetioci plaćaju.'); await pay(-1, k, rent(i)); }
    if (lvl(i) < MAXL && p.money >= cost(i)) {
      r = await deed(T.n, c, info(i) + '<p class="lead">Podigni na nivo ' + (lvl(i) + 1) + '? Ulaznica raste.</p>', ['Gradi za ' + cost(i), 'Ne sad'], [T.f]); E.hide(); if (r === 0) await build(k, i);
    }
  } else if (G.broken === i) { return repair(k);
  } else {
    r = rent(i); if (!r) { E.toast('Danas je ulaz besplatan!'); return sleep(1300); }
    var z = await deed(T.n, col(o), info(i) + '<p class="lead">Vlasnik: ' + who(i) + '. Ulaznica je ' + COIN + r + '.</p>', ['Plati ' + r, r >= 3 ? 'Udahni, pa plati ' + (r - 1) : '', r >= 3 ? 'Izazov za pola cene' : '', p.ch === 1 && p.moc ? 'Moć pande: ulaz je besplatan' : ''], [T.f]); E.hide();
    if (z === 3) { p.moc = 0; sfx.ok(); E.toast('Panda prolazi besplatno!'); return sleep(1300); }
    if (z === 1) { await breathe(k); r--; }
    if (z === 2) r = await job(p, anyJob(), 'uspeh je pola cene, a promašaj košta 1 novčić više.') ? Math.ceil(r / 2) : r + 1;
    var t2 = pal(i), paid = await pay(k, o, t2 >= 0 ? Math.ceil(r / 2) : r); if (t2 >= 0) paid += await pay(k, t2, Math.floor(r / 2)); sfx.hop(3);
    if (paid < r) { E.toast('Nema više novčića. Ostatak je oprošten!'); await sleep(1500); }
  }
}
async function trust(k) {     // igra poverenja: poslato se utrostruči, a drugi odlučuje koliko vraća
  var o = others(k), m = Math.min(3, G.p[k].money); if (!o.length || !m) return;
  sfx.zip();
  var r = await deed('Dupla! Prilika za poverenje', '#5b3ea6', '<div class="big-ic">🤝</div><p class="lead">Pošalji nekome novčiće. Usput se <b>utrostruče</b>, a on sam odlučuje koliko ti vraća.</p>', [m > 2 ? 'Šaljem 3' : '', m > 1 ? 'Šaljem 2' : '', 'Šaljem 1', 'Ne ovog puta'], ['Dupla! Prilika za poverenje. Pošalji nekome novčiće. Usput se utrostruče, a on sam odlučuje koliko ti vraća.']); E.hide();
  if (r === 3) return; var n = 3 - r, q = o.length > 1 ? await person('Kome veruješ?', 'Dobiće ' + COIN + n * 3 + '.', o) : o[0];
  await pay(k, -1, n); await pay(-1, q, n * 3);
  var back = [Math.ceil(n * 1.5), n * 2, n, 0], z = await deed('Odlučuje ' + esc(G.p[q].name), col(q), '<p class="lead">' + esc(G.p[k].name) + ' ti šalje ' + COIN + n + ', a stiglo je ' + COIN + n * 3 + '.<br>Koliko vraćaš? Možda ćeš i ti uskoro tražiti poverenje.</p>', ['Pola: ' + back[0], 'Više: ' + back[1], 'Koliko je i dato: ' + n, 'Ništa'], ['Odlučuje ' + G.p[q].name + '.', 'Stiglo ti je ' + n * 3 + ' novčića. Koliko vraćaš?']); E.hide();
  await pay(q, k, back[z]); if (z < 2) { G.p[q].pov = 1; G.p[k].pov = 1; } if (z < 2) team('Poverenje se isplatilo oboma!'); else E.toast(z === 2 ? 'Vraćeno je koliko je i dato.' : 'Ništa nije vraćeno. To se pamti.'); await sleep(1500);
}
/* ---------- zajedničke stvari ---------- */
async function repair(k) {
  var i = G.broken, full3 = lvl(i) >= MAXL, r = await deed('Kvar: ' + P[i].n, '#7a4247', info(i) + '<p class="lead">Mesto je zatvoreno dok se ne popravi. Nije važno ko je kriv. Ako svako da ' + COIN + '1, biće ' + (full3 ? 'opet otvoreno, a svako dobija ' + COIN + '2.' : 'bolje nego pre: viši nivo!') + '</p>', ['Popravljamo zajedno', 'Ne sad'], ['Kvar! Mesto je zatvoreno dok se ne popravi. Nije važno ko je kriv. ' + (full3 ? 'Ako svako da jedan novčić, biće opet otvoreno.' : 'Ako svako da jedan novčić, biće bolje nego pre.')]); E.hide();
  if (r) return;
  for (var j = 0; j < G.p.length; j++) await pay(j, -1, 1);
  G.broken = -1; if (!full3) G.own[i].l++; lot(i, true); refresh(); hit(i); sfx.ok(); E.burst('conf', 70); team(full3 ? 'Popravljeno!' : 'Bolje nego pre kvara!'); await sleep(1500);
  if (full3) for (j = 0; j < G.p.length; j++) await pay(-1, j, 2);
}
async function give(k) {
  var left = G.goal - G.stad, o = [1, 2, 3].map(function (n) { return n <= left && G.p[k].money >= n ? 'Dajem ' + n : ''; });
  var r = await deed('Porodični stadion', '#e0452f', '<div class="bd">' + stadArt() + '<div>Gradite ga svi zajedno. Kad ga završite, <b>svako dobija ' + COIN + '8</b>.<br><br>Skupljeno: <b>' + G.stad + ' od ' + G.goal + '</b></div></div>', o.concat('Ne sad'), ['Porodični stadion. Sakupljeno je ' + G.stad + ' od ' + G.goal + '.||Porodični stadion.']); E.hide();
  if (r === 3) return false;
  await pay(k, -1, r + 1); G.stad += r + 1; G.p[k].gave += r + 1; G.coop++; stad(true); hud(); sfx.ok(); await sleep(900);
  if (G.stad >= G.goal) {
    sfx.win(); E.burst('conf', 170);
    await E.ask('<div class="scr"><div class="bigart pop">' + stadArt() + '</div><h1>Stadion je gotov!</h1><p class="lead">Sagradili ste ga zajedno. Svako dobija ' + COIN + '8.</p>', ['Ole!'], '#1f7a52'); E.hide();
    for (var i = 0; i < G.p.length; i++) await pay(-1, i, 8);
  }
  return true;
}
async function duty(k) {     // odložena obaveza prekida svaki sledeći potez
  var p = G.p[k];
  var r = await deed('Stop! Obaveza te čeka', '#8a5a00', '<div class="big-ic">⏰</div><p class="lead">' + esc(p.name) + ', odložena obaveza ti prekida igru.<br>Uradi je sad i mirno igraj dalje, ili plati ' + COIN + '1 da sačeka još jedan krug.</p>', ['Radim sad', 'Još malo…'], ['Stop! Obaveza te čeka. Uradi je sad i mirno igraj dalje, ili plati jedan novčić da sačeka još jedan krug.']); E.hide();
  if (r) { await pay(k, -2, 1); return; }
  p.duty = 0; var ok = await job(p, anyJob(), 'završi obavezu.'); await pay(-1, k, ok ? 3 : 1); E.toast('Gotovo! Sad te niko ne prekida.'); await sleep(1200);
}
var CARDS = [
  ['Rođendan!', 'Svako ti daje po 1 novčić.', async function (k) { for (var i = 0; i < G.p.length; i++) if (i !== k) await pay(i, k, 1); }],
  ['Prvo obaveze?', '', async function (k) {
    var r = await deed('Stigla je obaveza', '#8a5a00', '<div class="big-ic">🎒</div><p class="lead">Odmah: mini-igra i do ' + COIN + '7.<br>Kasnije: vredi manje i prekida te na početku svakog poteza.</p>', ['Odmah', 'Kasnije…'], ['Stigla je obaveza. Uradi je odmah i dobijaš do 7 novčića. Ako je ostaviš za kasnije, vredi manje i prekida te na početku svakog poteza.']); E.hide();
    if (r) { G.p[k].duty = 1; E.toast('Dobro… ali vratiće se.'); return sleep(1300); }
    await pay(-1, k, await job(G.p[k], anyJob(), 'prvo obaveza, pa igra!') ? 7 : 3);
  }],
  ['Košava lupa po gradu!', 'Jedno mesto se pokvarilo. Zatvoreno je dok ga ne popravite.', async function (k) { var l = Object.keys(G.own).map(Number); if (!l.length || G.broken >= 0) return pay(-1, k, 3); G.broken = pick(l); refresh(); hit(G.broken); sfx.no(); await sleep(1100); await repair(k); }],
  ['Ko stoji sa strane?', '', async function (k) { var o = others(k); if (!o.length) return pay(-1, k, 3); var q = await person('Ko stoji sa strane?', 'Pozovi nekoga u tim. Oboje dobijate ' + COIN + '4.', o); team('Dobrodošao u tim, ' + G.p[q].name + '!', 'Dobro došli u tim!'); await pay(-1, k, 4); await pay(-1, q, 4); }],
  ['Tajni signal', 'Izaberi saigrača i za 20 sekundi smislite svoj pozdrav rukama. Pokažite ga svima!', 4, 1],
  ['Isti broj', 'Ti i neko od igrača na „tri“ pokažete prstima broj od 1 do 5. Bez dogovora, imate tri pokušaja da bude isti.', 5, 1],
  ['Ogledalo', 'Izaberi saigrača. Kreći se polako 20 sekundi, a on te prati kao ogledalo.', 4, 1],
  ['Košava!', 'Vetar te nosi 3 polja napred.', async function (k) { await walk(k, 3); await land(k); }],
  ['Zaboravljen kišobran', 'Vraćaš se 2 polja nazad.', async function (k) { await walk(k, -2); await land(k); }],
  ['Izgubljen novčanik', 'Vraćaš ga vlasniku i dobijaš nagradu: 5 novčića.', function (k) { return pay(-1, k, 5); }],
  ['Muja je gladan', 'Kupuješ aligatoru ručak: 2 novčića idu u gradsku kasu.', function (k) { return pay(k, -2, 2); }],
  ['Pljeskavice za sve', 'Častiš! 3 novčića idu u gradsku kasu.', function (k) { return pay(k, -2, 3); }],
  ['Gradska nagrada', 'Jedno tvoje mesto raste besplatno.', async function (k) { var l = mine(k).filter(function (i) { return lvl(i) < MAXL; }); if (!l.length) return pay(-1, k, 4); await build(k, await choose('Koje mesto raste?', l), true); }],
  ['Pogrešan tramvaj', 'Menjaš mesto na tabli sa slučajnim igračem.', async function (k) { var o = G.p[pick(others(k))]; if (!o) return; var t = o.pos; o.pos = G.p[k].pos; G.p[k].pos = t; sfx.zip(); place(); camera(); await sleep(900); }],
  ['Ulični svirač', 'Otpevaj deo pesme na koju se igra. Porodica ocenjuje!', 5], ['Imitator', 'Oponašaj nekog iz porodice. Ako pogode koga, zarađuješ.', 5],
  ['Kip na trgu', 'Stoj kao spomenik i ne smej se 15 sekundi, dok te ostali zasmejavaju.', 5], ['Brzalica', 'Izgovori tri puta brzo: „Riba ribi grize rep“.', 4],
  ['Pohvala', 'Reci svakom igraču po jednu lepu stvar.', 4], ['Žongler', 'Baci i uhvati jastuk pet puta zaredom.', 4]
];
async function surprise(k) {
  var c = E.draw('gradkarte2', CARDS), n = typeof c[2] === 'number' ? c[2] : 0; sfx.zip();
  if (c[3] && G.p.length < 2) return pay(-1, k, 3);
  if (!c[1]) return c[2](k);
  var r = await deed(c[0], '#6a3fb0', '<div class="big-ic">🎁</div><p class="lead">' + c[1] + (n ? '<br>Nagrada' + (c[3] ? ' za oboje' : '') + ': ' + COIN + n : '') + '</p>', n ? ['Uspelo je!', 'Nije uspelo'] : ['Važi'], [TEKST.karta(c)]); E.hide();
  if (!n) await c[2](k); else if (r === 0) {
    sfx.ok(); if (!c[3]) return pay(-1, k, n);
    var q = G.p.length > 2 ? await person('Ko je bio saigrač?', 'Nagradu dobijate oboje.', others(k)) : others(k)[0]; team(); await pay(-1, k, n); await pay(-1, q, n);
  }
}
async function land(k) {
  var i = G.p[k].pos, p = G.p[k], r; hit(i);
  if (P[i]) return property(k, i);
  if (i === 5 || i === 15) return surprise(k);
  if (i === 2 || i === 10 || i === 17) {
    if (G.p.length < 2) return pay(-1, k, await job(p, anyJob(), 'uspeh donosi ' + JOB + ' novčića.') ? JOB : 1);
    var o = E.shuffle(['signali', 'toranj', 'znamo', 'misao', 'reci', 'slika']).slice(0, 3);
    r = await deed('Koji posao vodiš?', '#0d7a72', '<div class="big-ic">💼</div><p class="lead">Posao radite svi zajedno. Uspeh: ti dobijaš ' + COIN + JOB + ', a ostali po ' + COIN + '3.</p>', o.map(function (t) { return SVET.M[t].i + ' ' + SVET.M[t].n; }), ['Koji posao vodiš? Posao radite svi zajedno.']);
    var ok = await SVET.run(o[r], { p: G.p, k: k, h: false });
    await E.ask('<div class="scr"><h1 class="pop">' + (ok ? 'Kakav tim!' : 'Nije uspelo.') + '</h1><p class="lead">' + (ok ? 'Svi zarađuju.' : 'Šta biste sledeći put uradili drugačije?') + '</p>', ['Dalje'], ok ? '#1f7a52' : '#7a4247'); E.hide();
    if (!ok) return pay(-1, k, 1);
    team(); for (var j = 0; j < G.p.length; j++) await pay(-1, j, (j === k ? JOB : 3) * (news().j || 1)); p.vodio = (p.vodio || 0) + 1; return;
  }
  if (i === 8) { if (!G.pot) { E.toast('Gradska kasa je prazna.'); return sleep(1300); } E.toast('Sve iz kase je tvoje!'); sfx.win(); return pay(-2, k, G.pot); }
  if (i === 12) {
    await deed('Gužva na Gazeli', '#4a4a5e', '<div class="big-ic">🚦</div><p class="lead">Baci 4 ili više i prolaziš. U suprotnom plaćaš ' + COIN + '2 u gradsku kasu.</p>', ['Baci'], ['Gužva na Gazeli. Baci 4 ili više i prolaziš. U suprotnom plaćaš 2 novčića u gradsku kasu.']); E.hide();
    if (await E.rollDice() >= 4) { E.toast('Zeleni talas! Prolaziš.'); sfx.ok(); return sleep(1200); }
    sfx.no(); return pay(k, -2, 2);
  }
  if (i === 20) {
    var go = await choose('Taksi! Kuda voziš?', Object.keys(P).map(Number), 'Ostajem ovde'); if (go < 0) return;
    GLAS.toast(fname(go)); if (go < 20) { E.toast('Usput prolaziš Slaviju.'); await pay(-1, k, PASS); }
    p.pos = go; sfx.zip(); place(); camera(); await sleep(800); return land(k);
  }
}
async function walk(k, n) {
  var p = G.p[k], d = n < 0 ? -1 : 1, e = els[k];
  for (var i = 0; i < Math.abs(n); i++) {
    p.pos = (p.pos + d + N) % N; e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); place(); camera(); sfx.hop(i); await sleep(300);
    if (d > 0 && p.pos === 0) { p.moc = 1; await pay(-1, k, PASS * (news().s || 1)); E.toast('Slavija! Moć lika je ponovo puna.'); }
  }
  e.classList.remove('hop');
}
async function trade(k) {
  var p = G.p[k], i = await choose('Koje mesto želiš?', Object.keys(G.own).map(Number).filter(function (j) { return !has(k, j) && pal(j) < 0; }), 'Odustani'); if (i < 0) return;
  var o = owner(i), v = P[i].p + cost(i) * (lvl(i) - 1) + 2, my = mine(k).filter(function (j) { return pal(j) < 0; }), give = -1;
  var r = await deed('Šta nudiš?', SETS[P[i].s].c, '<p class="lead">Za ' + P[i].n + ', vlasnik je ' + esc(G.p[o].name) + '.</p>', [my.length ? 'Moje mesto' : '', p.money >= v ? v + ' novčića' : '', 'Odustani'], ['Šta nudiš?']); E.hide();
  if (r === 2) return;
  if (r === 0) { give = await choose('Koje svoje mesto daješ?', my, 'Odustani'); if (give < 0) return; }
  r = await deed('Pita se ' + esc(G.p[o].name), col(o), '<p class="lead">' + esc(p.name) + ' nudi <b>' + (give >= 0 ? P[give].n : v + ' novčića') + '</b> za <b>' + P[i].n + '</b>. Odlučuje samo vlasnik.</p>', ['Prihvatam', 'Ne dam'], [G.p[o].name + ', da li prihvataš razmenu?']); E.hide();
  if (r === 1) { sfx.no(); E.toast('Dogovor je propao.'); return sleep(1200); }
  if (give >= 0) G.own[give].o = o; else await pay(k, o, v);
  G.own[i].o = k; lot(i, true); if (give >= 0) lot(give, true); refresh(); sfx.ok(); E.toast('Dogovoreno!'); await sleep(1300);
}

/* ---------- tok partije ---------- */
/* ---------- zadaci ---------- */
var colors = function (k) { var s = {}; mine(k).forEach(function (i) { s[P[i].s] = 1; }); return Object.keys(s).length; };
var MIS = [
  ['Kupi mesto pored vode', function (k) { return [4, 9, 21, 23].some(function (i) { return has(k, i); }); }], ['Podigni mesto na najviši nivo', function (k) { return mine(k).some(function (i) { return lvl(i) === MAXL; }); }],
  ['Budi ortak sa nekim', function (k) { return mine(k).some(function (i) { return pal(i) >= 0; }); }], ['Imaj tri mesta', function (k) { return mine(k).length > 2; }], ['Imaj pet mesta', function (k) { return mine(k).length > 4; }],
  ['Skupi 25 novčića', function (k) { return G.p[k].money > 24; }], ['Daj ukupno 4 za stadion', function (k) { return G.p[k].gave > 3; }], ['Imaj mesta u tri boje', function (k) { return colors(k) > 2; }],
  ['Uspešno vodi jedan posao', function (k) { return G.p[k].vodio > 0; }], ['Učestvuj u poverenju koje se isplatilo', function (k) { return G.p[k].pov; }], ['Kupi mesto gde se uči', function (k) { return [13, 14, 18].some(function (i) { return has(k, i); }); }],
  ['Kupi mesto sa pogledom', function (k) { return [22, 23, 9].some(function (i) { return has(k, i); }); }], ['Imaj dva mesta iste boje', function (k) { return mine(k).length > colors(k); }]
];
function newMission(k) { var used = G.p.map(function (p) { return p.mis; }), l = MIS.map(function (_, i) { return i; }).filter(function (i) { return used.indexOf(i) < 0 && !MIS[i][1](k); }); G.p[k].mis = l.length ? pick(l) : -1; }
async function missions() {
  for (var k = 0; k < G.p.length; k++) { var p = G.p[k];
    if (p.mis >= 0 && MIS[p.mis][1](k)) {
      sfx.win(); E.burst('conf', 80); var t = MIS[p.mis][0]; newMission(k); p.misOk = (p.misOk || 0) + 1;
      await deed('Zadatak ispunjen!', col(k), '<div class="mface">' + E.face(p.ch) + '</div><p class="lead"><b>' + esc(p.name) + '</b>: ' + t + '. Nagrada: ' + COIN + '6.' + (p.mis >= 0 ? '<br>Novi zadatak: <b>' + MIS[p.mis][0] + '</b>' : '') + '</p>', ['Bravo!'], ['Zadatak ispunjen! Nagrada je 6 novčića.', p.mis >= 0 ? zad(MIS[p.mis]) : '']); p.misR = p.mis; E.hide(); await pay(-1, k, 6);
    } }
}
/* ---------- moći likova ---------- */
var MOC = [['Lukavstvo lisice', 'Umesto bacanja sam ili sama biraš broj od 1 do 6.'], ['Mir pande', 'Kad treba da platiš ulaznicu, prolaziš besplatno. Koristi se na samom mestu.'], ['Žablji skok', 'Broj koji izabereš se udvostručuje.'], ['Mudrost sove', 'Podigni jedno svoje mesto besplatno.'], ['Lavlje srce', 'Častiš ceo grad: svako dobija 2 novčića, a ti 4.'], ['Zečja brzina', 'Posle ovog poteza igraš još jedan.']];
async function power(k) {     // vraća 'L', 'Z', 'R' ili null
  var p = G.p[k], m = MOC[p.ch], r = await deed(m[0], col(k), '<div class="mface">' + E.face(p.ch) + '</div><p class="lead">' + m[1] + '<br>Moć se ponovo puni kad prođeš Slaviju.</p>', [p.ch === 1 ? '' : 'Koristim', p.ch === 1 ? 'Važi' : 'Čuvam za kasnije'], [m[0] + '. ' + m[1]]); E.hide();
  if (r) return null;
  if (p.ch === 3) { var l = mine(k).filter(function (i) { return lvl(i) < MAXL && G.broken !== i; }); if (!l.length) { E.toast('Još nemaš mesto koje može da raste.'); await sleep(1300); return null; } var i = await choose('Šta raste besplatno?', l, 'Nazad'); if (i < 0) return null; p.moc = 0; await build(k, i, true); return null; }
  p.moc = 0; sfx.zip();
  if (p.ch === 4) { for (var j = 0; j < G.p.length; j++) await pay(-1, j, j === k ? 4 : 2); team('Lav časti ceo grad!'); await sleep(900); return null; }
  return { 0: 'L', 2: 'Z', 5: 'R' }[p.ch];
}
/* ---------- dve kockice, jedan izbor ---------- */
async function rollTwo() {
  var a = rnd(1, 6), b = rnd(1, 6), e = document.createElement('div'); e.id = 'dice'; e.className = 'roll two'; document.body.appendChild(e);
  e.innerHTML = E.dieHtml(1) + E.dieHtml(6);
  for (var i = 0; i < 9; i++) { $$('i', e).forEach(function (x) { x.className = Math.random() < .5 ? 'o' : ''; }); sfx.dice(); await sleep(85); }
  e.className = 'two pop'; e.innerHTML = E.dieHtml(a) + E.dieHtml(b); E.tone(700, .2); await sleep(850); e.remove(); return [a, b];
}
function forecast(k, i) {     // šta te čeka na polju
  if (SPEC[i]) return SPEC[i].t || (SPEC[i].n === 'Posao' ? 'Timska igra' : 'Ko zna šta…');
  if (G.broken === i) return 'Kvar, može da se popravi'; var o = owner(i);
  return o < 0 ? 'Slobodno, cena ' + P[i].p : has(k, i) ? 'Tvoje, zarađuješ ' + rent(i) : 'Ulaznica ' + rent(i) + ', ' + who(i);
}
async function destination(k, list, mul) {
  GLAS.next([G.p[k].name + ', kuda ideš?'].concat(list.map(function (n) { return fname((G.p[k].pos + n * mul) % N); })));
  E.show('<div class="scr"><h2>' + esc(G.p[k].name) + ', kuda ideš?</h2><div class="props dest n' + list.length + '">' + list.map(function (n) {
    var i = (G.p[k].pos + n * mul) % N, s = SPEC[i];
    return '<button class="b" style="border-color:' + (s ? s.c : SETS[P[i].s].c) + '">' + (s ? '<div class="ph spc" style="background:' + s.c + '">' + s.e + '</div>' : '<div class="ph" style="background-image:url(foto-' + P[i].a + '.jpg)"></div>') + '<b>' + n * mul + ': ' + (s ? s.n.replace('-', '') : P[i].n) + '</b><small>' + forecast(k, i) + '</small></button>'; }).join('') + '</div></div>', VEIL);
  var r = await E.clicked($$('#ov .b')); E.hide(); return list[r] * mul;
}
function newsFlag() { var e = $('.news'), n = news(); e.style.display = n.t ? '' : 'none'; if (n.t) e.innerHTML = '<b>' + n.t + '</b> ' + n.d; }
async function newRound() {
  var old = G.news; do { G.news = rnd(0, NEWS.length - 1); } while (G.news === old); var n = news(); refresh(); newsFlag();
  await deed('Gradske vesti', '#17324f', '<div class="big-ic">📰</div><h2>' + n.t + '</h2><p class="lead">' + n.d + '</p>', ['Čuli smo'], [n.t + '. ' + n.d]); E.hide();
  if (n.all) for (var j = 0; j < G.p.length; j++) await pay(-1, j, n.all);
}
async function turn() {
  var k = G.turn, p = G.p[k], traded = false, built = false, gave = false; E.store('grad', G); E.hide(); hud(); place(); camera(); if (p.duty) await duty(k); await missions(); var mode = null, said = false;
  for (;;) {
    hud(); place(); camera();
    var b = !built && buildable(k), t = !traded && Object.keys(G.own).some(function (i) { return !has(k, +i) && pal(i) < 0; }) && (mine(k).length || p.money > 8), g = !gave && G.stad < G.goal && p.money > 0;
    $('#bar').innerHTML = '<span class="who d">Na potezu: ' + esc(p.name) + (p.mis >= 0 ? '<small>Zadatak: ' + MIS[p.mis][0] + '</small>' : '') + '</span><button class="b main" data-k="r">Baci kockice</button>' + (b && b.length ? '<button class="b" data-k="b">Gradi</button>' : '') + (t ? '<button class="b" data-k="t">Menjaj se</button>' : '') + (g ? '<button class="b" data-k="s">Stadion</button>' : '') + (p.moc ? '<button class="b" data-k="p">Moć</button>' : '') + '<button class="b small" data-k="m">Meni</button>';
    if (!said) { said = true; GLAS.say([p.name + ' je na potezu.', p.mis >= 0 && p.misR !== p.mis ? zad(MIS[p.mis]) : '']); p.misR = p.mis; }
    var bs = $$('#bar .b'); E.lock(); E.focus(bs[0]);
    var a = bs[await E.clicked(bs)].getAttribute('data-k');
    if (a === 'r') break;
    if (a === 'm') await menu();
    if (a === 'b') { var i = await choose('Šta podižeš? Jednom po potezu.', b, 'Nazad'); if (i >= 0) { await build(k, i); built = true; } }
    if (a === 'p') { var q = await power(k); if (q === 'L') { mode = 'L'; break; } if (q) mode = q; }
    if (a === 's') gave = await give(k);
    if (a === 't') { traded = true; await trade(k); }
  }
  $('#bar').innerHTML = '<span class="who d" style="margin:0">' + esc(p.name) + ' baca…</span>';
  var n, mul = mode === 'Z' ? 2 : 1;
  if (mode === 'L') n = await destination(k, [1, 2, 3, 4, 5, 6], 1);
  else { var two = await rollTwo(); if (two[0] === two[1]) { await trust(k); n = two[0] * mul; } else n = await destination(k, two, mul); }
  GLAS.toast(fname((p.pos + n) % N)); await walk(k, n); await sleep(200); await land(k); E.hide(); await missions();
  if (mode === 'R') { E.toast('Zec igra još jednom!'); await sleep(900); return turn(); }
  if (++G.turn >= G.p.length) {
    G.turn = 0; if (++G.round > G.rounds) return finish();
    hud();
    if (G.round === G.rounds) { E.toast('Poslednji krug!', 2600); sfx.win(); await sleep(1500); }
    else if (G.round > 3 && G.round % 2 === 0 && G.p.length > 1) {
      var w = G.p.map(function (_, i) { return i; }).sort(function (a, b) { return worth(a) - worth(b); })[0];
      E.toast('Pomoć grada za poslednjeg: ' + G.p[w].name, 2600, 'Grad pomaže poslednjem.'); await pay(-1, w, 3);
    }
    await newRound();
  }
  await sleep(250); turn();
}
async function rules() {
  await E.ask('<div class="scr"><h2>Kako se igra</h2><p class="lead" style="text-align:left;max-width:56rem;font-size:1.08rem">Kupuj mesta po Beogradu, gradi ih i naplaćuj ulaznice.<br><br><b>Kupovina:</b> staneš na slobodno mesto i odlučiš da li ga kupuješ.<br><b>Ulaznica:</b> ko stane na tuđe mesto, plaća vlasniku. Što viši nivo, to skuplja ulaznica.<br><b>Komplet:</b> tri mesta iste boje donose duplu ulaznicu. Zato se isplati menjati.<br><b>U pola:</b> dvoje kupuju zajedno, dele ulaznice i zarađuju više.<br><b>Dve kockice:</b> bacaš dve i biraš jednu. Na duplu pošalji nekome novčiće. Utrostruče se, a on odlučuje koliko vraća.<br><b>Zadatak:</b> svako ima svoj. Kad ga ispuniš, dobijaš 6 i stiže novi.<br><b>Moć lika:</b> koristi je kad hoćeš. Puni se na Slaviji.<br><b>Vesti:</b> svaki krug menjaju pravila u gradu.<br><b>Stadion:</b> gradite ga svi. Ako ga završite, svako dobija 8.<br><br>Niko ne ispada. Najbogatiji vodi Beograd, a cela porodica obara svoj rekord timskih poteza.</p>', ['Jasno'], '#17324f');
}
async function menu() {
  for (;;) {
    var i = await E.ask('<div class="scr"><h2>Meni</h2><p class="lead">Partija je sačuvana na ovom uređaju.</p>', ['Nazad u igru', 'Zvuk: ' + (E.sound() ? 'uključen' : 'isključen'), 'Kako se igra', 'Početni ekran'], '#17324f');
    if (i === 0) return E.hide();
    if (i === 1) E.sound(!E.sound());
    if (i === 2) await rules();
    if (i === 3) { location.reload(); return new Promise(function () {}); }
  }
}
async function finish() {
  E.store('grad', null); G.turn = 0; $('#bar').innerHTML = ''; E.toast('Kraj! Brojimo bogatstvo…', 2400); await sleep(2200);
  var s = G.p.map(function (p, k) { return { p: p, k: k, w: worth(k), m: mine(k).length }; }).sort(function (a, b) { return b.w - a.w; }), top = s[0].w, tie = s.length > 1 && s[1].w === top;
  var rec = E.load('rekord') || 0, isRec = G.coop > rec; if (isRec) E.store('rekord', G.coop);
  sfx.win(); E.burst('conf', 170);
  GLAS.next([tie ? 'Nerešeno!' : 'Beograd vodi ' + s[0].p.name + '!', G.stad >= G.goal ? 'Stadion je sagrađen!' : '', isRec ? 'Ovo je novi porodični rekord!' : '']);
  await E.ask('<div class="scr"><h1>' + (tie ? 'Nerešeno!' : 'Beograd vodi ' + esc(s[0].p.name) + '!') + '</h1><div class="pod">' + s.map(function (q) { return '<div>' + E.face(q.p.ch) + '<div class="st" style="min-height:' + (7 + 6 * q.w / top) + 'rem"><b>' + esc(q.p.name) + '</b><span class="d">' + COIN + q.w + '</span>Mesta: ' + q.m + '<br>Zadaci: ' + (q.p.misOk || 0) + '<br>Novčići: ' + q.p.money + '</div></div>'; }).join('') + '</div><p class="lead" style="margin:0 auto 1rem">' + (G.stad >= G.goal ? 'Stadion je sagrađen! ' : 'Stadion nije završen, falilo je ' + (G.goal - G.stad) + '. ') + 'Timskih poteza: <b>' + G.coop + '</b>' + (isRec ? ', novi porodični rekord!' : ', rekord je ' + rec + '.') + '</p>', ['Početni ekran'], '#17324f');
  GRAD.on = false; E.home();
}
async function start(team) {
  var old = E.load('grad'), r = 1;
  if (old) { r = await E.ask('<div class="scr"><h2>Naš Beograd</h2><p class="lead">Imate započetu partiju.</p>', ['Nastavi partiju', 'Nova partija', 'Nazad'], '#17324f'); if (r === 2) return E.home(); }
  if (r === 0) G = old;
  else {
    for (;;) { r = await E.ask('<div class="scr"><h2>Naš Beograd</h2><p class="lead">Koliko dugo igrate?</p>', ['Srednje: 10 krugova', 'Kratko: 6 krugova', 'Dugo: 15 krugova', 'Kako se igra', 'Nazad'], '#17324f'); if (r !== 3) break; await rules(); }
    if (r === 4) return E.home();
    G = { p: team.map(function (q) { return { name: q.name, ch: q.ch, lvl: q.lvl, pos: 0, money: START_MONEY, help: true, jobs: [0, 0], duty: 0, gave: 0, moc: 1, mis: -1 }; }), own: {}, turn: 0, round: 1, rounds: [10, 6, 15][r], pot: 3, news: -1, broken: -1, coop: 0, stad: 0, goal: team.length * [4, 3, 5][r] };
    G.p.forEach(function (_, k) { newMission(k); });
  }
  GRAD.on = true; GRAD.camera = camera; board(); newsFlag(); hud(); camera(true); turn(); setTimeout(function () { camera(true); }, 60);
}
TEKST.P = P; TEKST.SETS = SETS; TEKST.SPEC = SPEC; TEKST.NEWS = NEWS; TEKST.CARDS = CARDS; TEKST.MIS = MIS; TEKST.MOC = MOC; TEKST.zad = zad; TEKST.fname = fname;
window.GRAD = { on: false, start: start, camera: camera };
})();
