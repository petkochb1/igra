/* Štampana ćirilica: sav tekst na ekranu se prebacuje u ćirilicu, pa pitanja možeš da upisuješ i latinicom i ćirilicom.
   Element sa klasom "lat" ostaje kako jeste (npr. imena autora fotografija). */
var cyr = (function () {
  var two = { 'Dž': 'Џ', 'DŽ': 'Џ', 'dž': 'џ', 'Lj': 'Љ', 'LJ': 'Љ', 'lj': 'љ', 'Nj': 'Њ', 'NJ': 'Њ', 'nj': 'њ' };
  var L = 'ABVGDĐEŽZIJKLMNOPRSTĆUFHCČŠabvgdđežzijklmnoprstćufhcčš', C = 'АБВГДЂЕЖЗИЈКЛМНОПРСТЋУФХЦЧШабвгдђежзијклмнопрстћуфхцчш', m = {};
  for (var i = 0; i < L.length; i++) m[L[i]] = C[i];
  var keep = /(°C|\bAu\b|\bAg\b|\bZl\b|\bGo\b|\baurum\b|Wikimedia Commons)/;   // simboli i nazivi koji se ne prevode
  return function (s) {
    s = String(s); if (!/[A-Za-zČĆĐŠŽčćđšž]/.test(s)) return s;
    return s.split(keep).map(function (t, i) {
      return i % 2 ? t : t.replace(/km\/h/g, 'км/ч').replace(/D[žŽ]|dž|L[jJ]|lj|N[jJ]|nj/g, function (x) { return two[x]; }).replace(/[A-Za-zČĆĐŠŽčćđšž]/g, function (x) { return m[x] || x; });
    }).join('');
  };
})();
(function () {
  function fix(n) {
    if (n.nodeType === 3) { var p = n.parentNode; if (p && (/^(SCRIPT|STYLE)$/.test(p.nodeName) || (p.closest && p.closest('.lat')))) return; var t = cyr(n.data); if (t !== n.data) n.data = t; }
    else if (n.nodeType === 1) for (var c = n.firstChild; c; c = c.nextSibling) fix(c);
  }
  new MutationObserver(function (l) { l.forEach(function (r) { if (r.type === 'characterData') fix(r.target); else for (var i = 0; i < r.addedNodes.length; i++) fix(r.addedNodes[i]); }); })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  (function deep(o) { Object.keys(o).forEach(function (k) { if (typeof o[k] === 'string') o[k] = cyr(o[k]); else deep(o[k]); }); })(SADRZAJ);   // reči moraju biti ćirilične pre igre, zbog Љ, Њ, Џ
})();
