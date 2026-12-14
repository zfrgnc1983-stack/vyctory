/* VYCTORY — Inventions & Inventors
   Adresler: #icatlar (ana sayfa), #mucit-<kimlik> (bilim insanı sayfası). Veriler: js/data-inventions.js
   Deneyler tarayıcıda <canvas> ile çizilir; dış servis kullanılmaz. */
(function () {
  'use strict';
  var SC = VY.SCIENTISTS || [], CATS = VY.INV_CATS || [], EXPS = VY.EXPERIMENTS || [];
  var h, curSci = null, wantLab = false, catSel = 'hepsi', running = [], raf = 0;
  function sci(id) { return SC.find(function (s) { return s.id === id; }); }
  function img(s) { return VY.art(s.art, 'mucit-' + s.id, '#d9a441'); }

  /* arama dizini */
  SC.forEach(function (s) {
    VY.SEARCH.push({ href: '#mucit-' + s.id, img: img(s), h: s.name, sub: 'Inventions · ' + s.life + ' · ' + s.field, txt: s.name + ' mucit bilim insanı icat ' + s.field + ' ' + s.short + ' ' + s.discoveries.map(function (d) { return d[0]; }).join(' ') });
  });
  CATS.forEach(function (c) {
    VY.SEARCH.push({ href: '#icatlar', img: VY.art(c.art, 'icat-' + c.id, '#d9a441'), h: c.name + ' (icatlar)', sub: 'Inventions · ' + c.items.length + ' icat', txt: c.name + ' icat ' + c.items.map(function (i) { return i[0] + ' ' + i[2]; }).join(' ') });
  });

  /* ---------- Ana sayfa ---------- */
  function hub() {
    var e = h.esc;
    return '<section class="eg-hero iv-hero"><div class="wrap"><div>' + h.crumb([['Ana sayfa', 'kesfet'], ['İcatlar ve Mucitler']]) +
      '<span class="eg-k">İCATLAR · MUCİTLER · DENEYLER</span><h1>İcatlar ve Mucitler<span class="dot">.</span></h1>' +
      '<p class="d">Dünyayı değiştiren buluşlar, onları yapan insanlar ve buluşların gerçekte nasıl ortaya çıktığı. Tarayıcında çalışan deneylerle fiziği kendin dene.</p>' +
      '<div class="cta" style="margin-top:24px"><a class="btn p" href="#lab-hub" data-ivjump="ivLab">' + h.ico('flask') + 'Deney laboratuvarı</a><a class="btn g" href="#icatlar" data-ivjump="ivSci">' + h.ico('user') + 'Bilim insanları</a></div></div>' +
      '<div class="iv-hero-im"><img src="' + VY.art('coil', 'icatlar-hero', '#d9a441') + '" alt=""></div></div></section>' +

      '<section class="sec" id="ivLab"><div class="wrap">' + h.head('Deney laboratuvarı', '<small class="iv-hd">Tarayıcıda çalışır · ücretsiz</small>') +
      '<div class="iv-exps">' + EXPS.map(function (x, i) {
        var s = sci(x.who);
        return '<a class="iv-exp" href="#mucit-' + s.id + '" data-ivlab="1"><span class="n">0' + (i + 1) + '</span><b>' + e(x.h) + '</b><p>' + e(x.d) + '</p><span class="who">' + h.ico('user') + e(s.name) + '</span></a>';
      }).join('') + '</div></div></section>' +

      '<section class="sec t0" id="ivSci"><div class="wrap">' + h.head('Bilim insanları') +
      '<div class="grid">' + SC.map(function (s) {
        return '<article class="course"><div class="im"><img src="' + img(s) + '" alt="" loading="lazy"><span class="lvl">' + s.life + '</span>' + (s.exp ? '<span class="iv-lab">' + h.ico('flask') + 'Deney</span>' : '') + '</div>' +
          '<div class="bd"><span class="area">' + e(s.field) + '</span><h3><a href="#mucit-' + s.id + '">' + e(s.name) + '</a></h3><p>' + e(s.short) + '</p></div></article>';
      }).join('') + '</div></div></section>' +

      '<section class="sec t0" id="ivCats"><div class="wrap">' + h.head('İcat alanları') +
      '<div class="filters" role="tablist" aria-label="İcat alanı seç"><button class="chip' + (catSel === 'hepsi' ? ' on' : '') + '" data-ivcat="hepsi">Tümü</button>' +
      CATS.map(function (c) { return '<button class="chip' + (catSel === c.id ? ' on' : '') + '" data-ivcat="' + c.id + '">' + h.ico(c.ic) + e(c.name) + '</button>'; }).join('') + '</div>' +
      '<div id="ivList">' + list() + '</div>' +
      '<p class="iv-fair">' + h.ico('info') + 'Birçok buluş tek bir kişinin eseri değildir. Aynı dönemde bağımsız çalışan ya da önemli katkı yapan kişileri de belirtiyoruz.</p></div></section>';
  }
  function list() {
    var e = h.esc, cs = CATS.filter(function (c) { return catSel === 'hepsi' || c.id === catSel; });
    return cs.map(function (c) {
      return '<div class="iv-cat"><h3>' + h.ico(c.ic) + e(c.name) + '</h3><div class="iv-items">' + c.items.map(function (it) {
        var s = it[4] && sci(it[4]);
        return '<div class="iv-item"><span class="y">' + e(it[1]) + '</span><b>' + e(it[0]) + '</b><span class="by">' + e(it[2]) + '</span><p>' + e(it[3]) + '</p>' +
          (s ? '<a href="#mucit-' + s.id + '">' + e(s.name) + ' sayfası' + h.ico('arr') + '</a>' : '') + '</div>';
      }).join('') + '</div></div>';
    }).join('');
  }

  /* ---------- Bilim insanı sayfası ---------- */
  function page(s) {
    var e = h.esc, i = SC.indexOf(s), prev = SC[(i + SC.length - 1) % SC.length], next = SC[(i + 1) % SC.length];
    var x = s.exp && EXPS.find(function (z) { return z.id === s.exp; });
    return '<article class="iv-page"><div class="wrap"><div class="post-h">' + h.crumb([['Ana sayfa', 'kesfet'], ['İcatlar ve Mucitler', 'icatlar'], [s.name]]) +
      '<span class="eg-k" style="margin-top:14px">' + e(s.field.toUpperCase()) + '</span><h1>' + e(s.name) + '</h1><p class="lead">' + e(s.short) + '</p>' +
      '<div class="iv-facts"><span>' + h.ico('time') + '<small>Yaşam</small><b>' + s.life + '</b></span><span>' + h.ico('compass') + '<small>Ülke</small><b>' + e(s.country) + '</b></span><span>' + h.ico('bulb') + '<small>Önemli keşif</small><b>' + s.discoveries.length + '</b></span></div>' +
      (x ? '<div class="cta" style="margin-top:20px"><a class="btn p" href="#mucit-' + s.id + '" data-ivjump="lab">' + h.ico('flask') + 'Deneyi aç: ' + e(x.h) + '</a></div>' : '') + '</div>' +
      '<div class="post-im iv-im"><img src="' + img(s) + '" alt=""><span class="iv-cap">VYCTORY illüstrasyonu — tarihî bir görsel değildir</span></div>' +

      '<div class="iv-b">' +
      '<section><h2>' + h.ico('user') + 'Biyografi</h2><p>' + e(s.bio) + '</p></section>' +
      '<section><h2>' + h.ico('bulb') + 'Önemli keşifler</h2><ol class="iv-tl">' + s.discoveries.map(function (d) { return '<li><span>' + e(d[1]) + '</span><b>' + e(d[0]) + '</b><p>' + e(d[2]) + '</p></li>'; }).join('') + '</ol></section>' +
      '<section class="iv-how"><h2>' + h.ico('flag') + 'Keşif nasıl yapıldı?</h2><p>' + e(s.how) + '</p></section>' +
      '<section><h2>' + h.ico('make') + 'Çalışma yöntemi</h2><p>' + e(s.method) + '</p></section>' +
      '</div>' +

      (x ? '<section class="iv-labw" id="lab"><div class="lab" data-exp="' + x.id + '"></div></section>' :
        '<section class="iv-b"><div class="box iv-nolab"><h3>' + h.ico('flask') + 'Deney laboratuvarı</h3><p>Bu bilim insanı için tarayıcı deneyi henüz yok. Hazır olan deneyler:</p><div class="chips">' +
        EXPS.map(function (z) { var o = sci(z.who); return '<a class="chip" href="#mucit-' + o.id + '" data-ivlab="1">' + e(z.h) + ' · ' + e(o.name.split(' ').pop()) + '</a>'; }).join('') + '</div></div></section>') +

      '<div class="iv-b">' +
      '<section><h2>' + h.ico('doc') + 'Tarihî belgeler ve çizimler</h2><p class="iv-note">Aşağıdakiler gerçek belgelerdir; burada belgelerin kendisi değil, ne oldukları ve nerede saklandıkları anlatılır. Görselleri görmek için kaynak bağlantılarını kullanabilirsin.</p><div class="iv-docs">' +
      s.docs.map(function (d) { return '<div class="iv-doc"><span class="tg">' + h.ico('doc') + 'Orijinal belge</span><b>' + e(d[0]) + '</b><span class="y">' + e(d[1]) + '</span><p>' + e(d[2]) + '</p><small>' + h.ico('compass') + e(d[3]) + '</small></div>'; }).join('') + '</div></section>' +
      '<section><h2>' + h.ico('bolt') + 'Bugün nerede kullanılıyor?</h2><ul class="iv-today">' + s.today.map(function (t) { return '<li>' + h.ico('check') + e(t) + '</li>'; }).join('') + '</ul></section>' +
      '<section><h2>' + h.ico('link') + 'Kaynaklar</h2><ul class="iv-refs">' + s.refs.map(function (r) { return '<li><a href="' + r[1] + '" target="_blank" rel="noopener">' + e(r[0]) + h.ico('ext') + '</a></li>'; }).join('') + '</ul>' +
      '<p class="iv-note">Metinler VYCTORY editörlüğünde hazırlanmış özetlerdir. Ayrıntı ve doğrulama için kaynaklara başvur.</p></section>' +
      '<nav class="iv-pn"><a href="#mucit-' + prev.id + '">' + h.ico('left') + '<small>Önceki</small><b>' + e(prev.name) + '</b></a><a href="#icatlar">' + h.ico('grid') + '<b>Tüm mucitler</b></a><a href="#mucit-' + next.id + '"><small>Sonraki</small><b>' + e(next.name) + '</b>' + h.ico('arr') + '</a></nav>' +
      '</div></div></article>';
  }

  /* ---------- Deney altyapısı ---------- */
  var LIME = '#d9a441', RED = '#c0394f', MUT = '#9fa2a7', LINE = '#26282c', CU = '#d98a3a';
  function makeCanvas(cv, hFn) {
    var o = {};
    o.fit = function () {
      var w = Math.max(260, Math.round(cv.parentNode.getBoundingClientRect().width)), hh = Math.round(hFn(w)), d = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * d; cv.height = hh * d; cv.style.height = hh + 'px'; o.W = w; o.H = hh; o.ctx = cv.getContext('2d'); o.ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    o.fit(); return o;
  }
  function grid(c, W, H) {
    c.fillStyle = '#0b0d0f'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 1; c.beginPath();
    for (var x = 0; x < W; x += 24) { c.moveTo(x + .5, 0); c.lineTo(x + .5, H); }
    for (var y = 0; y < H; y += 24) { c.moveTo(0, y + .5); c.lineTo(W, y + .5); }
    c.stroke();
  }
  function txt(c, s, x, y, col, font, align) { c.fillStyle = col || MUT; c.font = font || '600 12px Inter, sans-serif'; c.textAlign = align || 'left'; c.fillText(s, x, y); }
  function rr(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function arrow(c, x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = Math.min(10, Math.hypot(x2 - x1, y2 - y1) * .5);
    c.strokeStyle = c.fillStyle = col; c.lineWidth = w || 2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)); c.lineTo(x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)); c.closePath(); c.fill();
  }
  function slider(id, label, min, max, step, val, unit) {
    return '<label class="lab-s"><span>' + label + ' <b id="' + id + 'V">' + val + '</b> ' + (unit || '') + '</span><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>';
  }
  function shell(x, ui, learn) {
    return '<div class="lab-h"><span class="eg-k">DENEY</span><h2>' + h.esc(x.h) + '</h2><p>' + h.esc(x.d) + '</p></div>' +
      '<div class="lab-c"><canvas role="img" aria-label="' + h.esc(x.h) + ' deney çizimi"></canvas></div><div class="lab-ui">' + ui + '</div>' +
      '<div class="lab-read" aria-live="polite"></div><details class="lab-l"><summary>' + h.ico('info') + 'Ne öğrendik?</summary><div>' + learn + '</div></details>';
  }
  function loop(t) { running.forEach(function (r) { r.frame(t); }); raf = running.length ? requestAnimationFrame(loop) : 0; }
  function onResize() { running.forEach(function (r) { r.cv.fit(); }); }

  /* 1) Faraday — elektromanyetik indüksiyon */
  function induction(root, x) {
    root.innerHTML = shell(x,
      slider('inPos', 'Mıknatısın konumu', 0, 100, 1, 15, '') + slider('inN', 'Sarım sayısı', 5, 60, 5, 20, '') +
      '<div class="lab-b"><button class="btn s" id="inAuto">' + h.ico('play') + 'Otomatik hareket</button><button class="btn s" id="inFlip">Mıknatısı ters çevir</button></div>',
      '<p>Mıknatıs bobine yaklaşırken ya da uzaklaşırken bobinden geçen <b>manyetik akı</b> değişir ve tel içinde gerilim oluşur (Faraday yasası: gerilim, akının değişim hızıyla orantılıdır). Mıknatıs durduğunda, bobinin tam içinde olsa bile iğne sıfıra döner. Yaklaşırken ve uzaklaşırken iğne <b>zıt yönlere</b> sapar (Lenz kuralı). Daha hızlı hareket ve daha fazla sarım, daha büyük gerilim demektir.</p><p>Bu deney, Faraday’ın 1831’deki gözlemlerinin sadeleştirilmiş bir modelidir; değerler göreli birimlerdir.</p>');
    var cv = makeCanvas(root.querySelector('canvas'), function (w) { return w < 560 ? 300 : 340; });
    var pos = root.querySelector('#inPos'), nIn = root.querySelector('#inN'), read = root.querySelector('.lab-read');
    var u = .15, N = 20, pol = 1, auto = false, drag = false, phPrev = null, lastT = 0, emf = 0, ndl = 0, ta = 0;
    function geo() {
      var W = cv.W, H = cv.H; return { cx: W * .62, cy: H * .66, cl: Math.min(170, W * .26), ch: H * .3, ml: Math.min(140, W * .2), mh: H * .13, x0: W * .1, x1: W * .96 };
    }
    function mx(g) { return g.x0 + (g.x1 - g.x0) * u; }
    function phi(g) { var d = (mx(g) - g.cx) / (g.cl * .55); return pol / Math.pow(1 + d * d, 1.5); }
    function frame(t) {
      var g = geo(), dt = lastT ? Math.min(.05, (t - lastT) / 1000) : 0.016; lastT = t;
      if (auto) { ta += dt; u = .5 + .45 * Math.sin(ta * 2.2) ; pos.value = Math.round(u * 100); }
      var ph = phi(g); if (phPrev === null) phPrev = ph;
      var raw = -N * (ph - phPrev) / dt; phPrev = ph;
      emf += (raw - emf) * Math.min(1, dt * 14);
      var target = Math.max(-1, Math.min(1, emf / 90)); ndl += (target - ndl) * Math.min(1, dt * 10);
      draw(g); if (Math.round(t / 120) !== frame.k) { frame.k = Math.round(t / 120); read.innerHTML = 'İndüklenen gerilim: <b>' + (emf >= 0 ? '+' : '') + (emf / 10).toFixed(1) + '</b> <small>(göreli birim)</small> · Akı: <b>' + ph.toFixed(2) + '</b>'; }
    }
    function draw(g) {
      var c = cv.ctx, W = cv.W, H = cv.H, m = mx(g), i, turns = Math.min(30, Math.max(4, Math.round(N / 2)));
      grid(c, W, H);
      /* galvanometre */
      var gx = W * .24, gy = H * .3, gr = Math.min(70, W * .14);
      c.fillStyle = '#121315'; c.strokeStyle = '#34373c'; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, gr + 10, Math.PI, 0); c.lineTo(gx + gr + 10, gy + 16); c.lineTo(gx - gr - 10, gy + 16); c.closePath(); c.fill(); c.stroke();
      for (i = -5; i <= 5; i++) { var a = -Math.PI / 2 + i * Math.PI / 15; c.strokeStyle = i ? '#4a4d52' : LIME; c.lineWidth = i ? 1.5 : 2.5; c.beginPath(); c.moveTo(gx + Math.cos(a) * (gr - 8), gy + Math.sin(a) * (gr - 8)); c.lineTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr); c.stroke(); }
      txt(c, '−', gx - gr + 4, gy - 4, MUT, '700 14px Inter', 'left'); txt(c, '+', gx + gr - 4, gy - 4, MUT, '700 14px Inter', 'right');
      var na = -Math.PI / 2 + ndl * Math.PI / 3; c.strokeStyle = RED; c.lineWidth = 3; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(na) * (gr - 6), gy + Math.sin(na) * (gr - 6)); c.stroke();
      c.fillStyle = '#ddd'; c.beginPath(); c.arc(gx, gy, 5, 0, 7); c.fill();
      txt(c, 'GALVANOMETRE', gx, gy + 32, MUT, '400 9px Michroma, sans-serif', 'center');
      /* LED */
      var lx = W * .9, ly = H * .22, gl = Math.min(1, Math.abs(ndl) * 1.3);
      if (gl > .05) { var rg = c.createRadialGradient(lx, ly, 2, lx, ly, 46); rg.addColorStop(0, 'rgba(217,164,65,' + gl * .8 + ')'); rg.addColorStop(1, 'rgba(217,164,65,0)'); c.fillStyle = rg; c.beginPath(); c.arc(lx, ly, 46, 0, 7); c.fill(); }
      c.fillStyle = gl > .05 ? 'rgb(' + Math.round(120 + 78 * gl) + ',' + Math.round(140 + 104 * gl) + ',50)' : '#2b3115'; c.beginPath(); c.arc(lx, ly, 11, 0, 7); c.fill();
      txt(c, 'LED', lx, ly + 28, MUT, '400 9px Michroma, sans-serif', 'center');
      /* teller */
      var cl = g.cx - g.cl / 2, cr = g.cx + g.cl / 2, top = g.cy - g.ch / 2;
      c.strokeStyle = CU; c.lineWidth = 2; c.beginPath(); c.moveTo(cl, top); c.lineTo(cl, gy + 50); c.lineTo(gx - 20, gy + 50); c.lineTo(gx - 20, gy + 16); c.stroke();
      c.beginPath(); c.moveTo(cr, top); c.lineTo(cr, ly + 60); c.lineTo(lx, ly + 60); c.lineTo(lx, ly + 11); c.moveTo(lx, ly + 60); c.lineTo(gx + 20, ly + 60); c.lineTo(gx + 20, gy + 16); c.stroke();
      /* bobin arka yarısı */
      c.lineWidth = 2.2;
      for (i = 0; i < turns; i++) { var xx = cl + (i + .5) * g.cl / turns; c.strokeStyle = 'rgba(217,138,58,.45)'; c.beginPath(); c.ellipse(xx, g.cy, 9, g.ch / 2, 0, Math.PI / 2, Math.PI * 1.5); c.stroke(); }
      /* mıknatıs */
      var ml = m - g.ml / 2, mt = g.cy - g.mh / 2, nLeft = pol > 0;
      c.fillStyle = nLeft ? RED : '#3a6ea5'; rr(c, ml, mt, g.ml / 2, g.mh, 4); c.fill();
      c.fillStyle = nLeft ? '#3a6ea5' : RED; rr(c, m, mt, g.ml / 2, g.mh, 4); c.fill();
      txt(c, nLeft ? 'N' : 'S', ml + g.ml / 4, g.cy + 5, '#fff', '800 15px Montserrat', 'center'); txt(c, nLeft ? 'S' : 'N', m + g.ml / 4, g.cy + 5, '#fff', '800 15px Montserrat', 'center');
      if (!auto && !frame.moved) { txt(c, '⟷ sürükle', m, mt - 10, LIME, '700 12px Inter', 'center'); }
      /* bobin ön yarısı */
      for (i = 0; i < turns; i++) { var x2 = cl + (i + .5) * g.cl / turns; c.strokeStyle = CU; c.beginPath(); c.ellipse(x2, g.cy, 9, g.ch / 2, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); }
      txt(c, 'BOBİN · ' + N + ' sarım', g.cx, g.cy + g.ch / 2 + 22, MUT, '400 9px Michroma, sans-serif', 'center');
    }
    var c0 = root.querySelector('canvas');
    function px(e) { var r = c0.getBoundingClientRect(); return e.clientX - r.left; }
    c0.addEventListener('pointerdown', function (e) { var g = geo(); if (Math.abs(px(e) - mx(g)) < g.ml * .7) { drag = true; auto = false; frame.moved = true; c0.setPointerCapture(e.pointerId); e.preventDefault(); } });
    c0.addEventListener('pointermove', function (e) { if (!drag) return; var g = geo(); u = Math.max(0, Math.min(1, (px(e) - g.x0) / (g.x1 - g.x0))); pos.value = Math.round(u * 100); });
    c0.addEventListener('pointerup', function () { drag = false; }); c0.addEventListener('pointercancel', function () { drag = false; });
    pos.addEventListener('input', function () { auto = false; frame.moved = true; u = pos.value / 100; root.querySelector('#inPosV').textContent = pos.value; setAuto(); });
    nIn.addEventListener('input', function () { N = +nIn.value; root.querySelector('#inNV').textContent = N; });
    var ab = root.querySelector('#inAuto');
    function setAuto() { ab.classList.toggle('on', auto); }
    ab.addEventListener('click', function () { auto = !auto; if (auto) ta = Math.asin(Math.max(-1, Math.min(1, (u - .5) / .45))) / 2.2; setAuto(); });
    root.querySelector('#inFlip').addEventListener('click', function () { pol = -pol; phPrev = null; });
    return { cv: cv, frame: frame };
  }

  /* 2) Ohm — gerilim, akım, direnç */
  function ohm(root, x) {
    root.innerHTML = shell(x, slider('ohV', 'Gerilim (V)', 0, 24, 0.5, 6, 'volt') + slider('ohR', 'Direnç (R)', 2, 100, 1, 12, 'ohm'),
      '<p><b>Ohm Kanunu: I = V / R.</b> Gerilimi iki katına çıkarırsan akım da iki katına çıkar. Direnci iki katına çıkarırsan akım yarıya iner. Grafikteki çizgi, belirli bir direnç için akımın gerilimle düz bir çizgi hâlinde arttığını gösterir; çizginin eğimi 1/R’dir.</p>' +
      '<p><b>Benzetme:</b> Gerilim, su deposunun yüksekliği; akım, borudan akan su miktarı; direnç ise borunun darlığıdır. Depo yükseldikçe daha çok su akar, boru daraldıkça daha az.</p><p>Not: Gerçek akkor lambaların direnci ısındıkça değişir. Burada lamba, akımı gösteren basit bir gösterge olarak çizilmiştir.</p>');
    var cv = makeCanvas(root.querySelector('canvas'), function (w) { return w < 640 ? 520 : 330; });
    var vIn = root.querySelector('#ohV'), rIn = root.querySelector('#ohR'), read = root.querySelector('.lab-read');
    var V = 6, R = 12, ph = 0, lastT = 0;
    function upd() {
      V = +vIn.value; R = +rIn.value; root.querySelector('#ohVV').textContent = V; root.querySelector('#ohRV').textContent = R;
      var I = V / R; read.innerHTML = 'Akım <b>I = ' + V + ' V ÷ ' + R + ' Ω = ' + I.toFixed(2) + ' A</b> · Güç <b>P = V × I = ' + (V * I).toFixed(1) + ' W</b>' + (I > 5 ? ' <span class="warn">Yüksek akım: gerçek devrede ince teller ısınır.</span>' : '');
    }
    vIn.addEventListener('input', upd); rIn.addEventListener('input', upd); upd();
    function frame(t) {
      var dt = lastT ? Math.min(.05, (t - lastT) / 1000) : .016; lastT = t;
      var c = cv.ctx, W = cv.W, H = cv.H, I = V / R, stack = W < 640; grid(c, W, H);
      var bx = stack ? 30 : 34, by = 40, bw = stack ? W - 60 : W * .48, bh = stack ? 210 : H - 90;
      /* devre halkası */
      c.strokeStyle = '#6b6f75'; c.lineWidth = 3; rr(c, bx, by, bw, bh, 14); c.stroke();
      /* akım noktaları (geleneksel akım yönü: + kutuptan dışarı) */
      ph += dt * I * 22; var per = 2 * (bw + bh), n = Math.floor(per / 26);
      c.fillStyle = LIME;
      if (I > 0.001) for (var k = 0; k < n; k++) {
        var d = ((k * 26 - ph) % per + per) % per, px, py;
        if (d < bh) { px = bx; py = by + bh - d; } else if (d < bh + bw) { px = bx + d - bh; py = by; } else if (d < 2 * bh + bw) { px = bx + bw; py = by + d - bh - bw; } else { px = bx + bw - (d - 2 * bh - bw); py = by + bh; }
        c.globalAlpha = .9; c.beginPath(); c.arc(px, py, 3, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
      /* pil (sol kenar) */
      var cy = by + bh / 2; c.fillStyle = '#0b0d0f'; c.fillRect(bx - 22, cy - 26, 44, 52);
      c.strokeStyle = '#ddd'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - 20, cy - 8); c.lineTo(bx + 20, cy - 8); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(bx - 11, cy + 8); c.lineTo(bx + 11, cy + 8); c.stroke();
      txt(c, '+', bx + 26, cy - 4, LIME, '700 14px Inter'); txt(c, V + ' V', bx + 26, cy + 18, '#fff', '700 14px Montserrat');
      /* direnç (üst kenar) */
      var rx = bx + bw * .3, rw = Math.min(110, bw * .3); c.fillStyle = '#0b0d0f'; c.fillRect(rx - 4, by - 14, rw + 8, 28); c.strokeStyle = '#f5c542'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(rx, by);
      for (var z = 1; z <= 8; z++) c.lineTo(rx + z * rw / 8 - rw / 16, by + (z % 2 ? -10 : 10)); c.lineTo(rx + rw, by); c.stroke();
      txt(c, R + ' Ω', rx + rw / 2, by - 18, '#f5c542', '700 14px Montserrat', 'center');
      /* lamba (sağ kenar) */
      var lx = bx + bw, ly = by + bh * .42, P = V * I, b = Math.min(1, Math.sqrt(P / 40));
      if (b > .02) { var rg = c.createRadialGradient(lx, ly, 4, lx, ly, 70); rg.addColorStop(0, 'rgba(255,214,120,' + b * .85 + ')'); rg.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = rg; c.beginPath(); c.arc(lx, ly, 70, 0, 7); c.fill(); }
      c.fillStyle = b > .02 ? 'rgba(255,' + Math.round(190 + 50 * b) + ',' + Math.round(90 + 80 * b) + ',' + (.35 + .65 * b) + ')' : '#1c1d20'; c.strokeStyle = '#ddd'; c.lineWidth = 2; c.beginPath(); c.arc(lx, ly, 17, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(lx - 8, ly - 8); c.lineTo(lx + 8, ly + 8); c.moveTo(lx + 8, ly - 8); c.lineTo(lx - 8, ly + 8); c.stroke();
      /* ampermetre (alt kenar) */
      var ax = bx + bw * .55, ay = by + bh; c.fillStyle = '#121315'; c.strokeStyle = LIME; c.lineWidth = 2; c.beginPath(); c.arc(ax, ay, 18, 0, 7); c.fill(); c.stroke(); txt(c, 'A', ax, ay + 5, LIME, '800 14px Montserrat', 'center');
      txt(c, I.toFixed(2) + ' A', ax, ay + 40, '#fff', '700 15px Montserrat', 'center');
      /* I–V grafiği */
      var gx = stack ? 52 : W * .6, gy = stack ? 300 : 40, gw = stack ? W - 80 : W * .36, gh = stack ? H - 350 : H - 110, Imax = 12;
      c.strokeStyle = '#4a4d52'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, gy + gh); c.lineTo(gx + gw, gy + gh); c.stroke();
      for (var q = 0; q <= 4; q++) { txt(c, String(q * 6), gx + q * gw / 4, gy + gh + 16, '#73767c', '600 11px Inter', 'center'); txt(c, String(q * 3), gx - 8, gy + gh - q * gh / 4 + 4, '#73767c', '600 11px Inter', 'right'); }
      txt(c, 'Gerilim (V)', gx + gw, gy + gh + 32, MUT, '600 11px Inter', 'right'); txt(c, 'Akım (A)', gx + 4, gy - 10, MUT, '600 11px Inter');
      var endV = Math.min(24, Imax * R); c.strokeStyle = LIME; c.lineWidth = 2.5; c.beginPath(); c.moveTo(gx, gy + gh); c.lineTo(gx + endV / 24 * gw, gy + gh - (endV / R) / Imax * gh); c.stroke();
      var pxp = gx + V / 24 * gw, pyp = gy + gh - Math.min(I, Imax) / Imax * gh; c.fillStyle = RED; c.beginPath(); c.arc(pxp, pyp, 6, 0, 7); c.fill();
      txt(c, 'eğim = 1/R', gx + gw - 4, gy + 14, LIME, '700 12px Inter', 'right');
    }
    return { cv: cv, frame: frame };
  }

  /* 3) Ørsted / Ampère — akımın manyetik alanı */
  function ampere(root, x) {
    root.innerHTML = shell(x,
      slider('amI', 'Akım', 0, 20, 1, 8, 'amper') +
      '<div class="lab-b"><button class="btn s" id="amDir">Akım yönü: dışarı ⊙</button><button class="btn s" id="amMode">İki paralel tel</button><button class="btn s on" id="amEarth">Dünya’nın manyetik alanı: açık</button><button class="btn s" id="amDir2" hidden>İkinci tel: aynı yön</button></div>',
      '<p><b>Tarihçe:</b> Akımın manyetik alan oluşturduğunu ilk gösteren Hans Christian Ørsted’dir (1820). Ampère bu keşfi duyduktan sonra iki akım taşıyan tel arasındaki kuvvetleri gösterdi ve matematiğini kurdu.</p>' +
      '<p>Düz bir telin çevresindeki manyetik alan, teli saran <b>daireler</b> biçimindedir (sağ el kuralı: başparmak akım yönünü gösterirse, kıvrılan parmaklar alan yönünü gösterir). Alan telden uzaklaştıkça zayıflar: B = μ₀·I / (2π·r). Akım küçükken uzaktaki pusulalar yine kuzeyi gösterir, çünkü Dünya’nın alanı (yaklaşık 50 mikrotesla) baskın gelir.</p>' +
      '<p><b>İki paralel tel:</b> Akımlar aynı yöndeyse teller birbirini <b>çeker</b>, zıt yöndeyse <b>iter</b>.</p>');
    var cv = makeCanvas(root.querySelector('canvas'), function (w) { return w < 560 ? 340 : 380; });
    var iIn = root.querySelector('#amI'), read = root.querySelector('.lab-read'), bDir = root.querySelector('#amDir'), bMode = root.querySelector('#amMode'), bEarth = root.querySelector('#amEarth'), bDir2 = root.querySelector('#amDir2');
    var I = 8, dir = 1, dir2 = 1, two = false, earth = true, needles = [], ang = {}, lastT = 0, rot = 0;
    var SPAN = .24; /* tuval genişliği = 24 cm */
    function wires() { var W = cv.W, H = cv.H; return two ? [{ x: W * .36, y: H / 2, s: dir }, { x: W * .64, y: H / 2, s: dir * dir2 }] : [{ x: W / 2, y: H / 2, s: dir }]; }
    function field(px, py, ws) {
      var mpp = SPAN / cv.W, bx = 0, by = earth ? -50e-6 : 0; /* Dünya alanı: ekranın yukarısı kuzey */
      ws.forEach(function (w) {
        var dx = (px - w.x) * mpp, dy = (py - w.y) * mpp, r = Math.max(.004, Math.hypot(dx, dy)), B = 2e-7 * I / r;
        bx += w.s * B * (dy / r); by += w.s * B * (-dx / r);
      });
      return [bx, by];
    }
    function upd() {
      I = +iIn.value; root.querySelector('#amIV').textContent = I;
      bDir.textContent = 'Akım yönü: ' + (dir > 0 ? 'dışarı ⊙' : 'içeri ⊗');
      bMode.textContent = two ? 'Tek tel' : 'İki paralel tel'; bMode.classList.toggle('on', two); bDir2.hidden = !two;
      bDir2.textContent = 'İkinci tel: ' + (dir2 > 0 ? 'aynı yön' : 'zıt yön');
      bEarth.textContent = 'Dünya’nın manyetik alanı: ' + (earth ? 'açık' : 'kapalı'); bEarth.classList.toggle('on', earth);
      var B2 = 2e-7 * I / .02;
      read.innerHTML = two ? ('Teller arası 6,7 cm. Metre başına kuvvet: <b>' + (2e-7 * I * I / (SPAN * .28) * 1000).toFixed(3) + ' mN/m</b> · Teller birbirini <b>' + (dir2 > 0 ? 'çekiyor' : 'itiyor') + '</b>')
        : ('Telden 2 cm uzakta alan: <b>' + (B2 * 1e6).toFixed(0) + ' µT</b> · Dünya’nın alanı: <b>≈ 50 µT</b>');
    }
    iIn.addEventListener('input', upd);
    bDir.addEventListener('click', function () { dir = -dir; upd(); });
    bDir2.addEventListener('click', function () { dir2 = -dir2; upd(); });
    bMode.addEventListener('click', function () { two = !two; upd(); });
    bEarth.addEventListener('click', function () { earth = !earth; upd(); });
    upd();
    function frame(t) {
      var dt = lastT ? Math.min(.05, (t - lastT) / 1000) : .016; lastT = t;
      var c = cv.ctx, W = cv.W, H = cv.H, ws = wires(), sp = W < 560 ? 40 : 46, k = 0; grid(c, W, H);
      /* alan çemberleri */
      rot += dt * I * .08;
      ws.forEach(function (w) {
        if (!I) return;
        for (var r = 34; r < 150; r += 38) {
          c.strokeStyle = 'rgba(217,164,65,' + (0.05 + I / 20 * .18) * (1 - r / 170) + ')'; c.lineWidth = 1.5; c.setLineDash([6, 8]); c.lineDashOffset = -w.s * rot * 40;
          c.beginPath(); c.arc(w.x, w.y, r, 0, 7); c.stroke();
        }
        c.setLineDash([]);
      });
      /* pusulalar */
      for (var y = sp / 2 + 8; y < H; y += sp) for (var xx = sp / 2 + 6; xx < W; xx += sp) {
        var near = ws.some(function (w) { return Math.hypot(xx - w.x, y - w.y) < 26; }); if (near) continue;
        var f = field(xx, y, ws), mag = Math.hypot(f[0], f[1]), key = k++;
        var tgt = mag < 1e-9 ? (ang[key] == null ? -Math.PI / 2 : ang[key]) : Math.atan2(f[1], f[0]);
        var cur = ang[key] == null ? tgt : ang[key], d = Math.atan2(Math.sin(tgt - cur), Math.cos(tgt - cur)); cur += d * Math.min(1, dt * 8); ang[key] = cur;
        var L = sp * .34, ca = Math.cos(cur), sa = Math.sin(cur);
        c.fillStyle = '#16181b'; c.beginPath(); c.arc(xx, y, L + 3, 0, 7); c.fill();
        c.fillStyle = RED; c.beginPath(); c.moveTo(xx + ca * L, y + sa * L); c.lineTo(xx - sa * 3.2, y + ca * 3.2); c.lineTo(xx + sa * 3.2, y - ca * 3.2); c.closePath(); c.fill();
        c.fillStyle = '#e8e8e8'; c.beginPath(); c.moveTo(xx - ca * L, y - sa * L); c.lineTo(xx - sa * 3.2, y + ca * 3.2); c.lineTo(xx + sa * 3.2, y - ca * 3.2); c.closePath(); c.fill();
      }
      /* teller */
      ws.forEach(function (w, i) {
        c.fillStyle = '#2a2016'; c.strokeStyle = CU; c.lineWidth = 3; c.beginPath(); c.arc(w.x, w.y, 15, 0, 7); c.fill(); c.stroke();
        c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 2.5;
        if (w.s > 0) { c.beginPath(); c.arc(w.x, w.y, 4, 0, 7); c.fill(); } else { c.beginPath(); c.moveTo(w.x - 6, w.y - 6); c.lineTo(w.x + 6, w.y + 6); c.moveTo(w.x + 6, w.y - 6); c.lineTo(w.x - 6, w.y + 6); c.stroke(); }
        if (two && I) { var o = ws[1 - i], s = (dir2 > 0 ? 1 : -1) * Math.sign(o.x - w.x), len = 12 + I * 1.6; arrow(c, w.x + s * 20, w.y - 30, w.x + s * (20 + len), w.y - 30, LIME, 3); }
      });
      if (earth) { arrow(c, W - 26, 52, W - 26, 18, '#73767c', 2); txt(c, 'K', W - 26, 68, '#73767c', '700 11px Inter', 'center'); }
      txt(c, two ? 'Kuvvet okları yeşil' : 'Kırmızı uç = pusulanın kuzey ucu', 12, H - 12, '#73767c', '600 11px Inter');
    }
    return { cv: cv, frame: frame };
  }

  /* 4) Watt — güç */
  function watt(root, x) {
    root.innerHTML = shell(x, slider('waM', 'Kütle', 10, 500, 10, 100, 'kg') + slider('waH', 'Yükseklik', 1, 30, 1, 10, 'm') + slider('waT', 'Süre', 1, 60, 1, 10, 'saniye') +
      '<div class="lab-b"><button class="btn s on" id="waGo">' + h.ico('play') + 'Yükü kaldır</button></div>',
      '<p><b>İş</b>, bir kuvvetin bir yükü belli bir mesafe boyunca hareket ettirmesidir: İş = kütle × yerçekimi ivmesi × yükseklik (W = m·g·h). <b>Güç</b> ise bu işin ne kadar sürede yapıldığıdır: P = İş ÷ süre. Aynı yükü yarı sürede kaldırmak iki kat güç gerektirir.</p>' +
      '<p><b>Beygir gücü:</b> Watt, makinelerini satarken onları atlarla karşılaştırmak için bu birimi tanımladı: 1 beygir gücü = dakikada 33.000 libre-ayak ≈ <b>745,7 watt</b>. Güç birimi watt (W) 1882’de onun adıyla anılmaya başlandı.</p><p>Not: Animasyon 4 kat hızlandırılmıştır; hesaplar gerçek süreyle yapılır.</p>');
    var cv = makeCanvas(root.querySelector('canvas'), function (w) { return w < 560 ? 320 : 340; });
    var mIn = root.querySelector('#waM'), hIn = root.querySelector('#waH'), tIn = root.querySelector('#waT'), read = root.querySelector('.lab-read');
    var M = 100, Hm = 10, T = 10, prog = 0, go = true, lastT = 0, hold = 0;
    function upd() {
      M = +mIn.value; Hm = +hIn.value; T = +tIn.value;
      root.querySelector('#waMV').textContent = M; root.querySelector('#waHV').textContent = Hm; root.querySelector('#waTV').textContent = T;
      var Wk = M * 9.81 * Hm, P = Wk / T;
      read.innerHTML = 'İş: <b>' + Math.round(Wk).toLocaleString('tr-TR') + ' J</b> · Güç: <b>' + Math.round(P).toLocaleString('tr-TR') + ' W</b> = <b>' + (P / 1000).toFixed(2) + ' kW</b> = <b>' + (P / 745.7).toFixed(2) + ' beygir gücü</b> · Bu güç <b>' + Math.round(P / 10) + '</b> adet 10 W’lık LED lambayı yakmaya yeter.';
    }
    [mIn, hIn, tIn].forEach(function (el) { el.addEventListener('input', function () { upd(); prog = 0; go = true; }); });
    root.querySelector('#waGo').addEventListener('click', function () { prog = 0; go = true; hold = 0; });
    upd();
    function frame(t) {
      var dt = lastT ? Math.min(.05, (t - lastT) / 1000) : .016; lastT = t;
      if (go) { prog += dt * 4 / T; if (prog >= 1) { prog = 1; go = false; hold = 0; } } else { hold += dt; if (hold > 1.6) { prog = 0; go = true; } }
      var c = cv.ctx, W = cv.W, H = cv.H, gy = H - 34, top = 40, tx = W * .5, P = M * 9.81 * Hm / T; grid(c, W, H);
      c.fillStyle = '#16181b'; c.fillRect(0, gy, W, H - gy); c.strokeStyle = '#34373c'; c.beginPath(); c.moveTo(0, gy + .5); c.lineTo(W, gy + .5); c.stroke();
      /* kule ve makara */
      c.strokeStyle = '#6b6f75'; c.lineWidth = 4; c.beginPath(); c.moveTo(tx - 70, gy); c.lineTo(tx - 70, top); c.lineTo(tx + 10, top); c.stroke();
      c.lineWidth = 2; for (var yy = gy; yy > top + 10; yy -= 26) { c.beginPath(); c.moveTo(tx - 70, yy); c.lineTo(tx - 56, yy - 13); c.lineTo(tx - 70, yy - 26); c.stroke(); }
      c.fillStyle = '#121315'; c.strokeStyle = LIME; c.lineWidth = 2.5; c.beginPath(); c.arc(tx + 10, top + 12, 12, 0, 7); c.fill(); c.stroke();
      /* yük */
      var maxLift = gy - top - 80, liftPx = maxLift * Math.min(1, Hm / 30), bs = 24 + Math.min(1, M / 500) * 26, by = gy - bs - liftPx * prog;
      c.strokeStyle = '#ddd'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx + 22, top + 12); c.lineTo(tx + 22, by); c.moveTo(tx - 2, top + 12); c.lineTo(tx - 2, gy - 28); c.stroke();
      c.fillStyle = '#f5c542'; rr(c, tx + 22 - bs / 2, by, bs, bs, 4); c.fill(); txt(c, M + ' kg', tx + 22, by + bs / 2 + 4, '#0b0c0d', '800 11px Inter', 'center');
      /* hedef yükseklik cetveli */
      var hx = tx + 80, hy = gy - bs - liftPx; c.setLineDash([4, 6]); c.strokeStyle = '#4a4d52'; c.beginPath(); c.moveTo(tx + 22 + bs / 2 + 6, hy + bs); c.lineTo(hx + 20, hy + bs); c.stroke(); c.setLineDash([]);
      arrow(c, hx, gy, hx, hy + bs, '#73767c', 1.5); txt(c, Hm + ' m', hx + 8, (gy + hy + bs) / 2, '#fff', '700 13px Montserrat');
      /* motor ve güç göstergesi */
      var mx2 = tx - 70, act = go ? 1 : 0; c.fillStyle = '#1c1d20'; c.strokeStyle = act ? LIME : '#34373c'; c.lineWidth = 2; rr(c, mx2 - 40, gy - 30, 64, 30, 6); c.fill(); c.stroke();
      txt(c, 'MOTOR', mx2 - 8, gy - 11, act ? LIME : MUT, '400 8px Michroma, sans-serif', 'center');
      var gx = W < 560 ? 22 : W * .08, gh = gy - top - 20, fr = Math.min(1, Math.log10(1 + P) / Math.log10(1 + 150000));
      c.fillStyle = '#121315'; rr(c, gx, top, 18, gh, 9); c.fill(); var grd = c.createLinearGradient(0, top + gh, 0, top); grd.addColorStop(0, LIME); grd.addColorStop(1, RED);
      c.fillStyle = grd; rr(c, gx, top + gh * (1 - fr), 18, gh * fr, 9); c.fill();
      txt(c, 'GÜÇ', gx + 9, top - 10, MUT, '400 9px Michroma, sans-serif', 'center');
      var pw = P >= 1000 ? (P / 1000).toFixed(1) + ' kW' : Math.round(P) + ' W'; txt(c, pw, gx + 26, top + gh * (1 - fr) + 12, '#fff', '700 13px Montserrat');
      /* zaman */
      txt(c, 'Süre: ' + (prog * T).toFixed(1) + ' / ' + T + ' s', W - 14, 24, '#fff', '700 13px Inter', 'right');
      txt(c, 'Beygir gücü: ' + (P / 745.7).toFixed(2), W - 14, 44, LIME, '700 13px Inter', 'right');
    }
    return { cv: cv, frame: frame };
  }

  var EXP_FN = { induction: induction, ohm: ohm, ampere: ampere, watt: watt };
  function startLabs() {
    document.querySelectorAll('.lab[data-exp]').forEach(function (el) {
      var x = EXPS.find(function (z) { return z.id === el.dataset.exp; }), fn = EXP_FN[el.dataset.exp];
      if (x && fn) { try { running.push(fn(el, x)); } catch (e) { el.innerHTML = '<p class="empty">Deney bu tarayıcıda başlatılamadı.</p>'; } }
    });
    if (running.length) { window.addEventListener('resize', onResize); raf = requestAnimationFrame(loop); }
  }
  function stopLabs() { if (raf) cancelAnimationFrame(raf); raf = 0; running = []; window.removeEventListener('resize', onResize); }

  function onClick(e) {
    var t = e.target, b;
    if ((b = t.closest('[data-ivcat]'))) {
      catSel = b.dataset.ivcat; document.querySelectorAll('[data-ivcat]').forEach(function (x) { x.classList.toggle('on', x === b); });
      var l = document.getElementById('ivList'); if (l) l.innerHTML = list(); return;
    }
    if ((b = t.closest('[data-ivjump]'))) { var tg = document.getElementById(b.dataset.ivjump); if (tg) { e.preventDefault(); tg.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
    if (t.closest('[data-ivlab]')) wantLab = true;
  }

  VY.MODULES = VY.MODULES || [];
  VY.MODULES.push({
    nav: 'icatlar',
    match: function (r) { return r === 'icatlar' || (r.indexOf('mucit-') === 0 && !!sci(r.slice(6))); },
    render: function (r) {
      h = VY.h; curSci = r === 'icatlar' ? null : sci(r.slice(6));
      if (!curSci) return { html: '<div class="iv-view">' + hub() + '</div>', title: 'Inventions · İcatlar ve Mucitler · VYCTORY', desc: '8 alanda dünyayı değiştiren icatlar, 10 bilim insanının hikâyesi ve tarayıcıda çalışan fizik deneyleri.' };
      return { html: '<div class="iv-view">' + page(curSci) + '</div>', title: curSci.name + ' · Inventions · VYCTORY', desc: curSci.short };
    },
    mount: function () {
      document.addEventListener('click', onClick); startLabs();
      if (wantLab) { wantLab = false; setTimeout(function () { var l = document.getElementById('lab'); if (l) l.scrollIntoView({ block: 'start' }); }, 60); }
    },
    unmount: function () { document.removeEventListener('click', onClick); stopLabs(); curSci = null; }
  });
})();
