/* Čitanje naglas. Prvo traži snimljeni glas (glas.json + glas.bin), a ako ga nema koristi prirodan
   srpski glas samog uređaja (Microsoft Edge). Robotske glasove nikad ne koristi.
   Ekran sa klasom "tih" se ne čita, jer je na njemu tajna. */
var GLAS = (function () {
  var idx = null, bin = null, ac = null, on = true, run = 0, busy = false, src = null, last = [];
  try { on = localStorage.getItem('eks_glas') !== '0'; } catch (e) {}
  function key(s) { return cyr(s).toLowerCase().replace(/[^а-яђјљњћџ0-9]+/g, ' ').trim(); }
  fetch('glas.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return fetch('glas.bin?v=' + j.v).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { bin = b; idx = j.i; }); }).catch(function () {});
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
    w = w.map(function (x) { return m[x] || x; });
    while (i < w.length) {
      var n = Math.min(w.length - i, 45), hit = 0;
      for (; n > 0; n--) if (idx[w.slice(i, i + n).join(' ')]) { hit = n; break; }
      if (hit) { out.push(w.slice(i, i + hit).join(' ')); if (hit > 1) long = true; i += hit; } else { miss++; i++; }
    }
    return miss > w.length * .3 || (!long && out.length < 2) ? [] : out;      // bolje ćutati nego čitati besmislicu
  }
  function lines(root) {
    if (!root || root.querySelector('.tih')) return [];
    var o = [], num = ['', 'Један', 'Два', 'Три', 'Четири'];
    Array.prototype.forEach.call(root.querySelectorAll('h1,h2,.hd,.q,.lead,.sit,.opts .b,.cover'), function (e) {
      if (e.parentNode.closest('.lead,.q') || e.closest('.mute')) return;
      var c = e.cloneNode(true), b = c.firstElementChild;
      Array.prototype.forEach.call(c.querySelectorAll('br'), function (x) { x.parentNode.replaceChild(document.createTextNode('\n'), x); });
      if (e.classList.contains('b')) { if (b && b.nodeName === 'B' && /^\s*\d\s*$/.test(b.textContent)) { if (num[+b.textContent]) o.push(num[+b.textContent]); c.removeChild(b); } var sm = c.querySelector('small'); if (sm) sm.parentNode.replaceChild(document.createTextNode('\n' + sm.textContent), sm); }
      c.textContent.split('\n').forEach(function (t) { t = t.replace(/[\u2190-\u2BFF\uFE0F\u200D]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g, ' ').replace(/\s+/g, ' ').trim(); if (/[а-яђјљњћџА-ЯЂЈЉЊЋЏ]{2}/.test(t)) o.push(t); });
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
    stop(); last = list; if (!on || !list.length) return; var me = run, v = null, q = list;
    if (idx) { q = []; list.forEach(function (l) { q = q.concat(parts(l)); }); if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} } }
    else { v = voice(); if (!v) return; }
    if (!q.length) return; busy = true;
    // ako uređaj ne pusti zvuk, tajmer ne sme zauvek da čeka
    var guard = setTimeout(function () { if (me === run) busy = false; }, 90000);
    for (var i = 0; i < q.length && me === run; i++) { await (idx ? clip(q[i]) : live(q[i], v)); if (me === run) await new Promise(function (r) { setTimeout(r, 180); }); }
    clearTimeout(guard); if (me === run) busy = false;
  }
  return {
    key: key, lines: lines, speak: speak, stop: stop, busy: function () { return busy; },
    can: function () { return !!idx || !!voice(); },
    on: function (v) { if (v !== undefined) { on = v; try { localStorage.setItem('eks_glas', v ? '1' : '0'); } catch (e) {} if (!v) stop(); } return on; },
    screen: function (ov) {     // poziva se kad se pojavi novi ekran
      stop(); var me = run;
      setTimeout(function () {
        if (me !== run || ov.hidden) return; var l = lines(ov); if (!l.length || !on || !GLAS.can()) return;
        var b = document.createElement('button'); b.className = 'b rep'; b.setAttribute('aria-label', 'Понови читање'); b.textContent = '🔊'; b.onclick = function () { speak(l); };
        (ov.querySelector('.scr') || ov).appendChild(b); speak(l);
      }, 120);
    }
  };
})();
