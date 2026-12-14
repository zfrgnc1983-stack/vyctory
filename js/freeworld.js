/* VYCTORY — Free World: FOREST WORLD
   Adres: #freeworld. 3D motor: Three.js r149 (js/vendor/three.min.js, MIT lisansı), yalnızca bu sayfa açılınca yüklenir.
   Görev, süre, düşman, kazanma ya da kaybetme yoktur: Serbest keşif.
   GENİŞLETME: Yeni harita için FW.maps içine { name, build(T, scene, q) } ekleyin.
   Yeni binek/araç için FW.mounts içine { name, speeds, build(T) } ekleyin (ör. ileride "Sunset Drive" ve araba). */
(function () {
  'use strict';
  var FW = VY.FW = VY.FW || { maps: {}, mounts: {} };
  var h, T = null, st = null;

  VY.SEARCH.push({ href: '#freeworld', img: VY.art('forest', 'freeworld-hero', '#d9a441'), h: 'Free World: Forest World', sub: '3D serbest dünya · at binme', txt: 'free world forest world orman 3d oyun at binme göl gün batımı keşif serbest dünya' });

  /* ---------- Gürültü (değer gürültüsü) ---------- */
  function hash(i, j) { var n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967295; }
  function vnoise(x, y) {
    var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    var a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { var s = 0, a = .5, f = 1; for (var k = 0; k < 4; k++) { s += a * vnoise(x * f + k * 17.3, y * f - k * 9.1); f *= 2; a *= .5; } return s / .9375; }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function rnd(seed) { var s = seed >>> 0; return function () { s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 | 0; s ^= s >>> 13; return (s >>> 0) / 4294967296; }; }

  /* ---------- Harita: Orman ---------- */
  FW.maps.forest = {
    name: 'Forest World',
    build: function (T, scene, q) {
      var S = 400, N = q.hi ? 160 : 100, LX = 58, LZ = -46, LR = 27, R = rnd(20261203);
      /* patika: kapalı bir döngü ve göle inen kol */
      var P = [], k, a;
      for (k = 0; k <= 48; k++) { a = k / 48 * Math.PI * 2; var rr = 62 + 14 * Math.sin(a * 3 + 1) + 6 * Math.cos(a * 5); P.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      var P2 = [[0, 0], [10, -6], [22, -14], [34, -22], [LX - LR * .75, LZ + LR * .55]];
      function segD(px, pz, L) { var best = 1e9; for (var i = 0; i < L.length - 1; i++) { var ax = L[i][0], az = L[i][1], bx = L[i + 1][0] - ax, bz = L[i + 1][1] - az, t = ((px - ax) * bx + (pz - az) * bz) / (bx * bx + bz * bz); t = Math.max(0, Math.min(1, t)); var dx = px - ax - bx * t, dz = pz - az - bz * t, d = dx * dx + dz * dz; if (d < best) best = d; } return Math.sqrt(best); }
      function pathD(x, z) { return Math.min(segD(x, z, P), segD(x, z, P2)); }
      function lakeD(x, z) { return Math.hypot(x - LX, z - LZ); }
      function height(x, z) {
        var base = (fbm(x * .011 + 3, z * .011 - 7) - .45) * 16, det = (fbm(x * .05, z * .05) - .5) * 3, r = Math.hypot(x, z);
        var mt = smooth(115, 185, r) * (28 + fbm(x * .018 + 9, z * .018) * 46);
        var pf = 1 - smooth(2.5, 7, pathD(x, z));
        var hh = base + det * (1 - pf * .85) + mt;
        var lk = 1 - smooth(LR * .55, LR * 1.3, lakeD(x, z));
        return mix(hh, -4.2, lk);
      }
      /* yükseklik ızgarası */
      var V = N + 1, H = new Float32Array(V * V), step = S / N, ix, iz;
      for (iz = 0; iz < V; iz++) for (ix = 0; ix < V; ix++) H[iz * V + ix] = height(-S / 2 + ix * step, -S / 2 + iz * step);
      function ground(x, z) {
        var gx = (x + S / 2) / step, gz = (z + S / 2) / step; gx = Math.max(0, Math.min(N - 1e-3, gx)); gz = Math.max(0, Math.min(N - 1e-3, gz));
        var i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
        var a = H[j * V + i], b = H[j * V + i + 1], c = H[(j + 1) * V + i], d = H[(j + 1) * V + i + 1];
        return fx + fz < 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
      }
      function slope(x, z) { return Math.hypot(ground(x + 1, z) - ground(x - 1, z), ground(x, z + 1) - ground(x, z - 1)) / 2; }
      /* arazi ağı */
      var geo = new T.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2);
      var pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new T.Color(), cg = new T.Color(), cTmp = new T.Color();
      var GRASS1 = new T.Color('#3f6b2a'), GRASS2 = new T.Color('#6f8f34'), DIRT = new T.Color('#8a6743'), SAND = new T.Color('#c4a676'), ROCK = new T.Color('#6e6863'), ROCK2 = new T.Color('#a39a90');
      for (k = 0; k < pos.count; k++) {
        var x = pos.getX(k), z = pos.getZ(k);
        ix = Math.round((x + S / 2) / step); iz = Math.round((z + S / 2) / step);
        var y = H[iz * V + ix]; pos.setY(k, y);
        cg.copy(GRASS1).lerp(GRASS2, fbm(x * .03, z * .03)); c.copy(cg);
        var sl = slope(x, z), pd = pathD(x, z), ld = lakeD(x, z);
        c.lerp(ROCK, smooth(.45, .9, sl)); c.lerp(cTmp.copy(ROCK).lerp(ROCK2, smooth(30, 60, y)), smooth(16, 26, y));
        c.lerp(DIRT, (1 - smooth(1.6, 3.6, pd)) * .95);
        c.lerp(SAND, 1 - smooth(LR * .9, LR * 1.25, ld));
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
      }
      geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
      var terrain = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })); terrain.receiveShadow = q.hi; scene.add(terrain);
      /* göl */
      var water = new T.Mesh(new T.CircleGeometry(LR * 1.3, 48), new T.MeshPhongMaterial({ color: '#2d5f78', specular: '#ffb27a', shininess: 90, transparent: true, opacity: .86 }));
      water.rotation.x = -Math.PI / 2; water.position.set(LX, -1.1, LZ); scene.add(water);
      /* ağaçlar ve kayalar */
      var nT = q.hi ? 1500 : 650, trees = [], tries = 0;
      while (trees.length < nT && tries < nT * 12) {
        tries++; var tx = (R() - .5) * 340, tz = (R() - .5) * 340, tr = Math.hypot(tx, tz);
        if (tr > 168 || tr < 9) continue;
        if (fbm(tx * .02 + 40, tz * .02) < .42 && R() > .12) continue;
        if (pathD(tx, tz) < 4.5 || lakeD(tx, tz) < LR * 1.35) continue;
        var ty = ground(tx, tz); if (ty > 30 || slope(tx, tz) > .7) continue;
        trees.push([tx, ty, tz, .75 + R() * .65, R() < .6 ? 0 : 1, R() * 6.28]);
      }
      var pines = trees.filter(function (t) { return !t[4]; }), oaks = trees.filter(function (t) { return t[4]; });
      var trunkG = new T.CylinderGeometry(.18, .3, 2.2, 6); trunkG.translate(0, 1.1, 0);
      var pineG = new T.ConeGeometry(1.7, 5.2, 7); pineG.translate(0, 4.2, 0);
      var pineG2 = new T.ConeGeometry(1.25, 3.4, 7); pineG2.translate(0, 6.2, 0);
      var oakG = new T.IcosahedronGeometry(2.2, 0); oakG.translate(0, 3.8, 0);
      var trunkM = new T.MeshLambertMaterial({ color: '#4a3424' }), leafM = new T.MeshLambertMaterial({ color: '#ffffff' });
      function inst(g, m, list, colorFn) {
        var im = new T.InstancedMesh(g, m, list.length), mtx = new T.Matrix4(), qq = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(), p = new T.Vector3(), cc = new T.Color();
        list.forEach(function (t, i) { e.set(0, t[5], 0); qq.setFromEuler(e); sc.set(t[3], t[3] * (.9 + (i % 5) * .05), t[3]); p.set(t[0], t[1] - .2, t[2]); mtx.compose(p, qq, sc); im.setMatrixAt(i, mtx); if (colorFn) { colorFn(cc, t, i); im.setColorAt(i, cc); } });
        im.castShadow = q.hi; im.receiveShadow = false; scene.add(im); return im;
      }
      inst(trunkG, trunkM, trees);
      var pc = function (cc, t, i) { cc.setHSL(.27 + (i % 7) * .008, .45, .2 + (i % 5) * .02); };
      inst(pineG, leafM, pines, pc); inst(pineG2, leafM, pines, pc);
      inst(oakG, leafM, oaks, function (cc, t, i) { cc.setHSL(.2 + (i % 6) * .015, .5, .27 + (i % 4) * .03); });
      var rocks = [], rk;
      for (k = 0; k < (q.hi ? 140 : 70); k++) { var rx = (R() - .5) * 320, rz = (R() - .5) * 320; if (pathD(rx, rz) < 3 || lakeD(rx, rz) < LR * .9 || Math.hypot(rx, rz) > 170) continue; rocks.push([rx, ground(rx, rz), rz, .5 + R() * 1.6, 0, R() * 6]); }
      rk = inst(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: '#7a756f' }), rocks);
      /* çiçekler (yalnızca yüksek kalite) */
      if (q.hi) {
        var fl = []; for (k = 0; k < 900; k++) { var fx = (R() - .5) * 300, fz = (R() - .5) * 300; if (pathD(fx, fz) < 2.5 || lakeD(fx, fz) < LR * 1.3 || Math.hypot(fx, fz) > 140 || fbm(fx * .02 + 40, fz * .02) > .45) continue; fl.push([fx, ground(fx, fz) + .05, fz, .8 + R() * .6, 0, R() * 6]); }
        var flG = new T.ConeGeometry(.12, .35, 5); flG.translate(0, .17, 0);
        inst(flG, new T.MeshLambertMaterial({ color: '#ffffff' }), fl, function (cc, t, i) { cc.set(['#ffd23f', '#ff6b6b', '#f7f7f7', '#c9a0ff'][i % 4]); });
      }
      /* ağaç çarpışma ızgarası */
      var grid = {};
      trees.forEach(function (t) { var key = Math.floor(t[0] / 8) + ',' + Math.floor(t[2] / 8); (grid[key] = grid[key] || []).push(t); });
      function collide(p, rad) {
        var gx = Math.floor(p.x / 8), gz = Math.floor(p.z / 8);
        for (var dx = -1; dx <= 1; dx++) for (var dz = -1; dz <= 1; dz++) {
          var L = grid[(gx + dx) + ',' + (gz + dz)]; if (!L) continue;
          for (var i = 0; i < L.length; i++) { var t = L[i], ex = p.x - t[0], ez = p.z - t[2], d = Math.hypot(ex, ez), m = rad + .35 * t[3]; if (d < m && d > 1e-4) { p.x = t[0] + ex / d * m; p.z = t[2] + ez / d * m; } }
        }
      }
      return { ground: ground, collide: collide, water: water, lake: [LX, LZ, LR], start: [3, 4], limit: 165, isWater: function (x, z) { return ground(x, z) < -1.4; } };
    }
  };

  /* ---------- Binek: At ---------- */
  FW.mounts.horse = {
    name: 'At', speeds: [3.2, 7, 13], gaits: ['Adım', 'Tırıs', 'Dörtnala'],
    build: function (T) {
      var g = new T.Group(), brown = new T.MeshLambertMaterial({ color: '#7a4a2a' }), dark = new T.MeshLambertMaterial({ color: '#2a1a10' }), red = new T.MeshLambertMaterial({ color: '#c0394f' }), hoofM = new T.MeshLambertMaterial({ color: '#1a1410' });
      var body = new T.Mesh(new T.CapsuleGeometry(.48, 1.25, 4, 10), brown); body.rotation.x = Math.PI / 2; body.position.y = 1.55; g.add(body);
      var neck = new T.Mesh(new T.CylinderGeometry(.22, .34, 1.1, 8), brown); neck.position.set(0, 2.15, .95); neck.rotation.x = .6; g.add(neck);
      var head = new T.Mesh(new T.BoxGeometry(.32, .34, .72), brown); head.position.set(0, 2.62, 1.38); head.rotation.x = .35; g.add(head);
      var mane = new T.Mesh(new T.BoxGeometry(.08, .22, 1.05), dark); mane.position.set(0, 2.32, .86); mane.rotation.x = .6 - Math.PI / 2 + Math.PI / 2; g.add(mane);
      [-.1, .1].forEach(function (x) { var ear = new T.Mesh(new T.ConeGeometry(.06, .18, 4), brown); ear.position.set(x, 2.86, 1.16); g.add(ear); });
      var tail = new T.Mesh(new T.ConeGeometry(.13, .95, 6), dark); tail.position.set(0, 1.45, -1.25); tail.rotation.x = -2.6; g.add(tail);
      var blanket = new T.Mesh(new T.BoxGeometry(1.02, .08, .8), red); blanket.position.set(0, 2.02, -.05); g.add(blanket);
      var saddle = new T.Mesh(new T.BoxGeometry(.62, .14, .55), dark); saddle.position.set(0, 2.1, -.05); g.add(saddle);
      var legs = [];
      [[-.26, .62], [.26, .62], [-.26, -.6], [.26, -.6]].forEach(function (p) {
        var piv = new T.Group(); piv.position.set(p[0], 1.35, p[1]);
        var up = new T.Mesh(new T.BoxGeometry(.16, 1.25, .18), brown); up.position.y = -.62; piv.add(up);
        var hoof = new T.Mesh(new T.BoxGeometry(.19, .14, .21), hoofM); hoof.position.y = -1.28; piv.add(hoof);
        g.add(piv); legs.push(piv);
      });
      g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
      g.userData = { legs: legs, tail: tail, head: head, seat: new T.Vector3(0, 1.62, -.05) };
      return g;
    }
  };

  /* ---------- Oyuncu ---------- */
  function buildPlayer(T) {
    var g = new T.Group(), jacket = new T.MeshLambertMaterial({ color: '#23262b' }), lime = new T.MeshLambertMaterial({ color: '#d9a441' }), skin = new T.MeshLambertMaterial({ color: '#d8a47f' }), pants = new T.MeshLambertMaterial({ color: '#2e3440' }), hair = new T.MeshLambertMaterial({ color: '#2a1d14' });
    var torso = new T.Mesh(new T.CapsuleGeometry(.27, .5, 4, 10), jacket); torso.position.y = 1.18; g.add(torso);
    var stripe = new T.Mesh(new T.BoxGeometry(.56, .07, .5), lime); stripe.position.y = 1.2; g.add(stripe);
    var head = new T.Mesh(new T.SphereGeometry(.2, 14, 10), skin); head.position.y = 1.78; g.add(head);
    var cap = new T.Mesh(new T.SphereGeometry(.21, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hair); cap.position.y = 1.8; g.add(cap);
    var pack = new T.Mesh(new T.BoxGeometry(.38, .44, .18), lime); pack.position.set(0, 1.25, -.3); g.add(pack);
    function limb(x, y, len, w, m) { var p = new T.Group(); p.position.set(x, y, 0); var mm = new T.Mesh(new T.BoxGeometry(w, len, w), m); mm.position.y = -len / 2; p.add(mm); g.add(p); return p; }
    var lL = limb(-.13, .85, .82, .15, pants), lR = limb(.13, .85, .82, .15, pants), aL = limb(-.36, 1.48, .66, .12, jacket), aR = limb(.36, 1.48, .66, .12, jacket);
    g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    g.userData = { legs: [lL, lR], arms: [aL, aR] };
    return g;
  }

  /* ---------- Ses (Web Audio, tamamen tarayıcıda üretilir) ---------- */
  function makeAudio() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ac = new AC(), master = ac.createGain(); master.gain.value = .7; master.connect(ac.destination);
    var buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    function noise(type, f, qv, gain) { var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; var fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = qv; var g = ac.createGain(); g.gain.value = gain; s.connect(fl); fl.connect(g); g.connect(master); s.start(); return g; }
    var wind = noise('lowpass', 380, .5, .12), water = noise('bandpass', 1100, .6, 0), leaves = noise('highpass', 5200, .3, .015);
    var A = { ac: ac, master: master, on: true, t: 0, nextBird: 2 };
    A.update = function (dt, waterNear) {
      A.t += dt; var now = ac.currentTime;
      wind.gain.setTargetAtTime(.07 + .08 * (Math.sin(A.t * .23) * .5 + .5) + .03 * Math.sin(A.t * 1.3), now, .5);
      water.gain.setTargetAtTime(.11 * waterNear, now, .4);
      A.nextBird -= dt; if (A.nextBird <= 0) { A.nextBird = 2.5 + Math.random() * 6; A.bird(); }
    };
    A.bird = function () {
      var n = 2 + Math.floor(Math.random() * 4), base = 2200 + Math.random() * 1600, t0 = ac.currentTime + .05;
      for (var k = 0; k < n; k++) {
        var o = ac.createOscillator(), g = ac.createGain(), t = t0 + k * (.11 + Math.random() * .06); o.type = 'sine';
        o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * .3), t + .07);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + .1);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + .12);
      }
    };
    A.hoof = function (v) {
      var t = ac.currentTime, s = ac.createBufferSource(); s.buffer = buf; var fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 420; var g = ac.createGain();
      g.gain.setValueAtTime(.22 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + .08);
    };
    A.step = function () { A.hoof(.25); };
    A.toggle = function () { A.on = !A.on; master.gain.setTargetAtTime(A.on ? .7 : 0, ac.currentTime, .1); return A.on; };
    A.close = function () { try { ac.close(); } catch (e) { } };
    return A;
  }

  /* ---------- Three.js yükleme ---------- */
  function loadThree(cb) {
    if (window.THREE) return cb(window.THREE);
    var s = document.getElementById('threeJs');
    if (!s) { s = document.createElement('script'); s.id = 'threeJs'; s.src = 'js/vendor/three.min.js'; document.head.appendChild(s); }
    s.addEventListener('load', function () { cb(window.THREE); });
    s.addEventListener('error', function () { cb(null); });
  }
  function webglOK() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }

  /* ---------- Arayüz ---------- */
  var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  function ui() {
    return '<div class="fw" id="fw"><div class="fw-c" id="fwC"></div>' +
      '<div class="fw-start" id="fwStart"><div class="fw-card"><span class="eg-k">FREE WORLD</span><h1>Forest World<span class="dot">.</span></h1>' +
      '<p>Orman, patikalar, küçük bir göl ve gün batımı. Görev yok, süre yok, kazanmak ya da kaybetmek yok. Yürü, ata bin, keşfet.</p>' +
      '<div class="fw-q" role="group" aria-label="Grafik kalitesi"><span>Grafik kalitesi</span><button class="chip' + (coarse ? ' on' : '') + '" data-fwq="lo">Düşük · mobil için</button><button class="chip' + (coarse ? '' : ' on') + '" data-fwq="hi">Yüksek · masaüstü</button></div>' +
      '<div class="fw-help"><div><b>' + h.ico('pc') + 'Bilgisayar</b><ul><li><kbd>W A S D</kbd> / oklar: Hareket</li><li><kbd>Fare sürükle</kbd>: Kamerayı çevir · tekerlek: yakınlaş</li><li><kbd>Shift</kbd>: Koş / dörtnala</li><li><kbd>E</kbd>: Ata bin / in</li><li><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>: At hızı</li></ul></div>' +
      '<div><b>' + h.ico('pad') + 'Telefon / tablet</b><ul><li>Sol alttaki çubuk: Hareket</li><li>Ekranı sürükle: Kamerayı çevir</li><li><b>Bin</b> ve <b>Hız</b> düğmeleri: At</li></ul></div></div>' +
      '<div class="cta"><button class="btn p" id="fwGo">' + h.ico('play') + 'Dünyaya gir</button><a class="btn g" href="#kesfet">Siteye dön</a></div>' +
      '<p class="fw-msg" id="fwMsg" aria-live="polite"></p></div></div>' +
      '<div class="fw-hud" id="fwHud" hidden><button class="fw-b" id="fwExit">' + h.ico('left') + '<span>Çıkış</span></button><div class="fw-r"><button class="fw-b" id="fwSnd" aria-pressed="true">' + h.ico('sound') + '<span>Ses açık</span></button><button class="fw-b" id="fwHelp">' + h.ico('info') + '</button></div></div>' +
      '<div class="fw-tip" id="fwTip" hidden></div><div class="fw-gait" id="fwGait" hidden></div>' +
      '<div class="fw-joy" id="fwJoy" hidden><i></i></div>' +
      '<div class="fw-btns" id="fwBtns" hidden><button id="fwMount">Bin</button><button id="fwSpeed">Hız</button><button id="fwRun">Koş</button></div></div>';
  }

  /* ---------- Oyun ---------- */
  function start(q) {
    var root = document.getElementById('fw'), host = document.getElementById('fwC');
    var renderer = new T.WebGLRenderer({ antialias: q.hi, powerPreference: q.hi ? 'high-performance' : 'low-power' });
    renderer.setPixelRatio(q.hi ? Math.min(2, window.devicePixelRatio || 1) : Math.min(1.25, window.devicePixelRatio || 1));
    renderer.setSize(window.innerWidth, window.innerHeight); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = q.hi; renderer.shadowMap.type = T.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);
    var scene = new T.Scene(), FOG = new T.Color('#c27a5e'); scene.fog = new T.Fog(FOG, q.hi ? 70 : 50, q.hi ? 300 : 210); scene.background = FOG;
    var camera = new T.PerspectiveCamera(60, window.innerWidth / window.innerHeight, .1, 900);
    var sunDir = new T.Vector3(-.62, .13, -.77).normalize();
    /* gökyüzü */
    var sky = new T.Mesh(new T.SphereGeometry(600, 32, 16), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color('#1d2150') }, mid: { value: new T.Color('#ff8c4a') }, bot: { value: new T.Color('#4a2f2c') }, sun: { value: sunDir } },
      vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'uniform vec3 top,mid,bot,sun;varying vec3 vW;void main(){vec3 d=normalize(vW-cameraPosition);float y=d.y;vec3 c=y>0.?mix(mid,top,pow(clamp(y*1.6,0.,1.),.55)):mix(mid,bot,clamp(-y*5.,0.,1.));float s=max(dot(d,sun),0.);c+=vec3(1.,.55,.25)*pow(s,6.)*.55+vec3(1.,.9,.7)*pow(s,900.)*4.;gl_FragColor=linearToOutputTexel(vec4(c,1.));}'
    }));
    scene.add(sky);
    scene.add(new T.HemisphereLight('#ffd2a6', '#2c3a22', .75));
    var sunL = new T.DirectionalLight('#ffb37a', 1.75); scene.add(sunL); scene.add(sunL.target);
    if (q.hi) { sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); var sc = sunL.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 1; sc.far = 220; sunL.shadow.bias = -.0008; }
    var map = FW.maps.forest.build(T, scene, q);
    /* oyuncu ve at */
    var player = buildPlayer(T), horse = FW.mounts.horse.build(T), HS = FW.mounts.horse;
    scene.add(player); scene.add(horse);
    var p = { pos: new T.Vector3(map.start[0], 0, map.start[1]), yaw: Math.PI * .75, spd: 0, ph: 0 };
    var hz = { pos: new T.Vector3(map.start[0] + 3.5, 0, map.start[1] + 2.5), yaw: Math.PI * .6, spd: 0, ph: 0, gait: 0 };
    var mounted = false, cam = { yaw: Math.PI * .75 + Math.PI, pitch: .32, dist: 7.5, tdist: 7.5 }, keys = {}, joy = { x: 0, y: 0, id: null }, runBtn = false, stepT = 0;
    var audio = null; try { audio = makeAudio(); } catch (e) { audio = null; }
    var tip = document.getElementById('fwTip'), gaitEl = document.getElementById('fwGait'), mountBtn = document.getElementById('fwMount');
    function setGait(g) { hz.gait = g; gaitEl.textContent = 'At hızı: ' + HS.gaits[g]; }
    function toggleMount() {
      if (mounted) { mounted = false; var side = new T.Vector3(Math.cos(hz.yaw) * 1.4, 0, -Math.sin(hz.yaw) * 1.4); p.pos.copy(hz.pos).add(side); p.yaw = hz.yaw; hz.spd = 0; scene.add(player); cam.tdist = 7.5; }
      else if (p.pos.distanceTo(hz.pos) < 3.6) { mounted = true; horse.add(player); player.position.copy(horse.userData.seat); player.rotation.set(0, 0, 0); cam.tdist = 10.5; setGait(hz.gait); }
      gaitEl.hidden = !mounted; mountBtn.textContent = mounted ? 'İn' : 'Bin';
    }
    /* girdiler */
    function kd(e) {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      var k = e.key.toLowerCase(); keys[k] = true;
      if (k === 'e') toggleMount();
      if (mounted && (k === '1' || k === '2' || k === '3')) setGait(+k - 1);
      if (/^(arrow|w$|a$|s$|d$| $)/.test(k)) e.preventDefault();
    }
    function ku(e) { keys[e.key.toLowerCase()] = false; }
    var drag = null;
    function pd(e) {
      if (e.target !== renderer.domElement) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { renderer.domElement.setPointerCapture(e.pointerId); } catch (er) { }
    }
    function pm(e) {
      if (joy.id === e.pointerId) { joyMove(e); return; }
      if (!drag || drag.id !== e.pointerId) return;
      var s = e.pointerType === 'touch' ? .008 : .005; cam.yaw -= (e.clientX - drag.x) * s; cam.pitch = Math.max(.04, Math.min(1.25, cam.pitch + (e.clientY - drag.y) * s * .8)); drag.x = e.clientX; drag.y = e.clientY;
    }
    function pu(e) { if (drag && drag.id === e.pointerId) drag = null; if (joy.id === e.pointerId) { joy.id = null; joy.x = joy.y = 0; joyKnob(0, 0); } }
    function wheel(e) { if (e.target !== renderer.domElement) return; e.preventDefault(); cam.tdist = Math.max(4, Math.min(18, cam.tdist + e.deltaY * .01)); }
    var joyEl = document.getElementById('fwJoy'), knob = joyEl.querySelector('i');
    function joyKnob(x, y) { knob.style.transform = 'translate(' + x * 40 + 'px,' + y * 40 + 'px)'; }
    function joyMove(e) { var r = joyEl.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2), m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } joy.x = dx; joy.y = dy; joyKnob(dx, dy); }
    joyEl.addEventListener('pointerdown', function (e) { e.preventDefault(); joy.id = e.pointerId; try { joyEl.setPointerCapture(e.pointerId); } catch (er) { } joyMove(e); });
    joyEl.addEventListener('pointermove', function (e) { if (joy.id === e.pointerId) joyMove(e); });
    joyEl.addEventListener('pointerup', pu); joyEl.addEventListener('pointercancel', pu);
    mountBtn.addEventListener('click', toggleMount);
    document.getElementById('fwSpeed').addEventListener('click', function () { if (!mounted) { tipMsg('Hız düğmesi at üzerindeyken çalışır'); return; } setGait((hz.gait + 1) % 3); });
    var runEl = document.getElementById('fwRun'); runEl.addEventListener('click', function () { runBtn = !runBtn; runEl.classList.toggle('on', runBtn); });
    document.getElementById('fwSnd').addEventListener('click', function () { if (!audio) return; var on = audio.toggle(); this.setAttribute('aria-pressed', on); this.querySelector('span').textContent = on ? 'Ses açık' : 'Ses kapalı'; });
    document.getElementById('fwHelp').addEventListener('click', function () { tipMsg(coarse ? 'Sol çubukla yürü, ekranı sürükleyerek etrafına bak. Ata yaklaşıp Bin düğmesine dokun.' : 'WASD ile yürü, fareyle sürükleyerek bak. Ata yaklaşıp E tuşuna bas. Atta 1-2-3 ile hız seç.', 4); });
    var tipT = 0; function tipMsg(m, s) { tip.textContent = m; tip.hidden = false; tipT = s || 2.5; }
    function onResize() { renderer.setSize(window.innerWidth, window.innerHeight); camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    window.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu); window.addEventListener('pointercancel', pu);
    renderer.domElement.addEventListener('wheel', wheel, { passive: false }); window.addEventListener('resize', onResize);
    function blur() { keys = {}; } window.addEventListener('blur', blur);

    /* döngü */
    var last = performance.now(), raf = 0, fwd = new T.Vector3(), right = new T.Vector3(), mv = new T.Vector3(), tmp = new T.Vector3(), camTarget = new T.Vector3();
    function angTo(a, b, m) { var d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + Math.max(-m, Math.min(m, d)); }
    function animLegs(legs, ph, amp, offs) { for (var i = 0; i < legs.length; i++) legs[i].rotation.x = Math.sin(ph + offs[i] * Math.PI * 2) * amp; }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + joy.x, iy = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - joy.y;
      var im = Math.min(1, Math.hypot(ix, iy)), run = keys.shift || runBtn;
      fwd.set(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)); right.set(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw));
      mv.set(0, 0, 0).addScaledVector(fwd, iy).addScaledVector(right, ix); if (mv.lengthSq() > 1e-4) mv.normalize();
      var ent = mounted ? hz : p;
      var target = im > .1 ? (mounted ? (run ? HS.speeds[2] : HS.speeds[hz.gait]) : (run ? 7 : 3.6)) * im : 0;
      ent.spd += (target - ent.spd) * Math.min(1, dt * (mounted ? 2.2 : 8));
      if (im > .1) ent.yaw = angTo(ent.yaw, Math.atan2(mv.x, mv.z), dt * (mounted ? 2.6 + 6 / (1 + ent.spd) : 12));
      if (ent.spd > .02) {
        tmp.set(Math.sin(ent.yaw), 0, Math.cos(ent.yaw)).multiplyScalar(ent.spd * dt);
        var nx = ent.pos.x + tmp.x, nz = ent.pos.z + tmp.z;
        if (map.isWater(nx, nz) || Math.hypot(nx, nz) > map.limit) { ent.spd *= .3; if (!map.isWater(ent.pos.x + tmp.x, ent.pos.z) && Math.hypot(ent.pos.x + tmp.x, ent.pos.z) <= map.limit) ent.pos.x += tmp.x; else if (!map.isWater(ent.pos.x, ent.pos.z + tmp.z) && Math.hypot(ent.pos.x, ent.pos.z + tmp.z) <= map.limit) ent.pos.z += tmp.z; }
        else { ent.pos.x = nx; ent.pos.z = nz; }
        map.collide(ent.pos, mounted ? .8 : .35);
      }
      ent.pos.y = map.ground(ent.pos.x, ent.pos.z);
      if (!mounted) { hz.pos.y = map.ground(hz.pos.x, hz.pos.z); hz.spd *= .9; }
      /* at */
      horse.position.copy(hz.pos); horse.rotation.y = hz.yaw;
      var hsp = hz.spd, hg = hsp > 10 ? 2 : hsp > 5 ? 1 : 0;
      hz.ph += dt * (hsp > .2 ? 2.2 + hsp * .55 : 0);
      var hu = horse.userData; animLegs(hu.legs, hz.ph, Math.min(.75, hsp * .09), [[0, .5, .75, .25], [0, .5, .5, 0], [0, .1, .55, .65]][hg]);
      horse.position.y += hsp > .2 ? Math.abs(Math.sin(hz.ph * (hg === 2 ? 1 : 2))) * (.04 + hg * .05) : 0;
      hu.tail.rotation.z = Math.sin(now * .002) * .15; hu.head.rotation.x = .35 + Math.sin(hz.ph * 2) * .04 * Math.min(1, hsp);
      if (audio && mounted && hsp > .5) { stepT += dt * (1.4 + hsp * .45); if (stepT > 1) { stepT = 0; audio.hoof(.6 + hg * .2); } }
      /* oyuncu */
      var pu2 = player.userData;
      if (mounted) { animLegs(pu2.legs, 0, 0, [0, 0]); pu2.legs[0].rotation.set(-1.25, 0, -.5); pu2.legs[1].rotation.set(-1.25, 0, .5); pu2.arms[0].rotation.x = pu2.arms[1].rotation.x = -.7; }
      else {
        player.position.copy(p.pos); player.rotation.y = p.yaw; pu2.legs[0].rotation.z = pu2.legs[1].rotation.z = 0;
        p.ph += dt * p.spd * 2.3; var am = Math.min(.9, p.spd * .17);
        animLegs(pu2.legs, p.ph, am, [0, .5]); animLegs(pu2.arms, p.ph, am * .8, [.5, 0]);
        if (audio && p.spd > 1.2) { stepT += dt * p.spd * .37; if (stepT > 1) { stepT = 0; audio.step(); } }
        var near = p.pos.distanceTo(hz.pos) < 3.6;
        if (near && tipT <= 0) { tip.textContent = coarse ? 'Ata binmek için “Bin” düğmesine dokun' : 'Ata binmek için E tuşuna bas'; tip.hidden = false; } else if (tipT <= 0) tip.hidden = true;
      }
      if (tipT > 0) { tipT -= dt; if (tipT <= 0) tip.hidden = true; }
      /* kamera */
      cam.dist += (cam.tdist - cam.dist) * Math.min(1, dt * 4);
      camTarget.copy(ent.pos); camTarget.y += mounted ? 2.6 : 1.6;
      camera.position.set(camTarget.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist, camTarget.y + Math.sin(cam.pitch) * cam.dist, camTarget.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist);
      var gy = map.ground(camera.position.x, camera.position.z) + .9; if (camera.position.y < gy) camera.position.y = gy;
      camera.lookAt(camTarget);
      sky.position.copy(camera.position);
      if (q.hi) { sunL.position.copy(ent.pos).addScaledVector(sunDir, 120); sunL.target.position.copy(ent.pos); } else { sunL.position.copy(sunDir).multiplyScalar(100); }
      map.water.material.opacity = .84 + Math.sin(now * .0012) * .03;
      if (audio) { var ld = Math.hypot(ent.pos.x - map.lake[0], ent.pos.z - map.lake[1]); audio.update(dt, 1 - smooth(map.lake[2], map.lake[2] + 45, ld)); }
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);
    if (audio && audio.ac.state === 'suspended') audio.ac.resume();
    tipMsg(coarse ? 'Hoş geldin! Yakındaki ata yaklaş ve “Bin” düğmesine dokun.' : 'Hoş geldin! WASD ile yürü, fareyle sürükleyerek bak, ata yaklaşıp E’ye bas.', 5);
    return {
      stop: function () {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('pointerdown', pd); window.removeEventListener('pointermove', pm);
        window.removeEventListener('pointerup', pu); window.removeEventListener('pointercancel', pu); window.removeEventListener('resize', onResize); window.removeEventListener('blur', blur);
        if (audio) audio.close();
        scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { }
        if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
      },
      debug: function () { return { mounted: mounted, p: p.pos.toArray(), h: hz.pos.toArray(), gait: hz.gait, calls: renderer.info.render.calls }; },
      mount: toggleMount, s: { p: p, hz: hz }
    };
  }

  var q = { hi: !coarse };
  function onClick(e) {
    var b = e.target.closest('[data-fwq]');
    if (b) { q.hi = b.dataset.fwq === 'hi'; document.querySelectorAll('[data-fwq]').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
    if (e.target.closest('#fwExit')) { location.hash = 'kesfet'; return; }
    if (e.target.closest('#fwGo')) {
      var msg = document.getElementById('fwMsg'), go = document.getElementById('fwGo');
      if (!webglOK()) { msg.textContent = 'Bu cihaz ya da tarayıcı 3D grafik (WebGL) desteklemiyor. Güncel bir Chrome, Edge, Firefox ya da Safari deneyebilirsin.'; return; }
      go.disabled = true; msg.textContent = '3D motor yükleniyor…';
      loadThree(function (three) {
        if (!three) { msg.textContent = '3D motor dosyası (js/vendor/three.min.js) yüklenemedi.'; go.disabled = false; return; }
        T = three; if (T.ColorManagement) T.ColorManagement.legacyMode = false; msg.textContent = 'Dünya oluşturuluyor…';
        setTimeout(function () {
          if (!document.getElementById('fw')) return;
          try {
            st = start(q); VY.FW.game = st;
            document.getElementById('fwStart').hidden = true; document.getElementById('fwHud').hidden = false;
            if (coarse || window.innerWidth < 900) { document.getElementById('fwJoy').hidden = false; }
            document.getElementById('fwBtns').hidden = false;
          } catch (er) { msg.textContent = 'Dünya başlatılamadı: ' + er.message; go.disabled = false; if (window.console) console.error(er); }
        }, 30);
      });
    }
  }

  VY.MODULES = VY.MODULES || [];
  VY.MODULES.push({
    nav: 'freeworld',
    match: function (r) { return r === 'freeworld'; },
    render: function () { h = VY.h; return { html: '<div class="fw-view">' + ui() + '</div>', title: 'Free World · Forest World · VYCTORY', desc: 'Tarayıcıda çalışan küçük bir 3D orman dünyası: Yürü, ata bin, gün batımında keşfet.' }; },
    mount: function () { var f = document.getElementById('fw'); if (f) document.body.appendChild(f); /* sabit katman, sayfa animasyonlarından etkilenmesin */ document.body.classList.add('fw-on'); document.addEventListener('click', onClick); },
    unmount: function () { var f = document.getElementById('fw'); document.body.classList.remove('fw-on'); document.removeEventListener('click', onClick); if (st) { st.stop(); st = null; VY.FW.game = null; } if (f && f.parentNode) f.parentNode.removeChild(f); }
  });
})();
