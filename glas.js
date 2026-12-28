/* Čitanje naglas. Prvo traži snimljeni glas (glas.json + glas.bin), a ako ga nema koristi prirodan
   srpski glas samog uređaja (Microsoft Edge). Robotske glasove nikad ne koristi.
   Ekran sa klasom "tih" se ne čita, jer je na njemu tajna. */
var GLAS = (function () {
  var idx = null, deo = false, bin = null, ac = null, on = true, run = 0, busy = false, src = null, last = [], note = 0, wait = 0;
  try { on = localStorage.getItem('eks_glas') !== '0'; } catch (e) {}
  function key(s) { return cyr(s).toLowerCase().replace(/[^а-яђјљњћџ0-9]+/g, ' ').trim(); }
  fetch('glas.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return fetch('glas.bin?v=' + j.v).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { bin = b; deo = !!j.deo; idx = j.i; }); }).catch(function () {});
  function voice() { try { return speechSynthesis.getVoices().filter(function (v) { return /^sr/i.test(v.lang) && /natural/i.test(v.name); }).sort(function (a) { return /sophie/i.test(a.name) ? -1 : 1; })[0]; } catch (e) { return null; } }
  voice();
  var has = function (s) { return !!idx[key(s)]; };
  function names() {     // ime igrača -> reč koja postoji u snimku: Mama i Tata ostaju, ostali su njihov lik
    var m = {}; try { JSON.parse(localStorage.getItem('eks_tim') || '[]').forEach(function (p) { var k = key(p.name); if (!/^(мама|тата)$/.test(k)) m[k] = key(EKS.CH[p.ch].n); }); } catch (e) {} 
    if (!localStorage.getItem('eks_tim')) { m['старије'] = 'панда'; m['млађе'] = 'жаба'; } return m;
  }
  function parts(line) {     // ceo red ako postoji, inače se sklapa od najdužih poznatih delova
    if (has(line)) return [line];
    var w = key(line).split(' '), m = names(), out = [], long = false, miss = 0, i = 0;
    w = w.map(function (x) { return m[x] || (+x > 100 && +x < 200 ? 'сто ' + (x - 100) : x); }).join(' ').split(' ');
    while (i < w.length) {
      var n = Math.min(w.length - i, 45), hit = 0;
      for (; n > 0; n--) if (idx[w.slice(i, i + n).join(' ')]) { hit = n; break; }
      if (hit) { out.push(w.slice(i, i + hit).join(' ')); if (hit > 1) long = true; i += hit; } else { miss++; i++; }
    }
    if (deo && miss) return [];      // snimak još nije ceo: samo potpune rečenice
    return miss > w.length * .3 || (miss && !long && out.length < 2) ? [] : out;      // bolje ćutati nego čitati besmislicu
  }
  function plural(n, a, b, c) { var d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; }
  function lines(root) {     // sve što na ekranu piše, redom kojim piše
    if (!root || root.querySelector('.tih')) return [];
    var o = [], num = ['', 'Један', 'Два', 'Три', 'Четири'], all = function (q) { return Array.prototype.slice.call(root.querySelectorAll(q)); };
    var many = all('.props .b').length > 6, btn = all('.row .b:not(.rep)').filter(function (e) { return !e.closest('.tiles'); }).length;
    all('h1,h2,.hd,.q,.lead,.bd,.rule,.huge,.train,.opts .b,.props .b,.row .b,.cover,.st').forEach(function (e) {
      if (e.parentNode.closest('.lead,.q,.bd,.b') || e.closest('.mute,.tiles') || e.classList.contains('rep') || e.id === 'sc') return;
      if (e.closest('.row') && btn < 2 && !e.closest('.ppl')) return;                      // jedino dugme („Dalje“) se ne čita
      var add = function (t) {
        t = t.replace('Изнена-ђење', 'Изненађење');
        t = t.replace(/=\s*\?/g, ' једнако колико').replace(/(\d)\s*%/g, '$1 посто').replace(/(\d)\s*\+\s*(\d)/g, '$1 плус $2').replace(/(\d)\s*[−-]\s*(?=\d+\s+једнако)/g, '$1 минус ').replace(/(\d)\s*×\s*(\d)/g, '$1 пута $2').replace(/(\d)\s:\s(\d)/g, '$1 подељено са $2')
          .replace(/⭐\s*(\d+)(?!\s*звезд)/g, function (_, n) { return n + ' ' + plural(+n, 'звездица', 'звездице', 'звездица'); })
          .replace(/[\u2190-\u2BFF\uFE0F\u200D\u00AD]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g, ' ').replace(/\s+/g, ' ').trim();
        if (/[а-яђјљњћџА-ЯЂЈЉЊЋЏ]{2}|\d/.test(t)) o.push(t);
      };
      if (e.getAttribute('data-say')) return add(cyr(e.getAttribute('data-say')));
      if (e.classList.contains('train')) return add('Који број недостаје? ' + all('.train b').map(function (x) { return x.textContent === '?' ? 'упитник' : x.textContent; }).join(', '));
      var c = e.cloneNode(true), b = c.firstElementChild;
      if (e.classList.contains('b') && b && b.nodeName === 'B' && /^\s*\d\s*$/.test(b.textContent) && e.closest('.opts')) { if (num[+b.textContent]) o.push(num[+b.textContent]); c.removeChild(b); }
      if (many) Array.prototype.forEach.call(c.querySelectorAll('small'), function (x) { x.parentNode.removeChild(x); });
      Array.prototype.forEach.call(c.querySelectorAll('br,small,.st span'), function (x) { x.parentNode.insertBefore(document.createTextNode('\n'), x); if (x.nodeName !== 'BR') x.parentNode.insertBefore(document.createTextNode('\n'), x.nextSibling); });
      Array.prototype.forEach.call(c.querySelectorAll('.coin,.isk'), function (x) { x.parentNode.replaceChild(document.createTextNode(x.className === 'coin' ? '¤' : ' '), x); });
      c.textContent.split('\n').forEach(function (t) { add((t.match(/¤/g) || []).length > 2 ? t.replace(/¤/g, ' ') : t.replace(/¤\s*(\d+)/g, function (_, n) { return n + ' ' + plural(+n, 'новчић', 'новчића', 'новчића'); }).replace(/¤/g, ' ')); });
    });
    return o;
  }
  function stop() { run++; busy = false; if (src) { try { src.stop(); } catch (e) {} src = null; } try { speechSynthesis.cancel(); } catch (e) {} }
  function clip(s) {
    return new Promise(function (res) {
      var a = idx[key(s)];
      ac.decodeAudioData(bin.slice(a[0], a[0] + a[1]), function (buf) { src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.onended = res; src.start(); }, res);
    });
  }
  function live(s, v) {
    return new Promise(function (res) { var u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.rate = .95; u.onend = u.onerror = res; setTimeout(res, 5000 + s.length * 130); speechSynthesis.speak(u); });
  }
  async function speak(list) {
    stop(); last = list; if (!on || !list.length) return; var me = run, v = null, q = list, gap = [];
    if (idx) { q = []; list.forEach(function (l, n) { var x = parts(l); if (deo && /^(Један|Два|Три|Четири)$/.test(l) && !(list[n + 1] && parts(list[n + 1]).length)) x = []; if (x.length) { q = q.concat(x); x.forEach(function (_, i) { gap.push(i === x.length - 1 ? 260 : 20); }); } }); if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} } }
    else { v = voice(); if (!v) return; }
    if (!q.length) return; busy = true;
    // ako uređaj ne pusti zvuk, tajmer ne sme zauvek da čeka
    var guard = setTimeout(function () { if (me === run) busy = false; }, 90000);
    for (var i = 0; i < q.length && me === run; i++) { await (idx ? clip(q[i]) : live(q[i], v)); if (me === run) await new Promise(function (r) { setTimeout(r, gap[i] || 200); }); }
    clearTimeout(guard); if (me === run) busy = false;
  }
  return {
    key: key, lines: lines, parts: parts, test: function (i, d) { idx = i; deo = !!d; }, speak: speak, stop: stop, busy: function () { return busy; },
    can: function () { return !!idx || !!voice(); },
    on: function (v) { if (v !== undefined) { on = v; try { localStorage.setItem('eks_glas', v ? '1' : '0'); } catch (e) {} if (!v) stop(); } return on; },
    say: function (l) { if (on && GLAS.can()) return speak(l.map(cyr)); },                     // traka na dnu
    toast: function (t) { if (!on || !GLAS.can()) return; note = Date.now() + 4000; speak([cyr(t)]).then(function () { note = 0; }); },
    screen: function (ov) {     // poziva se kad se pojavi novi ekran; poruka sa table se prvo izgovori do kraja
      if (note > Date.now()) { var mine = ++wait; setTimeout(function () { if (mine === wait) GLAS.screen(ov); }, 120); return; }
      note = 0; wait++; stop(); var me = run;
      setTimeout(function () {
        if (me !== run || ov.hidden) return; var l = lines(ov); if (!l.length || !on || !GLAS.can()) return;
        var b = document.createElement('button'); b.className = 'b rep'; b.setAttribute('aria-label', 'Понови читање'); b.textContent = '🔊'; b.onclick = function () { speak(l); };
        (ov.querySelector('.scr') || ov).appendChild(b); speak(l);
      }, 120);
    }
  };
})();
