/* Ne ljuti se, zverko!: 3D prikaz (tabla, životinje, oružja, kamera). Pravila su u zverke.js.
   Three.js r128 namerno: novije verzije ne rade u browseru televizora iz 2019. */
window.ZV3 = function (stage, opt) {
'use strict';
var T3 = window.THREE, PI = Math.PI, SX = opt.sx, SZ = 1.06;
var fast = opt.fast;                       // provera bez crtanja: sve animacije su trenutne
var scene = new T3.Scene(), cam = new T3.PerspectiveCamera(32, 1, .5, 200), ren = null, cv = document.createElement('canvas');
var tier = opt.tier || 0;
cv.className = 'tabla3d'; stage.appendChild(cv);
if (!fast) ren = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });

/* ---------- pomoćno: više oblika u jednu geometriju sa bojama ---------- */
var _m = new T3.Matrix4(), _q = new T3.Quaternion(), _e = new T3.Euler();
function Mk() { this.p = []; this.n = []; this.c = []; }
Mk.prototype.add = function (g, color, x, y, z, sx, sy, sz, rx, ry, rz) {
  g = g.index ? g.toNonIndexed() : g.clone(); sx = sx || 1; sy = sy || sx; sz = sz || sx;
  _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _m.compose(new T3.Vector3(x || 0, y || 0, z || 0), _q, new T3.Vector3(sx, sy, sz)); g.applyMatrix4(_m);
  var P = g.attributes.position.array, N = g.attributes.normal.array, col = new T3.Color(color);
  for (var i = 0; i < P.length; i += 3) { this.p.push(P[i], P[i + 1], P[i + 2]); this.n.push(N[i], N[i + 1], N[i + 2]); this.c.push(col.r, col.g, col.b); }
  return this;
};
Mk.prototype.geo = function () {
  var g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(this.c, 3)); return g;
};
var SPH = new T3.SphereGeometry(1, 16, 12), CONE = new T3.ConeGeometry(1, 1, 14), CYL = new T3.CylinderGeometry(1, 1, 1, 18), BOX = new T3.BoxGeometry(1, 1, 1), TOR = new T3.TorusGeometry(1, .3, 8, 18), ARC = new T3.TorusGeometry(1, .16, 6, 14, PI);
function rbox(w, d, h, r, b) {      // zaobljena ploča, gornja strana na y = 0
  var s = new T3.Shape(), x = w / 2 - b, y = d / 2 - b; r = Math.min(r, x, y);
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  var g = new T3.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 5 });
  g.rotateX(-PI / 2); g.computeBoundingBox(); g.translate(0, -g.boundingBox.max.y, 0); return g;
}
var MAT = new T3.MeshPhongMaterial({ vertexColors: true, shininess: 28, specular: 0x222222 });
var FLAT = new T3.MeshLambertMaterial({ vertexColors: true });
var OUT = new T3.MeshBasicMaterial({ color: 0x1b1740, side: T3.BackSide });
OUT.onBeforeCompile = function (s) { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.026;'); };
var outlines = [];
function thing(g, noLine) {
  var o = new T3.Group(), m = new T3.Mesh(g, MAT); m.castShadow = true; o.add(m); o.body = m;
  if (!noLine) { var l = new T3.Mesh(g, OUT); l.visible = tier < 2; outlines.push(l); o.add(l); }
  return o;
}

/* ---------- životinje: 0 lisica, 1 panda, 2 žaba, 3 sova, 4 lav, 5 zec ---------- */
function animal(ch, color) {
  var k = new Mk(), INK = '#1b1740', skin = ['#f28c38', '#ffffff', '#5fcb55', '#94663f', '#ffcf5a', '#ece8f5'][ch], paw = ['#5a2a14', '#1b1740', '#5fcb55', '#ffb400', '#ffcf5a', '#ece8f5'][ch];
  k.add(SPH, color, 0, .36, 0, .32, .34, .29);
  k.add(SPH, ch === 1 ? '#ffffff' : ch === 3 ? '#fff3d1' : '#fff3d1', 0, .34, .1, .22, .25, .22);
  [-1, 1].forEach(function (s) { k.add(SPH, paw, s * .15, .07, .09, .12, .085, .16); k.add(SPH, ch === 3 ? '#7b5236' : paw, s * .32, .42, .06, .09, ch === 3 ? .22 : .15, .1, 0, 0, s * .5); });
  var Y = .92;
  if (ch === 4) { for (var a = 0; a < 11; a++) k.add(SPH, a % 2 ? '#b35a1b' : '#c96a24', Math.cos(a / 11 * PI * 2) * .33, Y + Math.sin(a / 11 * PI * 2) * .33, -.05, .17); k.add(SPH, '#b35a1b', 0, Y, -.12, .38, .38, .26); }
  k.add(SPH, skin, 0, Y, 0, ch === 2 ? .39 : .35, ch === 2 ? .29 : .33, .32);
  function eyes(x, y, z, r) { [-1, 1].forEach(function (s) { k.add(SPH, '#ffffff', s * x, y, z, r); k.add(SPH, INK, s * x * .94, y, z + r * .55, r * .62); k.add(SPH, '#ffffff', s * x * .94 + r * .2, y + r * .28, z + r * 1.06, r * .2); }); }
  if (ch === 0) {
    [-1, 1].forEach(function (s) { k.add(CONE, '#f28c38', s * .22, Y + .34, -.02, .14, .34, .1, 0, 0, -s * .25); k.add(CONE, '#5a2a14', s * .235, Y + .37, .045, .075, .22, .04, 0, 0, -s * .25); k.add(SPH, '#ffffff', s * .17, Y - .11, .17, .17, .14, .16); });
    k.add(CONE, '#ffffff', 0, Y - .08, .36, .12, .24, .1, PI / 2); k.add(SPH, INK, 0, Y - .06, .48, .055); eyes(.14, Y + .07, .26, .085);
    k.add(SPH, '#f28c38', .1, .34, -.36, .14, .15, .26, .6); k.add(SPH, '#ffffff', .14, .5, -.56, .1, .12, .13, .6);
  }
  if (ch === 1) {
    [-1, 1].forEach(function (s) { k.add(SPH, INK, s * .27, Y + .27, -.03, .13, .13, .09); k.add(SPH, INK, s * .14, Y + .03, .22, .115, .14, .1, 0, 0, s * .5); });
    eyes(.135, Y + .05, .28, .068); k.add(SPH, INK, 0, Y - .07, .33, .055, .04, .04); k.add(ARC, INK, 0, Y - .11, .315, .06, .05, .06, 0, 0, PI);
  }
  if (ch === 2) {
    [-1, 1].forEach(function (s) { k.add(SPH, '#53b94a', s * .2, Y + .24, .06, .15); k.add(SPH, '#ff9d8a', s * .27, Y - .07, .2, .06, .05, .05); });
    eyes(.2, Y + .26, .14, .1); k.add(ARC, INK, 0, Y - .02, .27, .19, .11, .16, .2, 0, PI);
  }
  if (ch === 3) {
    [-1, 1].forEach(function (s) { k.add(CONE, '#7b5236', s * .23, Y + .31, .02, .1, .28, .08, 0, 0, -s * .5); k.add(CYL, '#fff3d1', s * .145, Y + .03, .25, .16, .1, .16, PI / 2); });
    eyes(.14, Y + .04, .28, .1); k.add(CONE, '#ffb400', 0, Y - .1, .36, .065, .16, .07, PI * .8);
  }
  if (ch === 4) {
    [-1, 1].forEach(function (s) { k.add(SPH, '#ffcf5a', s * .27, Y + .27, .04, .09); });
    k.add(SPH, '#fff3d1', 0, Y - .1, .26, .15, .1, .1); k.add(SPH, INK, 0, Y - .03, .35, .06, .04, .04); eyes(.135, Y + .07, .27, .08);
    k.add(CYL, '#ffcf5a', .12, .3, -.36, .035, .36, .035, 1); k.add(SPH, '#b35a1b', .12, .42, -.54, .09);
  }
  if (ch === 5) {
    [-1, 1].forEach(function (s) { k.add(SPH, '#ece8f5', s * .15, Y + .5, -.02, .1, .34, .07, 0, 0, -s * .16); k.add(SPH, '#ffb3c7', s * .152, Y + .5, .035, .055, .25, .035, 0, 0, -s * .16); });
    eyes(.14, Y + .05, .26, .085); k.add(SPH, '#ff7a9c', 0, Y - .05, .33, .05, .035, .04); k.add(BOX, '#ffffff', 0, Y - .16, .31, .1, .09, .03); k.add(SPH, '#ffffff', 0, .3, -.32, .12);
  }
  return k.geo();
}

/* ---------- tabla ---------- */
var LOOP = [], i, LANE = [[1, 0], [0, 1], [-1, 0], [0, -1]], YARD = [[1.45, 1.45], [8.55, 1.45], [8.55, 8.55], [1.45, 8.55]];
(function () {
  function go(c, r, dc, dr, n) { for (var q = 0; q < n; q++) LOOP.push([c + dc * q, r + dr * q]); }
  go(0, 4, 1, 0, 4); go(4, 4, 0, -1, 4); go(4, 0, 1, 0, 2); go(6, 0, 0, 1, 4); go(6, 4, 1, 0, 4); go(10, 4, 0, 1, 2); go(10, 6, -1, 0, 4); go(6, 6, 0, 1, 4); go(6, 10, -1, 0, 2); go(4, 10, 0, -1, 4); go(4, 6, -1, 0, 4); go(0, 6, 0, -1, 2);
})();
function W(c, r) { return new T3.Vector3((c - 5) * SX, 0, (r - 5) * SZ); }
function cell(i) { var a = LOOP[(i % 40 + 40) % 40]; return W(a[0], a[1]); }
function lane(seat, d) { var a = LOOP[(seat * 10 + 39) % 40], l = LANE[seat]; return W(a[0] + l[0] * (d + 1), a[1] + l[1] * (d + 1)); }
function yard(seat, j, n) {
  var y = YARD[seat], o = n === 2 ? [[-.68, 0], [.68, 0]] : n === 3 ? [[-.72, -.62], [.72, -.62], [0, .66]] : [[-.7, -.68], [.7, -.68], [-.7, .68], [.7, .68]];
  return W(y[0], y[1]).add(new T3.Vector3(o[j][0] * SX, .1, o[j][1] * SZ));
}
function chevron(k, i, color, y) {       // strelica u smeru kretanja
  var a = cell(i), b = cell(i + 1), d = Math.atan2(b.x - a.x, b.z - a.z);
  [-.13, .13].forEach(function (off) { [-1, 1].forEach(function (s) {
    var lx = s * .11, lz = off, x = a.x + Math.cos(d) * lx + Math.sin(d) * lz, z = a.z - Math.sin(d) * lx + Math.cos(d) * lz; k.add(BOX, color, x, y, z, .1, .05, .3, 0, d - s * .75, 0);
  }); });
}
(function board() {
  var k = new Mk(), hw = 11 * SX + 1.5, hd = 11 * SZ + 1.3, seats = {}; opt.seats.forEach(function (s) { seats[s.seat] = s; });
  k.add(rbox(hw + .5, hd + .5, 1.5, 2.2, .3), '#8a5a34', 0, -.42, 0); k.add(rbox(hw - 1.6, hd - 1.6, 1.3, 2.4, .4), '#6e4527', 0, -1.7, 0);
  k.add(rbox(hw + .8, hd + .8, .42, 2.3, .14), '#6cc04a', 0, -.12, 0);
  k.add(rbox(hw - .3, hd - .3, .1, 1.9, .03), '#7fd05a', 0, -.07, 0);
  var tile = rbox(SX * .9, SZ * .9, .26, .2, .05);
  LOOP.forEach(function (_, i) {
    var p = cell(i), st = i % 10 === 0 && seats[i / 10], c = opt.black(i) ? '#221d33' : st ? st.color : i % 10 === 0 ? '#d9c9a0' : i % 2 ? '#fff3d1' : '#f6e2b0';
    k.add(tile, c, p.x, .1, p.z); if (opt.black(i)) chevron(k, i, '#ffc928', .12); if (st) chevron(k, i, '#ffffff', .12);
  });
  for (var s = 0; s < 4; s++) {
    var q = seats[s], y = W(YARD[s][0], YARD[s][1]), dark = q ? new T3.Color(q.color).lerp(new T3.Color('#1b1740'), .25) : new T3.Color('#5aa83e');
    if (q) {
      k.add(rbox(SX * 3.3, SZ * 3.2, .34, .35, .08), dark, y.x, .04, y.z); k.add(rbox(SX * 3, SZ * 2.9, .1, .28, .03), q.color, y.x, .08, y.z);
      for (var j = 0; j < opt.n; j++) { var o = yard(s, j, opt.n); k.add(rbox(SX * 1.02, SZ * 1.02, .1, .16, .03), '#fff3d1', o.x, .13, o.z); }
      for (var d = 0; d < 4; d++) { var l = lane(s, d); k.add(tile, q.color, l.x, .1, l.z); k.add(rbox(SX * .55, SZ * .55, .06, .1, .02), d >= 4 - opt.n ? '#ffffff' : dark, l.x, .125, l.z); }
    } else { tree(k, y.x - .9, y.z - .3, 1.15); tree(k, y.x + .9, y.z + .5, 1.4); rock(k, y.x, y.z + .9, 1.2); shroom(k, y.x + .2, y.z - .8, 1.2); }
  }
  // pehar na sredini
  k.add(CYL, '#8a93a8', 0, .12, 0, .5, .24, .46); k.add(CYL, '#cfd5e0', 0, .28, 0, .38, .12, .35);
  k.add(CYL, '#ffc928', 0, .38, 0, .17, .08, .17).add(CYL, '#ffc928', 0, .5, 0, .06, .22, .06).add(SPH, '#ffc928', 0, .82, 0, .27, .27, .27).add(CYL, '#ffd95a', 0, .98, 0, .29, .1, .29).add(CYL, '#d18a0c', 0, 1.035, 0, .23, .02, .23);
  [-1, 1].forEach(function (s) { k.add(TOR, '#ffc928', s * .31, .82, 0, .13); });
  // ukrasi po obodu ostrva
  var X = hw / 2 - .15, Z = hd / 2 - .1;
  [[-X + .1, -Z + .5, 1.1], [X - .2, -Z + .4, 1.25], [-X + 1.3, -Z, .85], [X - 1.5, -Z, .9]].forEach(function (t) { tree(k, t[0], t[1], t[2]); });
  rock(k, -X, 2.6 * SZ, .9); rock(k, X, -2.8 * SZ, 1); shroom(k, X - .1, 2.9 * SZ, 1); shroom(k, -X + .1, -2.7 * SZ, 1); rock(k, X - .7, Z - .2, .8); shroom(k, -X + .8, Z - .2, .9);
  for (var f = 0; f < 26; f++) { var side = f % 4, t = ((f * 37) % 100) / 50 - 1; flower(k, side < 2 ? t * X * .92 : (side === 2 ? -1 : 1) * X, side < 2 ? (side ? 1 : -1) * Z : t * Z * .9, ['#ff8fb5', '#ffffff', '#ffc928', '#b79bff'][f % 3 + (f % 7 === 0 ? 1 : 0)]); }
  var m = new T3.Mesh(k.geo(), FLAT); m.receiveShadow = true; m.castShadow = true; scene.add(m);
  function tree(k, x, z, s) { k.add(CYL, '#7a4a24', x, .22 * s, z, .1 * s, .5 * s, .1 * s); k.add(SPH, '#2f9455', x, .78 * s, z, .42 * s, .4 * s, .4 * s); k.add(SPH, '#46b35c', x - .12 * s, 1.02 * s, z + .1 * s, .27 * s); k.add(SPH, '#3aa562', x + .2 * s, .9 * s, z + .08 * s, .23 * s); }
  function rock(k, x, z, s) { k.add(new T3.DodecahedronGeometry(1, 0), '#a7adba', x, .08, z, .3 * s, .22 * s, .26 * s, .3, .5); k.add(new T3.DodecahedronGeometry(1, 0), '#8e95a5', x + .28 * s, .03, z + .1, .17 * s, .14 * s, .17 * s); }
  function shroom(k, x, z, s) { k.add(CYL, '#fff3d1', x, .12 * s, z, .09 * s, .3 * s, .09 * s); k.add(new T3.SphereGeometry(1, 14, 7, 0, PI * 2, 0, PI / 2), '#e0452f', x, .24 * s, z, .27 * s, .24 * s, .27 * s); [[.1, .1], [-.12, .08], [0, -.12]].forEach(function (d) { k.add(SPH, '#ffffff', x + d[0] * s, .43 * s, z + d[1] * s, .045 * s); }); }
  function flower(k, x, z, c) { k.add(CYL, '#2f9455', x, .02, z, .018, .2, .018); for (var a = 0; a < 5; a++) k.add(SPH, c, x + Math.cos(a * 1.257) * .065, .13, z + Math.sin(a * 1.257) * .065, .05, .03, .05); k.add(SPH, '#ffb400', x, .15, z, .04); }
})();
var sea = new T3.Mesh(new T3.CircleGeometry(70, 40), new T3.MeshBasicMaterial({ color: 0x2fa3d6 })); sea.rotation.x = -PI / 2; sea.position.y = -2.1; scene.add(sea);
var foam = []; for (i = 0; i < 3; i++) { var fm = new T3.Mesh(rbox(11 * SX + 2.6 + i * 1.5, 11 * SZ + 2.4 + i * 1.5, .02, 2.8, 0), new T3.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: .34 - i * .1 })); fm.position.y = -2.06 + (2 - i) * .012; scene.add(fm); foam.push(fm); }
var clouds = []; (function () { var k = new Mk(); [[0, 0, 0, .7], [.7, -.1, .1, .5], [-.7, -.12, 0, .52], [.25, .3, -.1, .5]].forEach(function (c) { k.add(SPH, '#ffffff', c[0], c[1], c[2], c[3], c[3] * .7, c[3] * .8); }); var g = k.geo(); for (var i = 0; i < 4; i++) { var c = new T3.Mesh(g, FLAT); c.position.set(-14 + i * 8, i % 2 ? 1.5 : .2, -10 - (i % 3) * 2); c.scale.setScalar(1 + (i % 2) * .5); scene.add(c); clouds.push(c); } })();
scene.add(new T3.HemisphereLight(0xffffff, 0x9fc98a, .6));
var sun = new T3.DirectionalLight(0xfff0d0, .46); sun.position.set(-7, 14, 7); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); var sc = sun.shadow.camera; sc.left = -11; sc.right = 11; sc.top = 10; sc.bottom = -10; sc.far = 40; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);

/* ---------- predmeti ---------- */
function tex(sz, draw) { var c = document.createElement('canvas'); c.width = c.height = sz; draw(c.getContext('2d'), sz); var t = new T3.CanvasTexture(c); t.anisotropy = 4; return t; }
var crateTex = tex(128, function (g) { g.fillStyle = '#c98a45'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#8a5526'; g.lineWidth = 14; g.strokeRect(7, 7, 114, 114); g.fillStyle = '#fff3d1'; g.strokeStyle = '#1b1740'; g.font = '900 92px Rubik,Arial Black,sans-serif'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeText('?', 64, 97); g.fillText('?', 64, 97); });
var crateMat = new T3.MeshLambertMaterial({ map: crateTex });
var PROP = {
  net: function () { var k = new Mk(); for (var i = -3; i <= 3; i++) { k.add(BOX, '#b0592a', i * .15, 0, 0, .045, .04, .98); k.add(BOX, '#c96f35', 0, .01, i * .15, .98, .04, .045); } [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { k.add(SPH, '#e0452f', c[0] * .47, .04, c[1] * .47, .1); }); return k.geo(); },
  ban: function () { var k = new Mk(); for (var a = 0; a < 4; a++) { var t = a * PI / 2 + .4; k.add(SPH, '#ffd23f', Math.sin(t) * .22, .05, Math.cos(t) * .22, .09, .05, .24, .25, t); } k.add(SPH, '#fff0a8', 0, .1, 0, .12, .09, .12); k.add(CYL, '#8a5a24', 0, .22, 0, .04, .16, .04, .2); return k.geo(); },
  torta: function () { var k = new Mk(); k.add(CYL, '#c77b4a', 0, 0, 0, .3, .2, .3).add(CYL, '#ffd9e6', 0, .13, 0, .31, .08, .31); for (var a = 0; a < 7; a++) k.add(SPH, '#ffffff', Math.cos(a * .9) * .24, .2, Math.sin(a * .9) * .24, .08); k.add(SPH, '#e0243f', 0, .24, 0, .1); return k.geo(); },
  balon: function () { return new Mk().add(SPH, '#36a9f2', 0, 0, 0, .28, .33, .28).add(CONE, '#1f86cc', 0, .36, 0, .08, .12, .08, PI).add(SPH, '#c9ecff', -.1, .12, .2, .07, .1, .04).geo(); },
  kokoska: function () { var k = new Mk(); k.add(SPH, '#ffffff', 0, .38, 0, .28, .28, .34).add(SPH, '#ffffff', 0, .72, .2, .19).add(SPH, '#e0243f', 0, .93, .2, .05, .1, .09).add(SPH, '#e0243f', 0, .9, .1, .05, .08, .07).add(CONE, '#ffb400', 0, .7, .44, .07, .16, .07, PI / 2).add(SPH, '#e0243f', 0, .58, .38, .05, .08, .04);
    [-1, 1].forEach(function (s) { k.add(SPH, '#ffffff', s * .1, .78, .34, .075).add(SPH, '#1b1740', s * .1, .78, .4, .04).add(SPH, '#e8e4f0', s * .27, .42, -.02, .07, .16, .22).add(CYL, '#ffb400', s * .1, .08, 0, .03, .2, .03).add(BOX, '#ffb400', s * .1, .01, .06, .12, .03, .18); }); k.add(CONE, '#ffffff', 0, .55, -.36, .13, .3, .1, -.7); return k.geo(); },
  magnet: function () { var k = new Mk(); k.add(new T3.TorusGeometry(.26, .1, 10, 18, PI), '#e0243f', 0, 0, 0); [-1, 1].forEach(function (s) { k.add(CYL, '#e0243f', s * .26, -.1, 0, .1, .2, .1).add(CYL, '#e8ecf3', s * .26, -.26, 0, .1, .13, .1); }); return k.geo(); },
  sesir: function () { return new Mk().add(CYL, '#33256e', 0, 0, 0, .46, .06, .46).add(CYL, '#33256e', 0, .28, 0, .28, .54, .28).add(CYL, '#ffc928', 0, .1, 0, .29, .1, .29).geo(); }
}, pg = {};
function prop(t, noLine) { return thing(pg[t] = pg[t] || PROP[t](), noLine); }
var bubMat = new T3.MeshPhongMaterial({ color: 0x9fe6ff, transparent: true, opacity: .32, shininess: 120, specular: 0xffffff, depthWrite: false }), bubG = new T3.SphereGeometry(.68, 22, 16);
var ring = new T3.Mesh(new T3.TorusGeometry(.5, .07, 8, 30), new T3.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = PI / 2; ring.visible = false; scene.add(ring);
var spot = new T3.Mesh(rbox(SX * .98, SZ * .98, .05, .2, .01), new T3.MeshBasicMaterial({ color: 0xffc928, transparent: true, opacity: .8 })); spot.visible = false; scene.add(spot);

/* ---------- čestice ---------- */
var PN = 110, dots = new T3.InstancedMesh(new T3.IcosahedronGeometry(1, 0), new T3.MeshLambertMaterial({ color: 0xffffff }), PN), dp = [], di = 0, dm = new T3.Object3D(); dots.frustumCulled = false;
for (i = 0; i < PN; i++) { dp.push({ l: 0 }); dm.scale.setScalar(0); dm.updateMatrix(); dots.setMatrixAt(i, dm.matrix); dots.setColorAt(i, new T3.Color('#fff')); } scene.add(dots);
function puff(v, colors, n, pow, up) {
  if (fast) return;
  for (var q = 0; q < n; q++) { var d = dp[di], a = Math.random() * PI * 2, r = Math.random() * pow; d.x = v.x; d.y = v.y + .4; d.z = v.z; d.vx = Math.cos(a) * r; d.vz = Math.sin(a) * r; d.vy = (up || 3) * (.5 + Math.random()); d.s = .1 + Math.random() * .16; d.l = d.t = .5 + Math.random() * .5; dots.setColorAt(di, new T3.Color(colors[q % colors.length])); di = (di + 1) % PN; }
  dots.instanceColor.needsUpdate = true;
}

/* ---------- petlja, animacije i kamera ---------- */
var tweens = [], time = 0, last = 0, dead = false, raf = 0, slow = 0, cnt = 0, dirty = true;
function tw(ms, fn, ease) { if (fast) { fn(1); return Promise.resolve(); } return new Promise(function (res) { tweens.push({ t: 0, d: ms / 1000, f: fn, e: ease, r: res }); }); }
var io = function (t) { return t * t * (3 - 2 * t); }, back = function (t) { var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
var DIR = new T3.Vector3(0, 1.22, 1).normalize(), look = new T3.Vector3(), want = new T3.Vector3(), dist = 26, wdist = 26, base = 26, center = new T3.Vector3(0, 0, .2);
function size() {
  var w = stage.clientWidth || 800, h = stage.clientHeight || 450; cam.aspect = w / h; cam.updateProjectionMatrix(); if (ren) { ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, [1.75, 1, .7][tier])); ren.setSize(w, h, false); }
  // udaljenost sa koje cela tabla staje na ekran
  var pts = [], X = 5.6 * SX, Z = 5.6 * SZ; [[-X, -Z, 1.3], [X, -Z, 1.3], [-X, Z, 0], [X, Z, 0]].forEach(function (p) { pts.push(new T3.Vector3(p[0], p[2], p[1])); });
  var v = new T3.Vector3();
  for (base = 12; base < 70; base += .5) {
    var lo = 9, hi = -9, mx = 0; cam.position.copy(DIR).multiplyScalar(base); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    pts.forEach(function (p) { v.copy(p).project(cam); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); mx = Math.max(mx, Math.abs(v.x)); });
    if (mx < .97 && hi - lo < 1.9) { center.z = -(hi + lo) / 2 * base * Math.tan(cam.fov * PI / 360) / DIR.y; break; }
  }
  if (!zoomed) { want.copy(center); wdist = base; } dirty = true;
}
var zoomed = false;
function focus(v, z) { if (!v) { zoomed = false; want.copy(center); wdist = base; } else { zoomed = true; want.copy(center).lerp(v, z < .5 ? 1 : .75); if (z < .5) want.y = .7; wdist = base * z; } }
function setTier(n) { tier = n; if (ren) ren.shadowMap.enabled = sun.castShadow = n < 1; [MAT, FLAT, crateMat].forEach(function (m) { m.needsUpdate = true; }); outlines.forEach(function (o) { o.visible = n < 2; }); figs.forEach(function (f) { f.blob.visible = n > 0; }); size(); if (opt.onTier) opt.onTier(n); }
function step(dt) {
  time += dt;
  var run = tweens; tweens = [];
  run.forEach(function (w) { w.t += dt; var k = Math.min(1, w.t / w.d); w.f(w.e ? w.e(k) : k); if (k < 1) tweens.push(w); else w.r(); });
  look.lerp(want, 1 - Math.exp(-dt * 5)); dist += (wdist - dist) * (1 - Math.exp(-dt * 5));
  cam.position.copy(DIR).multiplyScalar(dist).add(look); cam.lookAt(look);
  if (shake > 0) { shake -= dt; cam.position.x += Math.sin(time * 70) * .12 * shake; }
  figs.forEach(function (f, i) { var b = f.hot ? Math.abs(Math.sin(time * 5)) * .16 : 0, br = 1 + Math.sin(time * 2.6 + i) * .018; f.inner.position.y = b; f.inner.scale.y = f.sq * br; f.inner.scale.x = f.inner.scale.z = 1 + (1 - f.sq) * .5; var d = f.face - f.inner.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); f.inner.rotation.y += d * Math.min(1, dt * 12); if (f.bub.visible) f.bub.scale.setScalar(1 + Math.sin(time * 3 + i) * .03); });
  Object.keys(crates).forEach(function (i) { crates[i].box.rotation.y = Math.sin(time * 1.4 + +i) * .25; });
  if (ring.visible) ring.scale.setScalar(1 + Math.sin(time * 6) * .1); if (spot.visible) spot.material.opacity = .6 + Math.sin(time * 6) * .25;
  foam.forEach(function (f, i) { f.scale.setScalar(1 + Math.sin(time * 1.1 + i) * .008); }); clouds.forEach(function (c, i) { c.position.x += dt * (.25 + i * .08); if (c.position.x > 20) c.position.x = -20; });
  var any = false; dp.forEach(function (d, i) { if (d.l <= 0) return; any = true; d.l -= dt; d.vy -= 9 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < .1) { d.y = .1; d.vy *= -.4; } dm.position.set(d.x, d.y, d.z); dm.scale.setScalar(Math.max(0, d.l / d.t) * d.s); dm.updateMatrix(); dots.setMatrixAt(i, dm.matrix); }); if (any) dots.instanceMatrix.needsUpdate = true;
}
function loop(t) {
  if (dead) return; raf = requestAnimationFrame(loop); var raw = (t - last) / 1000, dt = Math.min(.06, raw); last = t;
  step(dt); ren.render(scene, cam);
  if (raw < .5) { slow += raw; if (++cnt === 50) { if (slow / 50 > .042 && tier < 2 && !opt.lock) setTier(tier + 1); slow = cnt = 0; } }      // slabiji uređaj: manje efekata
}

/* ---------- figure ---------- */
var figs = [], geos = {}, shake = 0, creamG = new Mk().add(SPH, '#ffffff', 0, .98, .3, .2, .15, .1).add(SPH, '#ffd9e6', .15, .85, .3, .1).add(SPH, '#ffffff', -.17, .87, .28, .12).add(SPH, '#ffffff', .05, 1.24, .12, .17, .08, .15).add(SPH, '#e0243f', .05, 1.34, .12, .07).geo();
var netG = (function () { var k = new Mk(), g = new T3.TorusGeometry(1, .035, 5, 20), a; [[.06, .56], [.4, .52], [.75, .47], [1.1, .4], [1.36, .22]].forEach(function (r) { k.add(g, '#c96f35', 0, r[0], 0, r[1], r[1], r[1], PI / 2); });
  for (a = 0; a < 10; a++) { var t = a * PI / 5; [[.06, .56, .75, .47], [.75, .47, 1.36, .22]].forEach(function (s) { var p = new T3.Vector3(Math.cos(t) * s[1], s[0], Math.sin(t) * s[1]), q = new T3.Vector3(Math.cos(t + .3) * s[3], s[2], Math.sin(t + .3) * s[3]), d = q.clone().sub(p), c = new T3.CylinderGeometry(.02, .02, d.length(), 5); c.applyMatrix4(new T3.Matrix4().makeRotationFromQuaternion(new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0, 1, 0), d.clone().normalize()))); k.add(c, '#b0592a', (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); }); }
  return k.geo(); })();
function fig(key, ch, color, num) {
  var g = geos[key] = geos[key] || animal(ch, color), o = new T3.Group(), inner = thing(g); o.add(inner);
  o.inner = inner; o.sq = 1; o.face = 0;
  o.blob = new T3.Mesh(new T3.CircleGeometry(.4, 18), new T3.MeshBasicMaterial({ color: 0x1b1740, transparent: true, opacity: .28, depthWrite: false })); o.blob.rotation.x = -PI / 2; o.blob.position.y = .02; o.blob.visible = tier > 0; o.add(o.blob);
  o.bub = new T3.Mesh(bubG, bubMat); o.bub.position.y = .66; o.bub.visible = false; o.add(o.bub);
  o.net = new T3.Mesh(netG, MAT); o.net.visible = false; o.add(o.net);
  o.cream = new T3.Mesh(creamG, MAT); o.cream.visible = false; inner.add(o.cream);
  var t = tex(64, function (c) { c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 31, 0, 7); c.fill(); c.fillStyle = color; c.beginPath(); c.arc(32, 32, 25, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '900 38px Rubik,Arial Black,sans-serif'; c.textAlign = 'center'; c.fillText(num, 32, 46); });
  o.tag = new T3.Sprite(new T3.SpriteMaterial({ map: t, depthTest: false })); o.tag.scale.setScalar(.62); o.tag.position.y = 1.85; o.tag.visible = false; o.tag.renderOrder = 5; o.add(o.tag);
  o.scale.setScalar(1.22); scene.add(o); figs.push(o); return o;
}
function hop(o, v, ms, h) {
  var a = o.position.clone(), dx = v.x - a.x, dz = v.z - a.z; if (Math.abs(dx) + Math.abs(dz) > .1) o.face = Math.atan2(dx, dz);
  return tw(ms || 250, function (t) { o.position.lerpVectors(a, v, t); o.position.y = a.y + (v.y - a.y) * t + Math.sin(t * PI) * (h || .75); o.sq = t < .15 ? 1 - t : t > .88 ? .84 : 1.08; }).then(function () { o.sq = 1; });
}
function glide(o, v, ms) { var a = o.position.clone(), r = o.face; return tw(ms, function (t) { o.position.lerpVectors(a, v, t); o.face = r + t * PI * 4; }, io).then(function () { o.face = r; }); }
function fly(o, v) {       // izbačena figura leti u luku nazad u kućicu
  var a = o.position.clone(); puff(a, ['#ffffff', '#ffe89a', '#d9d4e6'], 16, 3); shake = .4;
  return tw(950, function (t) { o.position.lerpVectors(a, v, t); o.position.y += Math.sin(t * PI) * 4.2; o.inner.rotation.x = t * PI * 4; }).then(function () { o.inner.rotation.x = 0; puff(v, ['#ffffff', '#e8dfe6'], 8, 1.6, 1.5); o.sq = 1; });
}
function shoot(from, to, t) {
  var m = prop(t), a = from.clone(), d = a.distanceTo(to); m.scale.setScalar(1.7); a.y += .9; scene.add(m); m.position.copy(a);
  return tw(650 + d * 45, function (k) { m.position.lerpVectors(a, to, k); m.position.y += Math.sin(k * PI) * (2.2 + d * .22); m.rotation.set(k * 9, k * 4, 0); }).then(function () {
    scene.remove(m); shake = .25; puff(to, t === 'torta' ? ['#ffffff', '#ffd9e6', '#e0243f', '#c77b4a'] : ['#36a9f2', '#c9ecff', '#ffffff'], t === 'torta' ? 26 : 38, t === 'torta' ? 3 : 4.4, 3.6);
  });
}
/* ---------- kutije i zamke ---------- */
var crates = {}, traps = {};
function crate(i, drop) {
  if (crates[i]) return Promise.resolve();
  var o = new T3.Group(), b = new T3.Mesh(BOX, crateMat); b.scale.setScalar(.58); b.position.y = .32; b.castShadow = true; o.add(b); o.box = b; var v = cell(i); v.y = .1; o.position.copy(v); scene.add(o); crates[i] = o;
  if (!drop || fast) return Promise.resolve();
  var k = new Mk(), c = new T3.SphereGeometry(1, 12, 6, 0, PI * 2, 0, PI / 2); k.add(c, '#ff6b5e', 0, 1.35, 0, .7, .5, .7).add(c, '#fff3d1', 0, 1.36, 0, .45, .53, .72); [[-1, 0], [1, 0], [0, 1], [0, -1]].forEach(function (s) { k.add(CYL, '#fff3d1', s[0] * .33, 1, s[1] * .33, .012, .85, .012, s[1] * .7, 0, -s[0] * .7); });
  var p = new T3.Mesh(k.geo(), new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide })); o.add(p);
  return tw(1500, function (t) { o.position.y = .1 + (1 - t) * 7; o.position.x = v.x + Math.sin(t * 7) * .3 * (1 - t); o.rotation.z = Math.sin(t * 7) * .12 * (1 - t); }).then(function () { o.remove(p); o.rotation.z = 0; puff(v, ['#e8dfc0'], 8, 1.8, 1.2); });
}
function noCrate(i) { var o = crates[i]; if (!o) return; delete crates[i]; puff(o.position, ['#c98a45', '#8a5526', '#ffc928'], 16, 2.6); scene.remove(o); }
function trap(i, t) { var o = prop(t, t === 'net'); o.position.copy(cell(i)); o.position.y = .13; scene.add(o); traps[i] = o; tw(350, function (k) { o.scale.setScalar(Math.max(.01, back(k))); }); }
function noTrap(i) { if (traps[i]) { scene.remove(traps[i]); delete traps[i]; } }
async function chicken(list, hit) {
  var o = prop('kokoska'); o.scale.setScalar(1.45); scene.add(o); o.position.copy(list[0]); o.position.y = .1;
  for (var q = 1; q < list.length; q++) { var a = o.position.clone(), b = list[q].clone(); b.y = .1; o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); opt.cluck(q); await tw(135, function (t) { o.position.lerpVectors(a, b, t); o.position.y = .1 + Math.abs(Math.sin(t * PI * 2)) * .22; o.rotation.z = Math.sin(t * PI * 2) * .25; }); }
  if (hit) shake = .3; puff(o.position, ['#ffffff', '#ffe9e9', '#ffb400'], 24, 3.2, 3); scene.remove(o);
}
function above(o, t, ms) { var m = prop(t); scene.add(m); m.position.copy(o.position); return tw(ms || 800, function (k) { m.position.y = o.position.y + 1.95 + Math.sin(k * PI) * .25; m.scale.setScalar(1.3 * Math.min(1, k * 5)); m.rotation.y = k * PI * 2; }).then(function () { scene.remove(m); }); }
function wave(v, color, r) { var m = new T3.Mesh(new T3.TorusGeometry(1, .08, 8, 40), new T3.MeshBasicMaterial({ color: color, transparent: true })); m.rotation.x = PI / 2; m.position.copy(v); m.position.y = .4; scene.add(m); shake = .5; return tw(700, function (t) { m.scale.setScalar(.2 + t * r); m.material.opacity = 1 - t; }).then(function () { scene.remove(m); }); }

/* ---------- 3D kockica ---------- */
var FN = { 1: [1, 0, 0], 6: [-1, 0, 0], 2: [0, 1, 0], 5: [0, -1, 0], 3: [0, 0, 1], 4: [0, 0, -1] }, PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
var die = new T3.Mesh(BOX, [1, 6, 2, 5, 3, 4].map(function (n) { return new T3.MeshBasicMaterial({ map: tex(128, function (g) { g.fillStyle = '#ded8ec'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.beginPath(); g.arc(24, 24, 20, PI, PI * 1.5); g.arc(104, 24, 20, PI * 1.5, 0); g.arc(104, 104, 20, 0, PI / 2); g.arc(24, 104, 20, PI / 2, PI); g.fill(); g.fillStyle = n === 1 || n === 6 ? '#e0452f' : '#1b1740'; PIPS[n].forEach(function (i) { g.beginPath(); g.arc(32 + i % 3 * 32, 32 + Math.floor(i / 3) * 32, 12, 0, 7); g.fill(); }); }) }); }));
die.visible = false; scene.add(die);
function roll(n, tick) {
  if (fast) return Promise.resolve();
  var end = new T3.Quaternion().setFromUnitVectors(new T3.Vector3().fromArray(FN[n]), DIR);
  // ispravi kockicu tako da joj ivice budu paralelne sa ekranom
  var side = new T3.Vector3().fromArray(n === 1 || n === 6 ? [0, 1, 0] : [1, 0, 0]).applyQuaternion(end), X = new T3.Vector3(1, 0, 0), ang = Math.atan2(new T3.Vector3().crossVectors(side, X).dot(DIR), side.dot(X)); end.premultiply(new T3.Quaternion().setFromAxisAngle(DIR, ang));
  var tilt = new T3.Quaternion().setFromEuler(new T3.Euler(.2, .3, 0)); end.premultiply(tilt);
  var mid = center.clone().addScaledVector(DIR, base * .45), s = base * .072, ax = new T3.Vector3(.7, .5, .3).normalize(), q = new T3.Quaternion(), nt = 0;
  die.scale.setScalar(s); die.visible = true; die.renderOrder = 9;
  return tw(1050, function (t) { var u = 1 - Math.pow(1 - t, 2.4); die.position.copy(mid); die.position.x += (1 - u) * -base * .3; die.position.y += Math.abs(Math.cos(t * PI * 2.5)) * (1 - t) * base * .1; q.setFromAxisAngle(ax, (1 - u) * 15); die.quaternion.copy(end).premultiply(q); if (t > nt) { nt += .12; tick(); } })
    .then(function () { return tw(260, function (t) { die.scale.setScalar(s * (1 + Math.sin(t * PI) * .28)); }); }).then(function () { return tw(500, function () {}); }).then(function () { die.visible = false; });
}

/* ---------- izbor dodirom ---------- */
var ray = new T3.Raycaster();
function at(e) { var r = cv.getBoundingClientRect(); ray.setFromCamera(new T3.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); }
cv.addEventListener('click', function (e) {
  if (!opt.onTap) return; at(e); var best = null;
  figs.forEach(function (f) { var c = f.position.clone(); c.y += .7; var d = ray.ray.distanceToPoint(c); if (d < .55 && (!best || d < best.d)) best = { d: d, f: f }; });
  var p = ray.ray.intersectPlane(new T3.Plane(new T3.Vector3(0, 1, 0), -.1), new T3.Vector3()), ci = -1, cd = .8;
  if (p) LOOP.forEach(function (_, i) { var d = cell(i).distanceTo(p); if (d < cd) { cd = d; ci = i; } });
  opt.onTap(best && best.f, ci);
});
size(); look.copy(want); dist = wdist * 1.6;
addEventListener('resize', size);
setTier(tier); if (!fast && !opt.still) { last = performance.now(); raf = requestAnimationFrame(loop); }
return {
  fig: fig, hop: hop, glide: glide, fly: fly, shoot: shoot, crate: crate, noCrate: noCrate, trap: trap, noTrap: noTrap, chicken: chicken, above: above, wave: wave, roll: roll, puff: puff, focus: focus, tw: tw,
  cell: function (i) { var v = cell(i); v.y = .1; return v; }, lane: function (s, d) { var v = lane(s, d); v.y = .13; return v; }, yard: yard, size: size,
  ring: function (o) { ring.visible = !!o; if (o) { ring.position.copy(o.position); ring.position.y += .08; } }, spot: function (v, c) { spot.visible = !!v; if (v) { spot.position.copy(v); spot.position.y = .19; spot.material.color.set(c || '#ffc928'); } },
  shot: function (sec) { for (var t = 0; t < sec; t += .04) step(.04); ren.render(scene, cam); return cv.toDataURL('image/jpeg', .92); },
  info: function () { return { calls: ren.info.render.calls, tri: ren.info.render.triangles, tier: tier }; },
  destroy: function () { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); if (ren) { ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); } cv.remove(); }
};
};
