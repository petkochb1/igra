/* Svetla Beograda: saradnička igra. Svi pobeđuju ili svi gube.
   c = { p: igrači, k: broj kapitena, h: teža varijanta }; svaka mini-igra vraća true ili false. */
(function () {
'use strict';
var E = window.EKS, $ = E.$, $$ = E.$$, rnd = E.rnd, pick = E.pick, sleep = E.sleep, shuffle = E.shuffle, esc = E.esc, sfx = E.sfx, draw = E.draw;
var SP = '<i class="isk"></i>', VEIL = 'rgba(8,8,32,.72)';
var L = {
  kej: ['Zemun', 'Kula na Gardošu iz 1896. gleda na Dunav i stare krovove.'], kale: ['Kalemegdan', 'Tvrđava iznad ušća Save u Dunav.'], planet: ['Planetarijum', 'Zvezde se gledaju u starom turskom kupatilu.'], zoo: ['Zoo-vrt', 'Aligator Muja stigao je ovde još 1937. godine.'], skadarlija: ['Skadarlija', 'Boemska ulica sa kaldrmom.'],
  ada: ['Ada Ciganlija', 'Nekad ostrvo, danas poluostrvo sa jezerom.'], most: ['Most na Adi', 'Drži ga jedan stub, visok oko 200 metara.'], knez: ['Knez Mihailova', 'Pešačka ulica nazvana po knezu Mihailu.'], muzej: ['Narodni muzej', 'Čuva Miroslavljevo jevanđelje.'], pozoriste: ['Narodno pozorište', 'Osnovano je 1868. godine.'],
  kosutnjak: ['Košutnjak', 'Ime je dobio po košutama.'], banjica: ['Banjička šuma', 'Dom mnogih ptica usred grada.'], hram: ['Hram Svetog Save', 'Među najvećim pravoslavnim hramovima na svetu.'], tesla: ['Muzej Nikole Tesle', 'Čuva Tesline lične stvari i modele izuma.'], avala: ['Avalski toranj', 'Visok skoro 205 metara, stoji na tri noge.']
};
var IDS = Object.keys(L);
function img(id, cls) { return '<div class="ph ' + (cls || '') + '" style="background-image:url(foto-' + id + '.jpg)"></div>'; }
function names(c) { return c.p.map(function (_, i) { return i; }).filter(function (i) { return i !== c.k; }); }
function nm(c, i) { return esc(c.p[i].name); }
function page(color, h, btns, say) { if (say) GLAS.next(say); return E.ask('<div class="scr">' + h, btns, color); }
async function count(text, say) {     // zajedničko „tri, dva, jedan“
  if (say) GLAS.next(say);
  E.show('<div class="scr"><p class="lead" style="font-size:1.9rem">' + text + '</p><div class="cd d">3</div></div>', '#4b2a8c');
  for (var i = 3; i > 0; i--) { $('.cd').innerHTML = i; $('.cd').className = 'cd d'; void $('.cd').offsetWidth; $('.cd').className = 'cd d pop'; E.tone(440, .15); await sleep(900); }
  $('.cd').innerHTML = 'Sad!'; E.tone(880, .4); await sleep(1500);
}
function people(c, list, extra) { return list.map(function (i) { return '<button class="b">' + E.face(c.p[i].ch) + nm(c, i) + '</button>'; }).join('') + (extra ? '<button class="b">' + extra + '</button>' : ''); }
async function who(c, title, sub, list, extra, color) {
  E.show('<div class="scr"><h2>' + title + '</h2><p class="lead">' + sub + '</p><div class="row ppl">' + people(c, list, extra) + '</div></div>', color || '#23306e');
  var a = await E.clicked($$('#ov .b')); return a < list.length ? list[a] : -1;
}
function play(html, color, sec, say) {     // ekran sa tajmerom; daje objekat za kraj
  if (say) GLAS.next(say);
  E.show('<div class="scr play"><div class="time"><i></i></div><div class="mid">' + html + '</div></div>', color);
  var o = {}; o.done = new Promise(function (r) { o.end = function (v) { if (o.t) o.t.stop(); r(v); }; }); o.t = E.Timer(sec, function () { r0(); }); function r0() { o.end(null); }
  return o;
}

/* ================= NOVE MINI-IGRE ================= */
var M = {};
/* 1. Tajni signali: svako zna samo svoj deo pravila (podeljeno znanje) */
M.signali = { n: 'Tajni signali', i: '📡', c: '#0f5c8c', d: 'Svako zna samo svoj tajni znak. Kapiten vozi, a vi mu javljate kuda.', f: async function (c) {
  var A = ['⬆', '➡', '⬇', '⬅'], KEY = { U: 0, R: 1, D: 2, L: 3 }, sy = shuffle(['🌂', '⚡', '🎈', '🔔', '🍎', '⭐']).slice(0, 4), dir = shuffle([0, 1, 2, 3]), o = names(c), own = [];
  if (!o.length) o = [c.k];
  for (var i = 0; i < 4; i++) own.push(o[i % o.length]);
  for (var j = 0; j < Math.min(4, o.length); j++) {
    await page('#0f5c8c', '<div class="big-ic">🙈</div><h2>Gleda samo ' + nm(c, o[j]) + '</h2><p class="lead">Svi ostali zatvaraju oči.</p>', ['Pokaži moj znak'], ['Gleda samo ' + c.p[o[j]].name + '. Svi ostali zatvaraju oči.']);
    await page('#0f5c8c', '<p class="lead tih">Kad ugledaš ovo, reci kapitenu smer:</p><div class="row">' + sy.map(function (s, n) { return own[n] === o[j] ? '<div class="rulec">' + s + '<b>' + A[dir[n]] + '</b></div>' : ''; }).join('') + '</div>', ['Zapamćeno, sakrij']);
  }
  await page('#0f5c8c', '<div class="big-ic">🚋</div><h2>Vozi ' + nm(c, c.k) + '</h2><p class="lead">Govori samo onaj čiji je znak na ekranu. Kapiten sluša i pritiska strelicu.</p>', ['Krećemo'], ['Vozi ' + c.p[c.k].name + '.', 'Govori samo onaj čiji je znak na ekranu. Kapiten sluša i pritiska strelicu.']);
  var N = c.h ? 12 : 9, need = c.h ? 10 : 7, ok = 0, last = -1;
  for (i = 0; i < N; i++) {
    var n; do { n = rnd(0, 3); } while (n === last); last = n;
    var g = play('<div class="rule d tih">Tačno: ' + ok + ' od potrebnih ' + need + ' &nbsp; Ostalo: ' + (N - i) + '</div><div class="sig pop">' + sy[n] + '</div><div class="pads sm">' + A.map(function (a, q) { return '<button class="pad pad' + q + '" style="opacity:1">' + a + '</button>'; }).join('') + '</div>', '#0f5c8c', (c.h ? 5 : 7) - i * .2);
    $$('.pad').forEach(function (b, q) { b.onclick = function () { g.end(q); }; });
    E.keys(function (k) { if (k in KEY) g.end(KEY[k]); return true; });
    var a = await g.done, good = a === dir[n]; if (good) { ok++; sfx.ok(); } else sfx.no();
    $('.sig').innerHTML = good ? '✔️' : '❌'; await sleep(650);
    if (ok >= need) return true; if (ok + N - i - 1 < need) return false;
  }
  return ok >= need;
} };
/* 2. Toranj: svako spušta po jedan sprat, a dobar potez popravlja tuđu grešku */
M.toranj = { n: 'Porodični toranj', i: '🏗', c: '#2a5a8a', d: 'Redom spuštate po jedan sprat. Tuđu grešku ne komentarišemo, nego popravljamo: precizan sprat opet širi toranj.', f: async function (c) {
  var need = c.h ? 14 : 10, order = c.p.map(function (_, i) { return (c.k + i) % c.p.length; });
  E.show('<div class="scr play"><div class="rule d" id="tw"></div><canvas class="g"></canvas><button class="b main" id="dr" style="margin-top:.8rem">Spusti sprat</button></div>', '#16324f');
  var rem = parseFloat(document.documentElement.style.fontSize), cv = $('canvas.g'), x = cv.getContext('2d'), W = cv.width = Math.min(innerWidth - rem * 3, rem * 46), H = cv.height = Math.min(innerHeight - rem * 12, rem * 32), bh = H / 9, col = ['#ffc928', '#ff6b5e', '#59d98e', '#62b6ff', '#c79bff', '#ffa24d'];
  var st = [{ x: W * .32, w: W * .36, c: '#e8ecf3' }], cur, n = 0, t0 = performance.now(), off = 0, msg = '', mt = 0;
  return new Promise(function (res) {
    var over = false;
    function next() { var q = order[n % order.length]; $('#tw').innerHTML = 'Sprat ' + (n + 1) + ' od ' + need + '. Spušta: ' + nm(c, q); cur = { w: st[st.length - 1].w, c: col[q % 6], v: [0, .5, .72, .95][c.p[q].lvl] * (1 + n * .035) * (c.h ? 1.2 : 1), s: performance.now() }; }
    function drop() {
      if (over) return; var b = st[st.length - 1], d = cur.x - b.x, tol = W * .013;
      if (Math.abs(d) < tol) { var w = Math.min(W * .36, b.w * 1.18); st.push({ x: b.x - (w - b.w) / 2, w: w, c: cur.c }); msg = 'Savršeno! Toranj je opet širi.'; sfx.zip(); }
      else { var l = Math.max(cur.x, b.x), r = Math.min(cur.x + cur.w, b.x + b.w); if (r - l < W * .012) { over = true; msg = 'Ups!'; sfx.no(); mt = 1e9; setTimeout(function () { res(false); }, 1200); return; } st.push({ x: l, w: r - l, c: cur.c }); msg = ''; sfx.hop(n % 8); }
      mt = 60; if (++n >= need) { over = true; sfx.win(); setTimeout(function () { res(true); }, 1300); return; } next();
    }
    $('#dr').onclick = drop; E.keys(function (k) { if (k === 'OK') { drop(); return true; } return true; }); cv.onpointerdown = drop; next();
    (function loop(now) {
      if (!cv.isConnected && !document.body.contains(cv)) return;
      x.fillStyle = '#7cc4ea'; x.fillRect(0, 0, W, H); x.fillStyle = '#4f9a5c'; var want = Math.max(0, (st.length - 5) * bh); off += (want - off) * .1; x.fillRect(0, H - bh * .5 + off, W, H);
      st.forEach(function (b, i) { var y = H - bh * (i + 1.5) + off; if (y > H) return; x.fillStyle = b.c; x.fillRect(b.x, y, b.w, bh - 3); x.fillStyle = 'rgba(27,23,64,.28)'; for (var q = b.x + 8; q < b.x + b.w - 14; q += 26) x.fillRect(q, y + bh * .28, 12, bh * .4); });
      if (!over) { var u = (Math.sin((now - cur.s) / 1000 * cur.v * 3.1 - 1.57) + 1) / 2; cur.x = u * (W - cur.w); var y = H - bh * (st.length + 1.9) + off; x.strokeStyle = '#1b1740'; x.lineWidth = 3; x.beginPath(); x.moveTo(cur.x + cur.w / 2, 0); x.lineTo(cur.x + cur.w / 2, y); x.stroke(); x.fillStyle = cur.c; x.fillRect(cur.x, y, cur.w, bh - 3); }
      if (msg && mt-- > 0) { x.fillStyle = '#1b1740'; x.font = '900 ' + Math.round(bh * .6) + 'px "Rubik",Nunito,sans-serif'; x.textAlign = 'center'; x.fillText(cyr(msg), W / 2, bh * .9); }
      requestAnimationFrame(loop);
    })(performance.now());
  });
} };
/* 3. Koliko se znamo: razumevanje tuđeg ugla */
var ZNAM = ['Savršena subota počinje:|dugim spavanjem|napolju|uz omiljenu igru|velikim doručkom', 'Kad je tužno, najviše pomaže:|zagrljaj|da me neko sasluša|da budem sam ili sama|smešna šala', 'Superpoder po izboru:|letenje|nevidljivost|zaustavljanje vremena|razgovor sa životinjama', 'Šta najviše nervira?|kad me neko prekida|kad neko uzme moje stvari|čekanje|kad me požuruju', 'Najbolji poklon je:|iznenađenje|nešto što sam tražio ili tražila|zajednički izlet|nešto ručno napravljeno', 'Na pustom ostrvu prvo tražim:|hranu|sklonište|blago|način da pošaljem poruku',
  'Najlepši deo dana je:|jutro|posle škole ili posla|večera|pred spavanje', 'Kad pogrešim, volim da mi neko:|pokaže kako se radi|pusti da probam opet|kaže da nije strašno|malo sačeka', 'Omiljeno mesto u kući:|moja soba|kuhinja|kauč|terasa', 'Za put oko sveta biram:|brod|voz|balon|avion', 'Najviše mi prija kad mi kažu:|„Hvala ti“|„Ponosni smo“|„Hajde zajedno“|„Dobra ideja“', 'Da sam životinja, bio bih ili bila bih:|orao|delfin|pas|lenjivac', 'Kad je svađa, ja obično:|galamim|ćutim|odem|hoću odmah da se mirim', 'Od ovoga me najviše strah:|visina|mrak|da me ne zaborave|bubašvabe', 'Najteže mi je da:|čekam red|zatražim pomoć|kažem izvini|izgubim', 'Za večeru biram:|picu|palačinke|roštilj|nešto što još nisam probao ili probala', 'Slobodan sat provodim:|crtajući ili praveći nešto|uz loptu|uz ekran|uz knjigu ili muziku', 'Najviše cenim kad je neko:|iskren|smešan|hrabar|pažljiv'];
M.znamo = { n: 'Koliko se znamo', i: '💛', c: '#a83268', d: 'Jedna osoba tajno bira odgovor o sebi. Ostali treba da pogode šta je izabrala.', f: async function (c) {
  var o = names(c), t = o.length ? o.sort(function (a, b) { return (c.p[a].meta || 0) - (c.p[b].meta || 0); })[0] : c.k, need = c.h ? 3 : 2, ok = 0; c.p[t].meta = (c.p[t].meta || 0) + 1;
  for (var i = 0; i < 3; i++) {
    var q = draw('znam', ZNAM).split('|'), op = q.slice(1);
    await page('#a83268', '<div class="big-ic">🙈</div><h2>Bira samo ' + nm(c, t) + '</h2><p class="lead">Ostali zatvaraju oči. Daljinac uzima ' + nm(c, t) + '.</p>', ['Pitaj me'], ['Bira samo ' + c.p[t].name + '. Svi ostali zatvaraju oči.']);
    GLAS.next([q[0]].concat(op));
    E.show('<div class="scr"><p class="lead">Iskreno, o sebi:</p><div class="q d">' + q[0] + '</div><div class="opts">' + op.map(function (x) { return '<button class="b">' + x + '</button>'; }).join('') + '</div></div>', '#a83268');
    var s = await E.clicked($$('#ov .b'));
    GLAS.next(['Šta bira ' + c.p[t].name + '? Dogovorite se, pa pritisnite.']);
    E.show('<div class="scr"><p class="lead">Šta je izabrao igrač ' + nm(c, t) + '? Dogovorite se, pa pritisnite. (' + ok + ' od ' + need + ')</p><div class="q d">' + q[0] + '</div><div class="opts">' + op.map(function (x) { return '<button class="b">' + x + '</button>'; }).join('') + '</div></div>', '#7a2a8c');
    var b = $$('#ov .b'), g = await E.clicked(b); b[s].classList.add('good'); if (g !== s) b[g].classList.add('bad'); if (g === s) { ok++; sfx.ok(); } else sfx.no(); await sleep(1500);
    if (g !== s) await page('#7a2a8c', '<h2>Novo saznanje!</h2><p class="lead">' + nm(c, t) + ' bira: <b>' + op[s] + '</b>.<br>Pitajte zašto.</p>', ['Saslušali smo'], ['Novo saznanje! Pitajte zašto.']);
    if (ok >= need || ok + 2 - i < need) break;
  }
  return ok >= need;
} };
/* 4. Ista misao: usklađivanje bez dogovora (Šelingova tačka) */
var MISAO = ['Nalazimo se u Beogradu bez telefona. Gde?|kod konja na Trgu|na Kalemegdanu|kod Hrama|na Slaviji', 'Boja za porodičnu zastavu:|crvena|plava|zelena|žuta', 'Izaberite broj:|1|7|10|100', 'Šta nosimo na izlet?|sendviče|loptu|karte|foto-aparat', 'Koja životinja nas predstavlja?|vuk|delfin|pčela|slon', 'Šta prvo spasavamo iz poplave?|albume sa slikama|telefone|igračke|hranu', 'Film večeras:|crtani|avantura|komedija|o životinjama', 'Vreme za spavanje na raspustu:|devet|deset|jedanaest|kad ko hoće', 'Ukus sladoleda za sve:|čokolada|vanila|jagoda|pistać', 'Kad kažemo „leto“, mislimo na:|more|raspust|sladoled|vrućinu', 'Prvo pravilo kuće:|ne kasni se|ne viče se|pomaže se|pita se pre uzimanja', 'Oblik blaga u šumi:|sanduk|knjiga|kamen|mapa'];
M.misao = { n: 'Ista misao', i: '🧲', c: '#4b2a8c', d: 'Bez ijedne reči svi treba da izaberu isto. Ne biraš šta ti voliš, nego šta misliš da će izabrati svi.', f: async function (c) {
  var pts = 0, need = c.h ? 4 : 3, two = c.p.length < 3; if (two) need = c.h ? 6 : 4;
  for (var i = 0; i < 3; i++) {
    var q = draw('misao', MISAO).split('|');
    var g = play('<p class="lead">Bez priče i bez znakova! Izaberi broj u sebi.</p><div class="q d">' + q[0] + '</div><div class="opts nums">' + q.slice(1).map(function (x, n) { return '<div class="b"><b>' + (n + 1) + '</b> ' + x + '</div>'; }).join('') + '</div>', '#4b2a8c', 9, ['Bez priče i bez znakova! Izaberi broj u sebi.', q[0]].concat(q.slice(1))); await g.done;
    await count('Na „sad“ svi pokazuju broj prstima:<br>' + q.slice(1).map(function (x, n) { return (n + 1) + ' ' + x; }).join(' &nbsp; '), ['Na „sad“ svi pokazuju broj prstima.']);
    var r = await page('#4b2a8c', '<h2>Koliko vas je pokazalo isti broj?</h2><p class="lead">Poeni: ' + pts + ' od ' + need + '</p>', two ? ['Isti broj', '', 'Različite'] : ['Svi isti', 'Svi osim jednog', 'Manje']);
    pts += [2, 1, 0][r]; if (r < 2) sfx.ok(); else sfx.no();
    if (pts >= need || pts + (2 - i) * 2 < need) break;
    await page('#4b2a8c', '<h2>Šta ti je prošlo kroz glavu?</h2><p class="lead">Svako kaže jednu rečenicu. To je prilika da se uskladite za sledeći krug.</p>', ['Sledeći krug']);
  }
  return pts >= need;
} };
/* 5. Baterija: javno dobro. Obećanje pa odluka */
M.baterija = { n: 'Gradska baterija', i: '🔋', c: '#8a5a00', d: 'Svako odlučuje koliko svojih iskri daje za svetlo. Ako skupite dovoljno, svima se vraća više nego što su dali.', ok: function (c) { return c.p.reduce(function (a, p) { return a + Math.min(2, p.iskre); }, 0) >= Math.ceil(c.p.length * (c.h ? 1.5 : 1)); }, f: async function (c) {
  var n = c.p.length, need = Math.ceil(n * (c.h ? 1.5 : 1)), sum = 0, dao = [];
  var g = play('<div class="big-ic">🔋</div><h2>Treba vam ' + need + ' iskri ' + SP + '</h2><p class="lead">Dogovorite se i obećajte. Imate: ' + c.p.map(function (p) { return esc(p.name) + ' ' + p.iskre; }).join(', ') + '.<br>Ako uspete, svako dobija 2. Ako ne, date iskre propadaju.</p><button class="b main">Dogovor je pao</button>', '#8a5a00', 40);
  $('#ov .b').onclick = function () { g.end(1); }; await g.done;
  await count('Na „sad“ svako prstima pokazuje koliko stvarno daje: 0, 1 ili 2');
  for (var i = 0; i < n; i++) { var m = Math.min(2, c.p[i].iskre), a = await page('#8a5a00', '<h2>' + nm(c, i) + '</h2><p class="lead">Koliko prstiju?</p>', ['0', m > 0 ? '1' : '', m > 1 ? '2' : '']); dao.push(a); sum += a; }
  c.p.forEach(function (p, i) { p.iskre -= dao[i]; p.dao += dao[i]; });
  if (sum >= need) { c.p.forEach(function (p) { p.iskre += 2; }); sfx.win(); await page('#1f7a52', '<h1>' + sum + ' od ' + need + '!</h1><p class="lead">Baterija je puna. Svako dobija 2 iskre.</p>', ['Pali svetlo']); return true; }
  sfx.no(); await page('#7a4247', '<h1>' + sum + ' od ' + need + '</h1><p class="lead">Nije bilo dovoljno. Šta je bilo teže: da veruješ drugima ili da oni veruju tebi?</p>', ['Popričali smo']); return false;
} };
/* 6. Dogovor: pregovor o interesima, ne o pozicijama */
var STV = ['⚽ Lopta', '🚲 Bicikl', '🎨 Boje', '🎸 Gitara', '🔭 Teleskop', '📚 Knjige', '🧭 Kompas', '🎲 Igra', '🛹 Skejt', '🎧 Slušalice', '⛺ Šator', '🍕 Pica'].map(function (s) { return s.replace('🧭', '🗺').replace('🛹', '🎿').replace('Skejt', 'Skije').replace('Kompas', 'Mapa'); });
M.dogovor = { n: 'Dogovor', i: '🤝', c: '#1d6b45', d: 'Dvoje dele šest stvari. Svakome su tajno važne baš tri. Uspeva samo ako oboje dobiju bar dve važne.', ok: function (c) { return c.p.length > 1; }, f: async function (c) {
  var a = c.k, b = pick(names(c)), it = shuffle(STV).slice(0, 6), fa = [0, 1, 2], fb = [2, 3, 4], ord = shuffle([0, 1, 2, 3, 4, 5]), own = {}, two = [[a, fa], [b, fb]];
  for (var j = 0; j < 2; j++) {
    await page('#1d6b45', '<div class="big-ic">🙈</div><h2>Gleda samo ' + nm(c, two[j][0]) + '</h2><p class="lead">Ostali zatvaraju oči.</p>', ['Šta je meni važno?']);
    await page('#1d6b45', '<p class="lead tih">Tebi su najvažnije ove tri stvari:</p><div class="row">' + two[j][1].map(function (n) { return '<div class="rulec sm">' + it[n] + '</div>'; }).join('') + '</div><p class="lead">Trebaju ti bar dve. Pitaj i drugog šta je njemu važno.</p>', ['Zapamćeno, sakrij']);
  }
  var g = play('<div class="rule d">' + nm(c, a) + ' i ' + nm(c, b) + ' razgovaraju i dele</div><p>Pritisak na stvar menja čija je. Ostali slušaju i ne sufliraju.</p><div class="props six">' + ord.map(function (n) { return '<button class="b" data-n="' + n + '"><span class="em2">' + it[n].split(' ')[0] + '</span>' + it[n].split(' ')[1] + '<small>ničije</small></button>'; }).join('') + '</div><button class="b main" id="dg">Dogovorili smo se</button>', '#1d6b45', c.h ? 60 : 100);
  $$('.six .b').forEach(function (e) { e.onclick = function () { var n = e.getAttribute('data-n'), o = own[n] === undefined ? a : own[n] === a ? b : a; own[n] = o; e.style.borderColor = E.CH[c.p[o].ch].c; $('small', e).textContent = c.p[o].name; sfx.tap(); }; });
  $('#dg').onclick = function () { if (Object.keys(own).length < 6) return E.toast('Podelite svih šest stvari.'); g.end(1); };
  await g.done; var na = fa.filter(function (n) { return own[n] === a; }).length, nb = fb.filter(function (n) { return own[n] === b; }).length, ok = na > 1 && nb > 1;
  await page(ok ? '#1f7a52' : '#7a4247', '<h2>' + (ok ? 'Oboje ste dobili važno!' : 'Neko je ostao bez važnog.') + '</h2><p class="lead">' + nm(c, a) + ': ' + na + ' od 3 važne. ' + nm(c, b) + ': ' + nb + ' od 3.<br>Obojici je važna bila: <b>' + it[2] + '</b>. Kako ste to rešili?</p>', ['Rekli smo']);
  return ok;
} };
/* 7. Zabranjene reči */
var RECI = ['sladoled:hladno,leto', 'škola:učiteljica,đak', 'zima:sneg,hladno', 'kišobran:kiša,pokisnuti', 'fudbal:lopta,gol', 'zubar:zub,bol', 'most:reka,preko', 'rođendan:torta,poklon', 'pingvin:ptica,led', 'telefon:zvati,ekran', 'krevet:spavati,soba', 'vatrogasac:vatra,crveno', 'pas:lajati,ljubimac', 'dinosaurus:izumro,veliki', 'more:voda,leto', 'biblioteka:knjiga,čitati', 'svemir:zvezda,raketa', 'pica:sir,Italija', 'doktor:bolestan,lek', 'lift:zgrada,gore', 'robot:mašina,metal', 'duga:kiša,boje', 'tajna:reći,niko', 'drug:igrati,škola', 'strah:mrak,plašiti', 'pobeda:prvi,izgubiti', 'pomoć:teško,pomoći', 'tramvaj:šine,voziti', 'ogledalo:lice,videti', 'san:noć,spavati', 'vulkan:lava,planina', 'gusar:brod,blago', 'mapa:put,blago', 'kuvar:hrana,jesti', 'budilnik:jutro,zvoni', 'poverenje:verovati,tajna', 'izvini:greška,ljut', 'strpljenje:čekati,mirno'];
M.reci = { n: 'Zabranjene reči', i: '🤐', c: '#0d7a72', d: 'Kapiten objašnjava pojam, ali dve reči ne sme da kaže. Ostali okreću leđa ekranu i pogađaju.', ok: function (c) { return c.p.length > 1; }, f: async function (c) {
  await page('#0d7a72', '<div class="big-ic">🔄</div><h2>Svi osim kapitena okreću leđa ekranu</h2>', ['Okrenuli smo se']);
  var need = c.h ? 6 : [0, 3, 4, 5][c.p[c.k].lvl], ok = 0, g = play('<div class="rule d tih" id="rn"></div><div class="huge d" id="rw"></div><p class="lead" id="rz"></p><div class="row"><button class="b main" data-af>Pogodili!</button><button class="b">Preskoči</button></div>', '#0d7a72', 80);
  function next() { var w = draw('reci3', RECI).split(':'); $('#rn').textContent = 'Pogođeno: ' + ok + ' od ' + need; $('#rw').textContent = w[0]; $('#rz').innerHTML = 'Ne smeš da kažeš: <b>' + w[1].replace(',', '</b> i <b>') + '</b>'; }
  var b = $$('#ov .b'); b[0].onclick = function () { ok++; sfx.ok(); if (ok >= need) g.end(true); else next(); }; b[1].onclick = function () { sfx.tap(); next(); }; next(); E.focus(b[0]);
  return !!(await g.done);
} };
/* 8. Otkrij Beograd: ograničen zajednički resurs */
M.slika = { n: 'Otkrij Beograd', i: '📷', c: '#23306e', d: 'Fotografija je skrivena. Redom otkrivate pločice, ali imate ih malo. Dogovorite se kad je vreme da pogađate.', f: async function (c) {
  var set = shuffle(IDS).slice(0, 2), max = c.h ? 3 : 5;
  for (var r = 0; r < 2; r++) {
    var id = set[r], op = shuffle([id].concat(shuffle(IDS.filter(function (x) { return x !== id; })).slice(0, 3))), left = max, n = c.k;
    GLAS.next(['Šta je na slici?']);
    E.show('<div class="scr"><div class="rule d" id="sl"></div><div class="hidep" style="background-image:url(foto-' + id + '.jpg)">' + '<button class="b"></button>'.repeat(12) + '</div><div class="opts four">' + op.map(function (o) { return '<button class="b" data-o="' + o + '">' + L[o][0] + '</button>'; }).join('') + '</div></div>', '#23306e');
    var lab = function () { $('#sl').innerHTML = 'Slika ' + (r + 1) + ' od 2. ' + (left ? 'Pločicu bira ' + nm(c, n) + '. Ostalo: ' + left : 'Nema više pločica. Dogovorite se!'); }; lab();
    var a = await new Promise(function (res) {
      $$('.hidep .b').forEach(function (e) { e.onclick = function () { if (!left) return; left--; n = (n + 1) % c.p.length; e.disabled = true; e.classList.add('gone'); sfx.hop(6 - left); lab(); E.focus(left ? $$('.hidep .b').filter(function (z) { return !z.disabled; })[0] : $('.four .b')); }; });
      $$('.four .b').forEach(function (e) { e.onclick = function () { res(e); }; });
    });
    $$('.hidep .b').forEach(function (e) { e.classList.add('gone'); }); $('[data-o="' + id + '"]').classList.add('good');
    var good = a.getAttribute('data-o') === id; if (!good) a.classList.add('bad'); if (good) sfx.ok(); else sfx.no(); await sleep(2200); if (!good) return false;
  }
  return true;
} };

/* ================= RASKRSNICA: sopstveni stav, slušanje, posledice =================
   [situacija, [izbor, vrednost, sada, iskre, mrak, kasnije, iskre, mrak] x3 ] */
var DIL = [
  ['U grupi na telefonu kruži smešan snimak deteta iz razreda. Njemu nije smešno.', ['Napišem u grupi da prestanu', 'hrabrost', 'Dvoje ti se podsmeva, a jedan ćuti.', 0, 0, 'Onaj što je ćutao sada je stao uz tebe. Snimak više niko ne šalje.', 1, -1], ['Javim se tom detetu', 'briga', 'Odgovara ti: „Hvala. Mislio sam da sam sam.“', 1, 0, 'Snimak i dalje kruži, ali više nije samo.', 0, 0], ['Kažem odrasloj osobi', 'odgovornost', 'Neki te zovu tužibabom.', 0, 0, 'Snimak je obrisan, a razred je razgovarao o tome.', 0, -1]],
  ['Veštačka inteligencija može da ti napiše sastav za jedan minut.', ['Neka napiše ceo', 'snalažljivost', 'Gotovo! Imaš slobodno popodne.', 1, 0, 'Treba da ga prepričaš pred svima, a ne znaš šta piše.', 0, 1], ['Pišem potpuno sam', 'upornost', 'Traje dugo i nije savršen.', -1, 0, 'Drugi put ti ide mnogo lakše. To je sada tvoja veština.', 2, 0], ['Tražim ideje, pa pišem svojim rečima', 'radoznalost', 'Dve ideje su dobre, a jedna je netačna. Proverio si.', 0, 0, 'Naučio si da ne veruješ svemu što ekran kaže.', 1, 0]],
  ['Štediš za bicikl. Danas je u igrici na popustu izgled za lika.', ['Kupujem sad', 'sloboda', 'Lik izgleda sjajno!', 1, 0, 'Izgled je dosadio, a bicikl je sada dalje.', -1, 0], ['Čekam bicikl', 'strpljenje', 'Drugovi se hvale novim izgledom.', 0, 0, 'Bicikl je tvoj! Voziš ga svaki dan.', 2, 0], ['Čekam do sutra, pa odlučujem', 'promišljenost', 'Popust možda prođe.', 0, 0, 'Sutra ti nije ni bilo toliko važno. Odluka je bila tvoja.', 1, 0]],
  ['Tvoji drugovi neće da puste jedno dete da igra fudbal.', ['Kažem: ili svi ili ni ja', 'hrabrost', 'Igra staje. Neki su ljuti na tebe.', 0, 0, 'Dete je sjajan golman. Sad ga svi zovu.', 2, 0], ['Igram sa njima, pa ga posle pozovem', 'briga', 'Ono gleda sa klupe celo poluvreme.', 0, 1, 'Došlo je kad si ga pozvao, ali pamti klupu.', 1, 0], ['Predlažem nova pravila sa više igrača', 'mudrost', 'Raspravljate se pet minuta.', 0, 0, 'Nova igra je bolja od stare.', 1, 0]],
  ['Loptom si razbio komšijin prozor. Niko nije video.', ['Zvonim i priznajem', 'poštenje', 'Komšija je ljut. Džeparac ide na staklo.', -1, 0, 'Komšija ti posle poverava ključ da zalivaš cveće.', 2, -1], ['Ćutim i čekam', 'oprez', 'Uf, prošlo je.', 0, 0, 'Okrivili su nekog drugog. Teško ti je u stomaku.', 0, 1], ['Prvo kažem roditeljima', 'poverenje', 'Neprijatan razgovor, ali niste sami u tome.', 0, 0, 'Zajedno ste popravili prozor.', 1, 0]],
  ['Obećao si drugu pomoć u subotu. Stiže poziv na super rođendan u isto vreme.', ['Držim obećanje', 'pouzdanost', 'Svi šalju slike sa žurke.', -1, 0, 'Drug ti pomaže baš kad ti je najteže.', 2, 0], ['Idem na rođendan, izvinim se', 'sloboda', 'Žurka je odlična!', 1, 0, 'Sledeći put te drug nije pitao.', 0, 1], ['Zovem druga da nađemo drugi termin', 'iskrenost', 'Malo je razočaran, ali ceni što si pitao.', 0, 0, 'Pomogao si mu u nedelju. Oboje ste zadovoljni.', 1, 0]],
  ['Najbolji drug traži da slažeš njegovim roditeljima gde je bio.', ['Slažem, drug je drug', 'odanost', 'Drug ti je zahvalan.', 1, 0, 'Istina je izašla. Sad ni tebi ne veruju.', -1, 1], ['Neću da lažem', 'poštenje', 'Drug se ljuti dva dana.', -1, 0, 'Kaže ti: „Bar znam da mene nećeš lagati.“', 2, 0], ['Pitam ga šta se stvarno desilo', 'briga', 'Uplašen je i priča ti sve.', 0, 0, 'Zajedno ste smislili kako da kaže istinu.', 1, -1]],
  ['U grupnom zadatku jedan član ništa ne radi.', ['Uradim i njegov deo', 'odgovornost', 'Zadatak je odličan, a ti umoran.', -1, 0, 'Sledeći put opet niko ne radi. Zašto bi?', 0, 1], ['Pitam ga zašto', 'briga', 'Nije razumeo zadatak, a bilo ga je sramota.', 0, 0, 'Dobio je deo koji ume i uradio ga sjajno.', 2, 0], ['Kažem učiteljici', 'pravičnost', 'On dobija opomenu.', 0, 0, 'Uradio je svoj deo, ali više ne razgovarate.', 0, 0]],
  ['Još jedan nivo do kraja, a porodica čeka za stolom.', ['Samo da završim nivo', 'upornost', 'Prešao si ga! Supa je hladna.', 1, 0, 'I drugi sada kasne na večeru.', 0, 1], ['Gasim odmah', 'poštovanje', 'Nivo počinje ispočetka.', -1, 0, 'Sledeći put te čekaju bez ljutnje kad zatražiš pet minuta.', 1, 0], ['Pitam: „Može pet minuta?“', 'iskrenost', 'Kažu: može, ali baš pet.', 0, 0, 'Držao si se dogovora, pa ti sada veruju.', 1, 0]],
  ['Na sedištu u tramvaju našao si skup telefon.', ['Dajem ga vozaču', 'poštenje', 'Vozač ga sprema za izgubljene stvari.', 0, 0, 'Vlasnica je plakala od sreće. Bile su tu slike njene bake.', 1, -1], ['Čekam da neko pozove', 'strpljenje', 'Kasniš kući jedan sat.', -1, 0, 'Vlasnik te častio kolačima, a mama je brinula gde si.', 1, 0], ['Ostavljam ga, nije moje', 'oprez', 'Izlaziš na svojoj stanici.', 0, 0, 'Nikad nećeš saznati ko ga je uzeo.', 0, 0]],
  ['Svi u razredu vole jednu pesmu. Tebi se ne sviđa. Pitaju te pred svima.', ['Kažem iskreno da mi se ne sviđa', 'samostalnost', 'Tišina. Pa neko kaže: „Ni meni!“', 1, 0, 'Pitaju te za mišljenje jer znaju da je tvoje.', 1, 0], ['Kažem da je super', 'uklapanje', 'Svi klimaju glavom.', 0, 0, 'Sad je moraš slušati ceo izlet.', -1, 0], ['Kažem šta mi se ipak dopada u njoj', 'mudrost', 'Razgovor kreće dalje.', 0, 0, 'Naučio si da se ne slažeš, a da nikog ne povrediš.', 1, 0]],
  ['Nepoznat igrač u igrici traži tvoju sliku i ime škole.', ['Blokiram ga i kažem roditeljima', 'odgovornost', 'Roditelji ti zahvaljuju na poverenju.', 1, -1, 'Upozorio si i drugove.', 1, 0], ['Šaljem samo ime škole', 'naivnost', 'Po imenu škole neko može da te pronađe. To se nikad ne šalje.', 0, 1, 'Roditelji su prijavili nalog. Važno je da si im rekao.', 0, 0], ['Samo ne odgovaram', 'oprez', 'Dobro je što ne odgovaraš.', 0, 0, 'Sada piše tvom drugu. Zato je važno i reći odraslima.', 0, 1]],
  ['Sudija nije video da je lopta izašla. Tvoj tim je dao gol.', ['Kažem sudiji istinu', 'poštenje', 'Gol se poništava. Saigrači su besni.', -1, 0, 'Protivnički trener ti je pred svima pružio ruku.', 2, 0], ['Ćutim, sudija odlučuje', 'takmičarski duh', 'Pobedili ste!', 1, 0, 'Protivnici pričaju da varate.', 0, 1], ['Pitam svoj tim šta da radimo', 'zajedništvo', 'Kratka svađa usred utakmice.', 0, 0, 'Sad imate svoje pravilo za takve situacije.', 1, 0]],
  ['Brat, sestra ili drug je slomio nešto tvoje i krije.', ['Vičem, mora da nauči', 'odlučnost', 'Plače i kaže da nije.', 0, 1, 'Sledeći put krije još bolje.', 0, 1], ['Kažem: „Vidim da je slomljeno. Šta se desilo?“', 'razumevanje', 'Priznaje posle duge tišine.', 0, 0, 'Popravili ste zajedno, a sada sam prizna kad pogreši.', 2, 0], ['Uzimam nešto njegovo', 'osveta', 'Sad ste obojica ljuti.', 0, 1, 'I on tebi, i ti njemu... Lanac je stao tek kad je jedan stao.', 0, 0]]
];
async function crossroad(S) {
  var c = S, d = draw('dileme', DIL), o = d.slice(1), v = [], col = '#2c2a63';
  var list = '<div class="opts three">' + o.map(function (x, i) { return '<div class="b"><b>' + (i + 1) + '</b> ' + x[0] + '</div>'; }).join('') + '</div>';
  await page(col, '<div class="big-ic pop">🚦</div><h1>Raskrsnica</h1><p class="lead">Nema tačnog odgovora na ekranu. Prvo odluči sam ili sama, pa slušaj druge. Odluka ima posledice, neke stižu tek kasnije.</p>', ['Pročitaj']);
  var g = play('<div class="q d">' + d[0] + '</div>' + list + '<p class="lead" style="margin-bottom:0">Šta bi ti? Bez priče, izaberi u sebi.</p><button class="b main" id="gt" style="margin-top:1rem">Svi smo odlučili</button>', col, 35); $('#gt').onclick = function () { g.end(1); }; E.focus($('#gt')); await g.done;
  await count('Na „sad“ svi u isto vreme pokazuju svoj broj!');
  for (var i = 0; i < c.p.length; i++) { E.show('<div class="scr"><h2>Šta bira ' + nm(c, i) + '?</h2>' + '<div class="opts three">' + o.map(function (x, n) { return '<button class="b"><b>' + (n + 1) + '</b> ' + x[0] + '</button>'; }).join('') + '</div></div>', col); v.push(await E.clicked($$('#ov .b'))); }
  var gr = [0, 1, 2].map(function (n) { return v.map(function (x, i) { return x === n ? i : -1; }).filter(function (i) { return i >= 0; }); }).map(function (l, n) { return { n: n, l: l }; }).filter(function (q) { return q.l.length; }).sort(function (a, b) { return a.l.length - b.l.length; });
  for (var j = 0; j < gr.length; j++) {     // manjina govori prva
    var s = pick(gr[j].l); g = play(E.face(c.p[s].ch).replace('<svg', '<svg class="bigf"') + '<h2>Govori ' + nm(c, s) + '</h2><p class="lead">„' + o[gr[j].n][0] + '“, zato što…</p><p class="lead">' + (gr.length > 1 && !j && gr[0].l.length < c.p.length / 2 ? 'Prvo čujemo onoga ko misli drugačije. ' : '') + 'Niko ne prekida.</p><button class="b main">Rečeno, hvala</button>', col, 30); $('#ov .b').onclick = function () { g.end(1); }; E.focus($('#ov .b')); await g.done;
  }
  if (gr.length > 1) {
    var ch = await who(c, 'Da li je neko promenio mišljenje?', 'Ostati pri svome je u redu. Promeniti mišljenje zbog dobrog razloga je takođe snaga.', c.p.map(function (_, i) { return i; }), 'Svako ostaje pri svome', col);
    if (ch >= 0) { E.show('<div class="scr"><h2>' + nm(c, ch) + ' sada bira:</h2><div class="opts three">' + o.map(function (x, n) { return '<button class="b"><b>' + (n + 1) + '</b> ' + x[0] + '</button>'; }).join('') + '</div></div>', col); v[ch] = await E.clicked($$('#ov .b')); c.p[ch].iskre++; c.p[ch].otvoren = 1; }
  }
  v.forEach(function (n, i) { var k = o[n][1]; c.p[i].v[k] = (c.p[i].v[k] || 0) + 1; });
  E.show('<div class="scr"><h2>Odlučuje kapiten ' + nm(c, c.k) + '</h2><p class="lead">Sva mišljenja su na stolu. Možeš da izabereš i drugačije od svih, ali posledice nosite zajedno.</p><div class="opts three">' + o.map(function (x, n) { return '<button class="b"><b>' + (n + 1) + '</b> ' + x[0] + '<small>Glasova: ' + v.filter(function (q) { return q === n; }).length + '</small></button>'; }).join('') + '</div></div>', col);
  var f = o[await E.clicked($$('#ov .b'))];
  S.later.push({ r: S.round + 2, t: f[0], x: f[5], i: f[6], d: f[7] });
  await effect(S, 'Šta se desilo odmah', f[0], f[2], f[3], f[4], true);
}
async function effect(S, title, choice, text, i, d, more) {
  if (i) S.p.forEach(function (p) { p.iskre = Math.max(0, p.iskre + i); }); if (d) S.dark = Math.max(0, S.dark + d); hud();
  if (i > 0 || d < 0) sfx.ok(); else if (i < 0 || d > 0) sfx.no();
  var fx = []; if (i) fx.push('Svako ' + (i > 0 ? 'dobija' : 'gubi') + ' ' + Math.abs(i) + ' ' + SP); if (d) fx.push(d > 0 ? 'Mrak raste.' : 'Mrak se povlači.');
  await page('#2c2a63', '<h2>' + title + '</h2><p class="lead">Izabrali ste: „' + choice + '“</p><p class="q d">' + text + '</p>' + (fx.length ? '<p class="lead">' + fx.join(' &nbsp; ') + '</p>' : '') + (more ? '<p class="lead">Priča se nastavlja za dva kruga…</p>' : ''), ['Dalje']);
}

/* ================= TABLA I TOK ================= */
var S = null;
function hud() {
  if (!S) return;
  $('#hud').innerHTML = '<div class="chips">' + S.p.map(function (p, i) { return '<div class="chip' + (i === S.k ? ' on' : '') + '">' + E.face(p.ch) + '<div><b>' + esc(p.name) + '</b><span>' + SP + ' ' + p.iskre + '</span></div></div>'; }).join('') + '</div><div class="round d">Svetla ' + lit() + '/' + S.goal + '</div><div class="lava dk">Mrak' + '<i class="f"></i>'.repeat(Math.min(S.dark, S.max)) + '<i></i>'.repeat(Math.max(0, S.max - S.dark)) + '</div>';
  var v = $('.night'); if (v) v.style.opacity = .1 + .5 * S.dark / S.max;
}
function lit() { return Object.keys(S.lit).length; }
function board() {
  $('#app').className = 'svet'; $('#tokens').innerHTML = '';
  $('#art').innerHTML = '<svg viewBox="0 0 1600 700"><rect x="-1500" y="-900" width="4600" height="2500" fill="#141a44"/><path d="M-1500-900H460q-60 380-150 700t-60 400 90 300 40 1100h-1880z" fill="#182152"/><path d="M300-900q-10 640-40 860 60 130 330 100T1050 10t2050-60v-120q-1200 90-2010 120t-560 0q-90-20-90-90T470-900zM262-40q80 200 40 330t20 230 40 1100h150q10-800-50-1080t10-300 0-260z" fill="#24508f"/></svg><div class="night"></div>' +
    IDS.map(function (id, i) { return '<div class="spot" data-id="' + id + '" style="left:' + (24 + i % 5 * 314 + (Math.floor(i / 5) % 2 ? 18 : 0)) + 'px;top:' + (14 + Math.floor(i / 5) * 228) + 'px">' + img(id) + '<div class="nm2">' + L[id][0] + '</div></div>'; }).join('');
  IDS.forEach(function (id) { if (S.lit[id]) $('[data-id="' + id + '"]').classList.add('lit'); });
}
function camera(i) { var e = S && S.at ? $('[data-id="' + S.at + '"]') : null; E.fit(e ? parseFloat(e.style.left) + 145 : 300, i); }
async function light(id) {
  E.hide(); S.at = id; camera(); await sleep(400); S.lit[id] = 1; $('[data-id="' + id + '"]').classList.add('lit', 'now'); hud(); sfx.win(); E.burst('conf', 90); await sleep(1900);
  $('[data-id="' + id + '"]').classList.remove('now');
  await page(VEIL, '<div class="deed pop">' + img(id, 'wide') + '<h2 style="margin:.7rem 0 .2rem">' + L[id][0] + ' svetli!</h2><p class="lead">' + L[id][1] + '</p></div>', ['Dalje']);
}
function offer() {     // tri predloga: dva obična i jedan teži koji pali dva svetla
  var free = shuffle(IDS.filter(function (i) { return !S.lit[i]; })).slice(0, 3), t = Object.keys(M).filter(function (k) { return !M[k].ok || M[k].ok({ p: S.p, k: S.k, h: true }); });
  t = shuffle(t).sort(function (a, b) { return (S.use[a] || 0) - (S.use[b] || 0); }).slice(0, free.length); t = shuffle(t);
  return free.map(function (id, i) { return { id: id, t: t[i], h: i === 2 || S.noc > 3 }; });
}
async function round() {
  S.k = (S.round - 1) % S.p.length; S.later = S.later || []; E.store('svet', S); E.hide(); hud(); camera();
  for (var i = 0; i < S.later.length; i++) if (S.later[i].r <= S.round) { var z = S.later.splice(i--, 1)[0]; await effect(S, 'Sećate se raskrsnice?', z.t, z.x, z.i, z.d); if (S.dark >= S.max) return finish(false); }
  if (S.round % 2 === 0) { await crossroad(S); if (S.dark >= S.max) return finish(false); }
  E.hide(); hud(); camera();
  $('#bar').innerHTML = '<span class="who d">Kapiten: ' + nm(S, S.k) + '</span><button class="b main" data-af>Biraj sledeće svetlo</button><button class="b small">Meni</button>';
  var bs = $$('#bar .b'); E.lock(); E.focus(bs[0]); while (await E.clicked(bs) === 1) { await menu(); E.focus(bs[0]); }
  var o = offer();
  E.show('<div class="scr"><h2>Kapiten ' + nm(S, S.k) + ', kuda idemo?</h2><p class="lead">Neka svako kaže svoj predlog. Onda odlučuješ ti.</p><div class="props tri">' + o.map(function (x) { return '<button class="b">' + img(x.id) + '<b>' + L[x.id][0] + '</b><small>' + M[x.t].i + ' ' + M[x.t].n + '</small>' + (x.h && S.goal - lit() > 1 ? '<small class="hard">Teže, ali pali 2 svetla</small>' : '') + '</button>'; }).join('') + '</div></div>', '#141a44');
  var x = o[await E.clicked($$('#ov .b'))], m = M[x.t], c = { p: S.p, k: S.k, h: x.h }; S.use[x.t] = (S.use[x.t] || 0) + 1;
  var ok = await run(x.t, c);
  if (!ok) {
    var g = names(S).filter(function (i) { return S.p[i].iskre > 0; }), h = g.length ? await who(S, 'Nije uspelo. Šta sad?', 'Ne tražimo krivca. Neko drugi može da da svoju iskru ' + SP + ' za još jedan pokušaj.', g, 'Idemo dalje', '#7a4247') : -1;
    if (h >= 0) {
      S.p[h].iskre--; S.p[h].dao++; hud(); await page('#23306e', '<h2>Druga šansa!</h2><p class="lead">' + nm(S, h) + ' veruje ekipi. Dogovorite se: <b>šta ćete sada uraditi drugačije?</b></p>', ['Imamo plan']);
      ok = await run(x.t, c); if (ok) { S.p[h].iskre += 2; await page('#1f7a52', '<h1>Uspelo je!</h1><p class="lead">Recite naglas: „Hvala, ' + nm(S, h) + '!“<br>Iskra se vraća, i to dupla.</p>', ['Hvala!']); }
    }
  }
  if (ok) { S.p[S.k].iskre++; S.p[S.k].kap++; await light(x.id); if (x.h && S.goal - lit() > 0) { var y = IDS.filter(function (i) { return !S.lit[i]; }); if (y.length) await light(pick(y)); } }
  else { S.dark++; E.hide(); hud(); $('.lava').classList.add('hot'); sfx.boom(); E.toast('Mrak se širi…'); await sleep(1700); }
  if (lit() >= S.goal) return finish(true); if (S.dark >= S.max) return finish(false);
  S.round++; round();
}
async function run(t, c) { var m = M[t]; await page(m.c, '<div class="big-ic pop">' + m.i + '</div><h1>' + m.n + '</h1><p class="lead">' + m.d + '</p>' + (c.h ? '<p class="lead"><b>Teža varijanta</b></p>' : ''), ['Spremni smo']); return m.f(c); }
async function finish(win) {
  E.store('svet', null); if (win) { E.store('noc', Math.min(9, S.noc + 1)); $('.night').style.opacity = 0; IDS.forEach(function (id) { $('[data-id="' + id + '"]').classList.add('lit'); }); E.hide(); $('#bar').innerHTML = ''; sfx.win(); E.burst('conf', 170); await sleep(2600); }
  var md = Math.max.apply(null, S.p.map(function (p) { return p.dao; })), mk = Math.max.apply(null, S.p.map(function (p) { return p.kap; }));
  await page(win ? '#1c5f8a' : '#1a1a3a', '<h1>' + (win ? 'Beograd svetli!' : 'Mrak je jači noćas') + '</h1><p class="lead">' + (win ? 'Uspeli ste kao ekipa. Otključana je noć ' + Math.min(9, S.noc + 1) + '.' : 'Upalili ste ' + lit() + ' od ' + S.goal + '. Grad vas čeka i sutra.') + '</p><div class="pod">' + S.p.map(function (p) {
    var v = Object.keys(p.v).sort(function (a, b) { return p.v[b] - p.v[a]; }).slice(0, 2);
    return '<div>' + E.face(p.ch) + '<div class="st"><b>' + esc(p.name) + '</b><br>' + (p.dao && p.dao === md ? 'Čuva druge' : p.otvoren ? 'Ume da sasluša' : p.kap && p.kap === mk ? 'Vodi ekipu' : 'Srce ekipe') + (v.length ? '<br><br>Danas mi je bilo važno:<br><b>' + v.join('<br>') + '</b>' : '') + '</div></div>'; }).join('') + '</div>', ['Početni ekran']);
  GRAD.on = false; S = null; E.home();
}
async function menu() {
  var i = await page('#141a44', '<h2>Meni</h2><p class="lead">Partija je sačuvana na ovom uređaju.</p>', ['Nazad u igru', 'Zvuk: ' + (E.sound() ? 'uključen' : 'isključen'), 'Kako se igra', 'Početni ekran']);
  if (i === 1) E.sound(!E.sound()); if (i === 2) await rules(); if (i === 3) { location.reload(); return new Promise(function () {}); } E.hide();
}
function rules() { return page('#141a44', '<h2>Kako se igra</h2><p class="lead" style="text-align:left;max-width:48rem;font-size:1.3rem">Nestalo je struje u Beogradu. Palite svetla jedno po jedno, pre nego što mrak osvoji grad.<br><br><b>Kapiten</b> se menja svaki krug. Sasluša predloge i bira mesto.<br><b>Iskre</b> su lične. Njima daješ drugima drugu šansu, ali ne i sebi.<br><b>Raskrsnica</b> je odluka iz života. Prvo odluči sam ili sama, pa saslušaj ostale.<br><br>Nema pojedinačnog pobednika. Svaka pobeda otključava težu noć.</p>', ['Jasno']); }
async function start(team) {
  var old = E.load('svet'), noc = E.load('noc') || 1, r = 1;
  if (old) { r = await page('#141a44', '<h2>Svetla Beograda</h2><p class="lead">Imate započetu noć.</p>', ['Nastavi', 'Nova noć', 'Nazad']); if (r === 2) return E.home(); }
  if (r === 0) S = old;
  else {
    for (;;) { r = await page('#141a44', '<h1>Svetla Beograda</h1><p class="lead">Noć ' + noc + '. Grad je u mraku. Samo zajedno možete da ga upalite.</p>', ['Srednje: 7 svetala', 'Kratko: 4 svetla', 'Dugo: 11 svetala', 'Kako se igra', 'Nazad']); if (r !== 3) break; await rules(); }
    if (r === 4) return E.home();
    S = { p: team.map(function (q) { return { name: q.name, ch: q.ch, lvl: q.lvl, iskre: 2, dao: 0, kap: 0, v: {} }; }), k: 0, round: 1, noc: noc, goal: [7, 4, 11][r], max: [4, 3, 5][r] + (noc < 2 ? 1 : 0), dark: 0, lit: {}, later: [], use: {}, at: null };
  }
  GRAD.on = true; GRAD.camera = camera; board(); hud(); camera(true); round(); setTimeout(function () { camera(true); }, 60);
}
async function info() {
  var i = await page('#0e3b33', '<h2>Za roditelje</h2><p class="lead" style="text-align:left;max-width:52rem;font-size:1.15rem"><b>Prvo sam, pa zajedno.</b> Deca lakše popuste većini kad odgovaraju javno, pa svi biraju u sebi i pokazuju istovremeno. Manjina govori prva.<br><b>Zavisimo jedni od drugih.</b> U Tajnim signalima svako zna samo deo. Bez slušanja se ne može proći.<br><b>Poverenje i javno dobro.</b> U Bateriji se svima isplati da daju, ali svako je u iskušenju da ćuti.<br><b>Interes, a ne pozicija.</b> U Dogovoru pomaže pitanje „Šta je tebi važno?“.<br><b>Posledice stižu kasnije.</b> Zato raskrsnice imaju nastavak posle dva kruga.<br><br>Najviše vredi razgovor. Pitajte „Kako si to odlučio?“, a ne „Zašto nisi tačno?“. I vi ponekad promenite mišljenje pred decom.</p>', ['Nazad', 'Autori fotografija']);
  if (i === 1) await page('#0e3b33', '<h2>Fotografije</h2><p class="lead" style="font-size:1rem;text-align:left;max-width:56rem">Izvor je Wikimedia Commons. Slike su smanjene i isečene, a u igri i zatamnjene.<br><br>' + IDS.map(function (k) { var f = FOTO[k]; return '<b>' + L[k][0] + '</b>: ' + (f ? '<a href="' + f.u + '" target="_blank" rel="noopener" class="lat">' + esc(f.a) + '</a>, <span class="lat">' + f.l + '</span>' : ''); }).join('<br>') + '</p>', ['Nazad']);
  E.home();
}
TEKST.L = L; TEKST.M = M; TEKST.ZNAM = ZNAM; TEKST.MISAO = MISAO; TEKST.DIL = DIL;
window.SVET = { start: start, info: info, M: M, run: run, img: img };
})();
