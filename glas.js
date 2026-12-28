/* Čitanje naglas. Prvo traži snimljeni glas (glas.json + glas.bin), a ako ga nema koristi prirodan
   srpski glas samog uređaja (Microsoft Edge). Robotske glasove nikad ne koristi.
   Ekran sa klasom "tih" se ne čita, jer je na njemu tajna. */
var GLAS = (function () {
  var idx = null, bin = null, ac = null, on = true, run = 0, busy = false, src = null, nxt = null, toasting = false, pend = null, wait = 0;
  try { on = localStorage.getItem('eks_glas') !== '0'; } catch (e) {}
  function key(s) { return cyr(s).toLowerCase().replace(/[^а-яђјљњћџ0-9]+/g, ' ').trim(); }
  fetch('glas.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return fetch('glas.bin?v=' + j.v).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { bin = b; idx = j.i; }); }).catch(function () {});
  function voice() { try { return speechSynthesis.getVoices().filter(function (v) { return /^sr/i.test(v.lang) && /natural/i.test(v.name); }).sort(function (a) { return /sophie/i.test(a.name) ? -1 : 1; })[0]; } catch (e) { return null; } }
  voice();
  function nameMap(k) {     // ime igrača -> reč koja postoji u snimku: Mama i Tata ostaju, ostali su njihov lik
    k = ' ' + k + ' '; var t = null; try { t = JSON.parse(localStorage.getItem('eks_tim')); } catch (e) {}
    if (window.ZVER && ZVER.on && ZVER.names()) t = ZVER.names();      // u toj igri zverke se dele iznova
    (t || [{ name: 'старије', ch: 1 }, { name: 'млађе', ch: 2 }]).forEach(function (p) { var n = key(p.name); if (n && !/^(мама|тата)$/.test(n)) k = k.split(' ' + n + ' ').join(' ' + key(EKS.CH[p.ch].n) + ' '); });
    return k.trim();
  }
  // Čita se samo cela snimljena rečenica, nikad sklapanje od delova. "a||b" znači: ako a nije snimljeno, probaj b.
  function find(line) {
    var a = line.split('||'); for (var i = 0; i < a.length; i++) { var k = key(a[i]); if (idx[k]) return k; k = nameMap(k); if (idx[k]) return k; } return '';
  }
  function parts(line) { var k = find(line); return k ? [k] : []; }
  function plural(n, a, b, c) { var d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; }
  function clean(t) {
    return cyr(t).replace(/⭐\s*(\d+)(?!\s*звезд)/g, function (_, n) { return +n === 1 ? 'једну звездицу' : n + ' ' + plural(+n, 'звездицу', 'звездице', 'звездица'); })
      .replace(/[\u2190-\u2BFF\uFE0F\u200D\u00AD]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function lines(root) {     // podrazumevano: naslov i glavni tekst. Dugmad se ne čitaju. Posebni ekrani zadaju tekst kroz GLAS.next
    if (!root || root.querySelector('.tih,.home')) return [];
    var o = [];
    Array.prototype.forEach.call(root.querySelectorAll('h1,h2,.hd,.q,.lead,.rule'), function (e) {
      if (e.parentNode.closest('.lead,.q')) return;
      var c = e.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll('br'), function (x) { x.parentNode.replaceChild(document.createTextNode('\n'), x); });
      Array.prototype.forEach.call(c.querySelectorAll('.coin'), function (x) { x.parentNode.replaceChild(document.createTextNode('¤'), x); });
      c.textContent.split('\n').forEach(function (t) { o.push(t.replace(/¤\s*(\d+)/g, function (_, n) { return n + ' ' + plural(+n, 'новчић', 'новчића', 'новчића'); }).replace(/¤/g, ' ')); });
    });
    return o;
  }
  function ready(l) { l = l.filter(Boolean).map(clean).filter(function (t) { return /[а-яђјљњћџ]{2}/i.test(t); }); if (window.GLASLOG) l.forEach(function (t) { GLASLOG[t] = 1; }); return l; }
  function hush() { run++; busy = false; if (src) { try { src.stop(); } catch (e) {} src = null; } try { speechSynthesis.cancel(); } catch (e) {} }
  function stop() { wait++; if (!toasting) hush(); }      // poruka sa table se uvek izgovori do kraja
  function after(f) {     // sačekaj da se poruka izgovori; novi zahtev poništava stari
    var me = ++wait, t = 0; (function go() { if (me !== wait) return; if (toasting && t++ < 130) return setTimeout(go, 100); f(me); })();
  }
  function clip(s) {
    return new Promise(function (res) {
      var a = idx[s];
      ac.decodeAudioData(bin.slice(a[0], a[0] + a[1]), function (buf) { src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.onended = res; src.start(); }, res);
    });
  }
  function live(s, v) {
    return new Promise(function (res) { var u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.rate = .95; u.onend = u.onerror = res; setTimeout(res, 5000 + s.length * 130); speechSynthesis.speak(u); });
  }
  async function speak(list) {
    hush(); if (!on || !list.length) return; var me = run, v = null, q;
    if (idx) { q = list.map(find).filter(Boolean); if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} } }
    else { v = voice(); if (!v) return; q = list.map(function (t) { return t.split('||')[0]; }); }
    if (!q.length) return; busy = true;
    // ako uređaj ne pusti zvuk, tajmer ne sme zauvek da čeka
    var guard = setTimeout(function () { if (me === run) busy = false; }, 90000);
    for (var i = 0; i < q.length && me === run; i++) { await (idx ? clip(q[i]) : live(q[i], v)); if (me === run) await new Promise(function (r) { setTimeout(r, 260); }); }
    clearTimeout(guard); if (me === run) busy = false;
  }
  function toast(t) {
    if (!on || !can()) return; if (toasting) { pend = t; return; }
    wait++; toasting = true; Promise.race([speak([t]), new Promise(function (r) { setTimeout(r, 12000); })]).then(function () { toasting = false; var p = pend; pend = null; if (p) toast(p); });
  }
  function can() { return !!idx || !!voice(); }
  return {
    key: key, clean: clean, lines: lines, parts: parts, test: function (i) { idx = i; }, speak: speak, stop: stop, busy: function () { return busy; }, can: can,
    on: function (v) { if (v !== undefined) { on = v; try { localStorage.setItem('eks_glas', v ? '1' : '0'); } catch (e) {} if (!v) hush(); } return on; },
    next: function (l) { nxt = l; },                                  // šta tačno da se kaže na sledećem ekranu
    say: function (l) { l = ready(l); if (on && can()) after(function () { speak(l); }); },
    toast: function (t) { t = ready([t])[0]; if (t) toast(t); },
    screen: function (ov) {     // poziva se kad se pojavi novi ekran
      var l = ready(nxt || lines(ov)); nxt = null; stop();
      if (!l.length || !on || !can()) return;
      after(function (me) { setTimeout(function () {
        if (me !== wait || ov.hidden) return; if (idx && !l.some(find)) return;
        var b = document.createElement('button'); b.className = 'b rep'; b.setAttribute('aria-label', 'Понови читање'); b.textContent = '🔊'; b.onclick = function () { speak(l); };
        (ov.querySelector('.scr') || ov).appendChild(b); speak(l);
      }, 120); });
    }
  };
})();
