/* VYCTORY — The Archive (görsel müze)
   Adresler: #arsiv (müze girişi), #kayit-<kimlik> (kayıt sayfası). Veriler: js/data-archive.js */
(function () {
  'use strict';
  var A = VY.ARCHIVE || [], COLS = VY.ARC_COLS || [], TYPES = VY.ARC_TYPES || [];
  var h, cur = null, F = { q: '', col: '', type: '', lvl: '', sub: '' }, tt = 0, gCenter = null;
  var MON = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function rec(id) { return A.find(function (r) { return r.id === id; }); }
  function col(id) { return COLS.find(function (c) { return c.id === id; }); }
  function img(r) { return r.cover || VY.art(r.art, 'arsiv-' + r.id, r.col === 'tarih' ? '#ff3b47' : '#c6f432'); }
  function words(r) { return ((r.sum || []).join(' ') + ' ' + (r.story || '') + ' ' + (r.impact || '')).split(/\s+/).length; }
  function mins(r) { return Math.max(1, Math.ceil(words(r) / 130)); }
  function yr(y) { return y < 0 ? 'MÖ ' + (-y) : String(y); }
  function norm(s) { return String(s).toLocaleLowerCase('tr').replace(/[’'"]/g, ''); }
  /* Listelenecek kayıtlar: önizleme kaydı (hidden) hiçbir listede görünmez. Zaman çizelgesi yalnızca yılı olan kayıtları kullanır. */
  function LIST() { return A.filter(function (r) { return !r.hidden; }); }
  var SORTED = [];
  function sortAll() { SORTED = LIST().filter(function (r) { return typeof r.y === 'number' && isFinite(r.y); }).sort(function (a, b) { return a.y - b.y; }); }
  sortAll();
  var READ_KEY = 'vy2-archive';
  function readSet() { try { return JSON.parse(localStorage.getItem(READ_KEY)) || {}; } catch (e) { return {}; } }
  function markRead(id) { var s = readSet(); s[id] = Date.now(); try { localStorage.setItem(READ_KEY, JSON.stringify(s)); } catch (e) { } }

  /* arama dizini */
  var indexed = {};
  function indexAll() {
    LIST().forEach(function (r) {
      if (indexed[r.id]) return; indexed[r.id] = 1;
      VY.SEARCH.push({ href: '#kayit-' + r.id, img: img(r), h: r.t, sub: 'The Archive · ' + r.type + (r.date ? ' · ' + r.date : ''), txt: r.t + ' arşiv archive ' + (r.by || '') + ' ' + (r.sub || '') + ' ' + (r.tags || []).join(' ') + ' ' + r.d + ' ' + r.type + ' ' + col(r.col).tr });
    });
  }
  indexAll();
  /* VYCTORY CMS (js/cms.js) yeni kayıt ekledikten sonra bunu çağırır */
  VY.archiveRefresh = function () { sortAll(); indexAll(); };

  /* ---------- Arşivde Bugün ---------- */
  function today() {
    var now = new Date(), y = now.getFullYear(), t0 = new Date(y, now.getMonth(), now.getDate()).getTime(), best = null, bestD = 1e15, exact = [];
    LIST().forEach(function (r) {
      if (!r.day) return; var p = r.day.split('-'), m = +p[1] - 1, d = +p[2];
      var t = new Date(y, m, d).getTime(); if (t < t0) t = new Date(y + 1, m, d).getTime();
      var diff = t - t0; if (diff === 0) exact.push(r); if (diff < bestD) { bestD = diff; best = r; }
    });
    var r = exact.length ? exact[Math.floor(Math.random() * exact.length)] : best;
    return r ? { r: r, exact: !!exact.length, days: Math.round(bestD / 864e5) } : null;
  }
  function dayLabel(r) { var p = r.day.split('-'); return (+p[2]) + ' ' + MON[+p[1] - 1] + ' ' + (+p[0]); }

  /* ---------- Kart ---------- */
  function card(r, rd) {
    var e = h.esc;
    return '<article class="course arc-card' + (r.cms ? ' cms' : '') + '"><div class="im"><img src="' + e(img(r)) + '" alt="" loading="lazy">' + (r.lvl ? '<span class="lvl ' + r.lvl + '">' + r.lvl + '</span>' : '') + '<span class="arc-ty' + (r.type === 'Orijinal belge' || r.type === 'Patent' ? ' o' : '') + '">' + e(r.type) + '</span></div>' +
      '<div class="bd"><span class="area">' + e(col(r.col).tr) + (r.sub ? ' · ' + e(r.sub) : '') + (r.date ? ' · ' + e(r.date) : '') + '</span><h3><a href="#kayit-' + r.id + '">' + e(r.t) + '</a></h3><p>' + e(r.d) + '</p>' +
      '<div class="arc-m"><span>' + h.ico('clock') + mins(r) + ' dk okuma</span>' + (rd && rd[r.id] ? '<span class="ok">' + h.ico('check') + 'Okundu</span>' : '') + '</div></div></article>';
  }

  /* ---------- Bağlantılı Fikirler (SVG ağ) ---------- */
  function graph(id, onHub) {
    var c = rec(id); if (!c) return '';
    var W = 640, H = 420, cx = W / 2, cy = H / 2, nodes = [], links = [], seen = {}, e = h.esc;
    seen[c.id] = 1; nodes.push({ r: c, x: cx, y: cy, lv: 0 });
    (c.rel || []).forEach(function (rid, i) {
      var r = rec(rid); if (!r || seen[rid]) return; seen[rid] = 1;
      var a = -Math.PI / 2 + i * 2 * Math.PI / c.rel.length, n = { r: r, x: cx + Math.cos(a) * 150, y: cy + Math.sin(a) * 120, lv: 1, a: a };
      nodes.push(n); links.push([nodes[0], n, 1]);
    });
    nodes.filter(function (n) { return n.lv === 1; }).forEach(function (p) {
      var k = 0;
      (p.r.rel || []).forEach(function (rid) {
        if (k >= 2 || seen[rid]) { var ex = nodes.find(function (n) { return n.r.id === rid && n.lv === 1; }); if (ex && ex !== p && !links.some(function (l) { return (l[0] === p && l[1] === ex) || (l[0] === ex && l[1] === p); })) links.push([p, ex, 3]); return; }
        var r = rec(rid); if (!r) return; seen[rid] = 1;
        var a = p.a + (k ? .42 : -.42), n = { r: r, x: cx + Math.cos(a) * 270, y: cy + Math.sin(a) * 178, lv: 2 }; k++;
        nodes.push(n); links.push([p, n, 2]);
      });
    });
    function lab(t) { return t.length > 26 ? t.slice(0, 24) + '…' : t; }
    var svg = '<svg viewBox="-60 0 ' + (W + 120) + ' ' + H + '" class="arc-g" role="img" aria-label="' + e(c.t) + ' ile bağlantılı kayıtlar">' +
      links.map(function (l) { return '<line x1="' + l[0].x + '" y1="' + l[0].y + '" x2="' + l[1].x + '" y2="' + l[1].y + '" class="l' + l[2] + '"/>'; }).join('') +
      nodes.map(function (n) {
        var rr = n.lv === 0 ? 34 : n.lv === 1 ? 22 : 13, attr = onHub ? ' href="#arsiv" data-arcg="' + n.r.id + '"' : ' href="#kayit-' + n.r.id + '"';
        var ty = n.y + rr + (n.lv === 2 ? 14 : 18);
        return '<a' + attr + ' class="n' + n.lv + '"><title>' + e(n.r.t) + '</title><circle cx="' + n.x + '" cy="' + n.y + '" r="' + rr + '"/>' +
          '<text x="' + n.x + '" y="' + (n.y + (n.lv === 2 ? 4 : 5)) + '" class="yr">' + (n.lv === 2 ? '' : e(yr(n.r.y))) + '</text>' +
          '<text x="' + n.x + '" y="' + ty + '" class="tl">' + e(lab(n.r.t)) + '</text></a>';
      }).join('') + '</svg>';
    return svg;
  }

  /* ---------- Müze girişi ---------- */
  function hub() {
    var e = h.esc, td = today(), rd = readSet(), tr = SORTED[Math.floor(SORTED.length / 2)];
    gCenter = td && td.r.rel && td.r.rel.length ? td.r.id : A[0].id;
    return '<section class="arc-hero"><div class="wrap">' + h.crumb([['Home', 'kesfet'], ['The Archive']]) +
      '<span class="eg-k">THE ARCHIVE · DİJİTAL MÜZE</span><h1>The Archive<span class="dot">.</span></h1>' +
      '<p class="d">Bilim, mühendislik, tarih, sanat ve fikirlerin dönüm noktaları. Her kayıtta editoryal özet ile orijinal belge bilgisi ayrı tutulur; her bilgi kaynağıyla birlikte verilir.</p>' +
      '<label class="arc-q">' + h.ico('search') + '<input id="arcQ" type="search" placeholder="Arşivde ara: Galileo, patent, 1903, harita…" value="' + e(F.q) + '" aria-label="Arşivde ara"></label>' +
      '<div class="arc-stats"><span><b>' + LIST().length + '</b> kayıt</span><span><b>' + COLS.length + '</b> koleksiyon</span><span><b>' + yr(SORTED[0].y) + ' – ' + SORTED[SORTED.length - 1].y + '</b></span></div></div></section>' +

      '<section class="sec arc-feat"><div class="wrap arc-two">' +
      (td ? '<div class="arc-today"><span class="arc-k">' + h.ico('cal') + (td.exact ? 'ARŞİVDE BUGÜN' : 'YAKLAŞAN YILDÖNÜMÜ · ' + td.days + ' gün sonra') + '</span>' +
        '<div class="arc-today-b"><div class="dd"><b>' + (+td.r.day.split('-')[2]) + '</b><span>' + MON[+td.r.day.split('-')[1] - 1] + '</span><small>' + td.r.day.split('-')[0] + '</small></div>' +
        '<div><h3><a href="#kayit-' + td.r.id + '">' + e(td.r.t) + '</a></h3><p>' + e(td.r.d) + '</p><a class="btn s" href="#kayit-' + td.r.id + '">Kaydı aç' + h.ico('arr') + '</a></div></div></div>' : '') +
      '<div class="arc-tt"><span class="arc-k">' + h.ico('time') + 'ZAMAN YOLCULUĞU</span>' +
      '<div class="arc-tt-y" id="ttY">' + yr(tr.y) + '</div><input type="range" id="ttR" min="0" max="' + (SORTED.length - 1) + '" value="' + SORTED.indexOf(tr) + '" aria-label="Zaman yolculuğu: yıl seç">' +
      '<div class="arc-tt-ax"><span>' + yr(SORTED[0].y) + '</span><span>' + SORTED[SORTED.length - 1].y + '</span></div>' +
      '<div id="ttC" class="arc-tt-c">' + ttCard(tr) + '</div><button class="btn s" id="ttRnd">' + h.ico('compass') + 'Rastgele yolculuk</button></div></div></section>' +

      '<section class="sec t0"><div class="wrap">' + h.head('Koleksiyonlar') + '<div class="arc-cols">' +
      COLS.map(function (c) {
        var n = LIST().filter(function (r) { return r.col === c.id; }).length;
        return '<button class="arc-col' + (F.col === c.id ? ' on' : '') + '" data-arccol="' + c.id + '"><img src="' + VY.art(c.art, 'arsiv-col-' + c.id, c.id === 'tarih' ? '#ff3b47' : '#c6f432') + '" alt="" loading="lazy"><span><b>' + e(c.name) + '</b><small>' + e(c.tr) + ' · ' + n + ' kayıt</small></span></button>';
      }).join('') + '</div></div></section>' +

      '<section class="sec t0" id="arcRes"><div class="wrap">' + h.head('Tüm kayıtlar', '<button class="btn s" id="arcClr" hidden>Filtreleri temizle</button>') +
      '<div class="arc-f"><div class="filters" aria-label="İçerik türü"><button class="chip' + (!F.type ? ' on' : '') + '" data-arctype="">Tüm türler</button>' +
      TYPES.map(function (t) { var n = LIST().filter(function (r) { return r.type === t; }).length; return '<button class="chip' + (F.type === t ? ' on' : '') + '" data-arctype="' + e(t) + '">' + e(t) + ' <small>' + n + '</small></button>'; }).join('') + '</div>' +
      '<div class="filters arc-lv" aria-label="Seviye">' + ['', 'Başlangıç', 'Orta', 'İleri'].map(function (l) { return '<button class="chip' + (F.lvl === l ? ' on' : '') + '" data-arclvl="' + l + '">' + (l || 'Tüm seviyeler') + '</button>'; }).join('') + '</div></div>' +
      '<div class="filters arc-sub" id="arcSub" aria-label="Alt kategori" hidden></div>' +
      '<p class="arc-cnt" id="arcCnt" aria-live="polite"></p><div class="grid" id="arcGrid"></div></div></section>' +

      '<section class="sec t0"><div class="wrap">' + h.head('Bağlantılı Fikirler', '<small class="iv-hd">Bir düğüme dokun, ağ o kayda göre yeniden kurulsun</small>') +
      '<div class="arc-gw"><div id="arcG">' + graph(gCenter, true) + '</div><div class="arc-gi" id="arcGi">' + gInfo(gCenter) + '</div></div></div></section>' +

      '<section class="sec t0"><div class="wrap"><div class="box arc-pol"><h3>' + h.ico('info') + 'Arşiv ilkelerimiz</h3><ul>' +
      '<li><b>Editoryal özet</b> VYCTORY tarafından yazılmış açıklamadır. <b>Orijinal belge</b> bölümü ise gerçek belgenin adını, saklandığı yeri ve kaynağını gösterir.</li>' +
      '<li>Sitede gördüğün çizimler VYCTORY illüstrasyonlarıdır, tarihî belge değildir. Telif ve erişim nedeniyle orijinal görseller siteye eklenmemiştir; kaynak bağlantılarında görülebilir.</li>' +
      '<li>Tartışmalı ya da birden fazla kişiye ait buluşlarda herkesin katkısı belirtilir. Bir hata görürsen kaynaklarla karşılaştırmanı öneririz.</li></ul></div></div></section>';
  }
  function ttCard(r) {
    return '<a class="arc-tt-card" href="#kayit-' + r.id + '"><img src="' + img(r) + '" alt=""><span><small>' + h.esc(col(r.col).tr) + ' · ' + h.esc(r.date) + '</small><b>' + h.esc(r.t) + '</b></span>' + h.ico('arr') + '</a>';
  }
  function gInfo(id) {
    var r = rec(id);
    return '<span class="arc-k">' + h.esc(col(r.col).tr) + ' · ' + h.esc(yr(r.y)) + '</span><h3>' + h.esc(r.t) + '</h3><p>' + h.esc(r.d) + '</p><a class="btn s" href="#kayit-' + r.id + '">Kaydı aç' + h.ico('arr') + '</a>';
  }
  function results() {
    var q = norm(F.q.trim()), rd = readSet();
    subChips();
    var L = LIST().filter(function (r) {
      if (F.col && r.col !== F.col) return false; if (F.type && r.type !== F.type) return false; if (F.lvl && r.lvl !== F.lvl) return false;
      if (F.sub && r.subId !== F.sub) return false;
      if (!q) return true;
      var hay = norm([r.t, r.d, r.by || '', r.date || '', r.type, r.sub || '', (r.tags || []).join(' '), col(r.col).tr, col(r.col).name, (r.sum || []).join(' '), (r.orig || []).join(' ')].join(' '));
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
    });
    var g = document.getElementById('arcGrid'), c = document.getElementById('arcCnt'), clr = document.getElementById('arcClr');
    if (!g) return;
    g.innerHTML = L.length ? L.map(function (r) { return card(r, rd); }).join('') : '<div class="box eg-soon"><b>Sonuç bulunamadı.</b><p>' + (F.type === 'Video/animasyon' ? 'Bu türde şimdilik tek kayıt var; ' : '') + 'Farklı bir sözcük dene ya da filtreleri temizle.</p></div>';
    var parts = []; if (F.col) parts.push(col(F.col).tr); if (F.sub) { var sb = subOf(F.sub); if (sb) parts.push(sb.name); } if (F.type) parts.push(F.type); if (F.lvl) parts.push(F.lvl); if (F.q.trim()) parts.push('“' + F.q.trim() + '”');
    c.textContent = L.length + ' kayıt gösteriliyor' + (parts.length ? ' · ' + parts.join(' · ') : '');
    clr.hidden = !(F.col || F.type || F.lvl || F.sub || F.q.trim());
  }
  /* Alt kategori çipleri (yönetim panelinden eklenen alt kategoriler) */
  function subOf(id) { var S = VY.ARC_SUBS || []; for (var i = 0; i < S.length; i++) if (S[i].id === id) return S[i]; return null; }
  function subChips() {
    var box = document.getElementById('arcSub'); if (!box) return;
    var e = h.esc, L = LIST(), subs = (VY.ARC_SUBS || []).filter(function (s) { return s.col === F.col && L.some(function (r) { return r.subId === s.id; }); });
    if (F.sub && !subs.some(function (s) { return s.id === F.sub; })) F.sub = '';
    box.hidden = !F.col || !subs.length;
    box.innerHTML = box.hidden ? '' : '<button class="chip' + (!F.sub ? ' on' : '') + '" data-arcsub="">Tüm alt kategoriler</button>' +
      subs.map(function (s) { var n = L.filter(function (r) { return r.subId === s.id; }).length; return '<button class="chip' + (F.sub === s.id ? ' on' : '') + '" data-arcsub="' + e(s.id) + '">' + e(s.name) + ' <small>' + n + '</small></button>'; }).join('');
  }

  /* ---------- Kayıt sayfası ---------- */
  function page(r) {
    if (r.cms) return cmsPage(r);
    var e = h.esc, c = col(r.col), sib = A.filter(function (x) { return x.col === r.col; }), i = sib.indexOf(r), prev = sib[(i + sib.length - 1) % sib.length], next = sib[(i + 1) % sib.length];
    return '<article class="arc-page"><div class="wrap"><div class="post-h">' + h.crumb([['Home', 'kesfet'], ['The Archive', 'arsiv'], [c.name]]) +
      '<div class="arc-tags"><span class="arc-ty' + (r.type === 'Orijinal belge' || r.type === 'Patent' ? ' o' : '') + '">' + e(r.type) + '</span><span class="lvl ' + r.lvl + '">' + r.lvl + '</span></div>' +
      '<h1>' + e(r.t) + '</h1><p class="lead">' + e(r.d) + '</p>' +
      '<div class="iv-facts"><span>' + h.ico('cal') + '<small>Dönem / tarih</small><b>' + e(r.date) + '</b></span><span>' + h.ico('user') + '<small>Yazar / kişi</small><b>' + e(r.by) + '</b></span><span>' + h.ico('clock') + '<small>Okuma süresi</small><b>' + mins(r) + ' dk</b></span></div></div>' +
      '<div class="post-im iv-im"><img src="' + img(r) + '" alt=""><span class="iv-cap">VYCTORY illüstrasyonu — orijinal belge değildir</span></div>' +
      '<div class="arc-cols2">' +
      '<section class="arc-ed"><span class="arc-lab">' + h.ico('read') + 'EDİTORYAL ÖZET · VYCTORY</span><h2>Özet</h2>' + r.sum.map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') + '</section>' +
      '<aside class="arc-or"><span class="arc-lab red">' + h.ico('doc') + 'ORİJİNAL BELGE</span><h3>' + e(r.orig[0]) + '</h3>' +
      '<dl><dt>Nerede?</dt><dd>' + e(r.orig[1]) + '</dd><dt>Not</dt><dd>' + e(r.orig[2]) + '</dd></dl>' +
      '<a class="btn s" href="' + r.refs[0][1] + '" target="_blank" rel="noopener">Kaynağında incele' + h.ico('ext') + '</a>' +
      '<p class="arc-warn">' + h.ico('info') + 'Orijinal görsel bu sitede yer almaz. Yukarıdaki görsel bir illüstrasyondur.</p></aside></div>' +
      '<div class="iv-b">' +
      '<section><h2>' + h.ico('hist') + 'Belgenin hikâyesi</h2><p>' + e(r.story) + '</p></section>' +
      '<section><h2>' + h.ico('bolt') + 'Bugüne etkisi</h2><p>' + e(r.impact) + '</p></section>' +
      '<section><h2>' + h.ico('link') + 'Kaynak ve referanslar</h2><ul class="iv-refs">' + r.refs.map(function (x) { return '<li><a href="' + x[1] + '" target="_blank" rel="noopener">' + e(x[0]) + h.ico('ext') + '</a></li>'; }).join('') + '</ul></section>' +
      '<section><h2>' + h.ico('net') + 'Bağlantılı fikirler</h2><div class="arc-gw solo">' + graph(r.id, false) + '</div></section>' +
      '</div>' +
      '<section class="sec t0"><div class="iv-b" style="max-width:none">' + h.head('İlişkili kayıtlar') + '<div class="grid">' + r.rel.map(function (id) { return card(rec(id), readSet()); }).join('') + '</div></div></section>' +
      '<div class="iv-b"><nav class="iv-pn"><a href="#kayit-' + prev.id + '">' + h.ico('left') + '<small>Önceki</small><b>' + e(prev.t) + '</b></a><a href="#arsiv">' + h.ico('grid') + '<b>Arşiv</b></a><a href="#kayit-' + next.id + '"><small>Sonraki</small><b>' + e(next.t) + '</b>' + h.ico('arr') + '</a></nav></div>' +
      '</div></article>';
  }

  /* ---------- Yönetim panelinden gelen kayıt (VYCTORY CMS) ---------- */
  function fsize(b) { return !b ? '' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function media(f) {
    var e = h.esc, u = e(f.url), n = e(f.name || 'Dosya');
    if (!f.url) return '';
    if (/^image\//.test(f.mime)) return '<figure class="cms-fig"><img src="' + u + '" alt="' + n + '" loading="lazy"></figure>';
    if (/^video\//.test(f.mime)) return '<figure class="cms-fig"><video src="' + u + '" controls preload="metadata" playsinline></video></figure>';
    if (f.mime === 'application/pdf') return '<div class="cms-pdf"><iframe src="' + u + '" title="' + n + '" loading="lazy"></iframe></div>';
    return '';
  }
  function cmsPage(r) {
    var e = h.esc, c = col(r.col), sib = LIST().filter(function (x) { return x.col === r.col; }), i = sib.indexOf(r);
    var prev = i < 0 ? null : sib[(i + sib.length - 1) % sib.length], next = i < 0 ? null : sib[(i + 1) % sib.length];
    var files = (r.files || []).filter(function (f) { return f.url; });
    var shown = files.filter(function (f) { return !f.original; });
    return '<article class="arc-page cms-page"><div class="wrap">' +
      (r.hidden ? '<div class="cms-prev-bar">' + h.ico('info') + 'ÖNİZLEME — Bu içerik henüz yayında değil. Ziyaretçiler göremez.</div>' : '') +
      '<div class="post-h">' + h.crumb([['Home', 'kesfet'], ['The Archive', 'arsiv'], [c.name]]) +
      '<div class="arc-tags"><span class="arc-ty">' + e(r.type) + '</span>' + (r.sub ? '<span class="cms-sub">' + e(r.sub) + '</span>' : '') + '</div>' +
      '<h1>' + e(r.t) + '</h1>' + (r.d ? '<p class="lead">' + e(r.d) + '</p>' : '') +
      '<div class="iv-facts">' + (r.date ? '<span>' + h.ico('cal') + '<small>Dönem / tarih</small><b>' + e(r.date) + '</b></span>' : '') +
      '<span>' + h.ico('book') + '<small>Koleksiyon</small><b>' + e(c.tr) + (r.sub ? ' · ' + e(r.sub) : '') + '</b></span>' +
      '<span>' + h.ico('doc') + '<small>İçerik türü</small><b>' + e(r.type) + '</b></span></div></div>' +
      (r.cover ? '<div class="post-im iv-im cms-cover"><img src="' + e(r.cover) + '" alt="' + e(r.t) + '">' + (r.rights ? '<span class="iv-cap">' + e(r.rights.split('\n')[0].slice(0, 140)) + '</span>' : '') + '</div>' :
        '<div class="post-im iv-im"><img src="' + e(img(r)) + '" alt=""><span class="iv-cap">VYCTORY illüstrasyonu</span></div>') +
      '<div class="arc-cols2">' +
      '<section class="arc-ed"><span class="arc-lab">' + h.ico('read') + 'AÇIKLAMA</span><h2>' + e(r.t) + '</h2>' +
      ((r.sum && r.sum.length) ? r.sum.map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') : '<p>' + e(r.d || '') + '</p>') + '</section>' +
      '<aside class="arc-or"><span class="arc-lab red">' + h.ico('doc') + 'KAYNAK VE KULLANIM</span>' +
      '<dl>' + (r.rights ? '<dt>Telif / kullanım</dt><dd class="cms-pre">' + e(r.rights) + '</dd>' : '') +
      (r.tags && r.tags.length ? '<dt>Etiketler</dt><dd class="cms-tags">' + r.tags.map(function (t) { return '<span>' + e(t) + '</span>'; }).join('') + '</dd>' : '') + '</dl>' +
      (r.source ? '<a class="btn s" href="' + e(r.source) + '" target="_blank" rel="noopener noreferrer">Kaynağında incele' + h.ico('ext') + '</a>' : '') + '</aside></div>' +
      '<div class="iv-b">' +
      (shown.some(function (f) { return media(f); }) ? '<section><h2>' + h.ico('grid') + 'Dosyalar</h2><div class="cms-media">' + shown.map(media).join('') + '</div></section>' : '') +
      (files.length ? '<section><h2>' + h.ico('link') + 'İndir</h2><ul class="iv-refs cms-dl">' + files.map(function (f) {
        return '<li><a href="' + e(f.url) + '" target="_blank" rel="noopener" download>' + e(f.name || 'Dosya') + (f.original ? ' <small>(orijinal)</small>' : '') + ' <small>' + fsize(f.size) + '</small>' + h.ico('ext') + '</a></li>';
      }).join('') + '</ul></section>' : '') +
      '</div>' +
      (prev && sib.length > 1 ? '<div class="iv-b"><nav class="iv-pn"><a href="#kayit-' + e(prev.id) + '">' + h.ico('left') + '<small>Önceki</small><b>' + e(prev.t) + '</b></a><a href="#arsiv">' + h.ico('grid') + '<b>Arşiv</b></a><a href="#kayit-' + e(next.id) + '"><small>Sonraki</small><b>' + e(next.t) + '</b>' + h.ico('arr') + '</a></nav></div>' :
        '<div class="iv-b"><nav class="iv-pn"><a href="#arsiv">' + h.ico('grid') + '<b>Arşive dön</b></a></nav></div>') +
      '</div></article>';
  }

  /* ---------- Olaylar ---------- */
  function onClick(e) {
    var t = e.target, b;
    if ((b = t.closest('[data-arccol]'))) { F.col = F.col === b.dataset.arccol ? '' : b.dataset.arccol; F.sub = ''; document.querySelectorAll('[data-arccol]').forEach(function (x) { x.classList.toggle('on', x.dataset.arccol === F.col); }); results(); jump(); return; }
    if ((b = t.closest('[data-arcsub]'))) { F.sub = b.dataset.arcsub; results(); return; }
    if ((b = t.closest('[data-arctype]'))) { F.type = b.dataset.arctype; document.querySelectorAll('[data-arctype]').forEach(function (x) { x.classList.toggle('on', x === b); }); results(); return; }
    if ((b = t.closest('[data-arclvl]'))) { F.lvl = b.dataset.arclvl; document.querySelectorAll('[data-arclvl]').forEach(function (x) { x.classList.toggle('on', x === b); }); results(); return; }
    if (t.closest('#arcClr')) { F = { q: '', col: '', type: '', lvl: '', sub: '' }; document.getElementById('arcQ').value = ''; document.querySelectorAll('[data-arccol]').forEach(function (x) { x.classList.remove('on'); }); document.querySelectorAll('[data-arctype],[data-arclvl]').forEach(function (x) { x.classList.toggle('on', x.dataset.arctype === '' || x.dataset.arclvl === ''); }); results(); return; }
    if ((b = t.closest('[data-arcg]'))) { e.preventDefault(); gCenter = b.dataset.arcg; document.getElementById('arcG').innerHTML = graph(gCenter, true); document.getElementById('arcGi').innerHTML = gInfo(gCenter); return; }
    if (t.closest('#ttRnd')) { var r = document.getElementById('ttR'), v; do { v = Math.floor(Math.random() * SORTED.length); } while (SORTED.length > 1 && v === +r.value); r.value = v; tt(); return; }
  }
  function jump() { var s = document.getElementById('arcRes'); if (s && s.getBoundingClientRect().top > window.innerHeight * .6) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  var qT = 0;
  function onInput(e) {
    if (e.target.id === 'arcQ') { clearTimeout(qT); qT = setTimeout(function () { F.q = e.target.value; results(); }, 120); }
    if (e.target.id === 'ttR') tt();
  }
  tt = function () {
    var r = SORTED[+document.getElementById('ttR').value]; document.getElementById('ttY').textContent = yr(r.y);
    var c = document.getElementById('ttC'); c.innerHTML = ttCard(r); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  };

  VY.MODULES = VY.MODULES || [];
  VY.MODULES.push({
    nav: 'arsiv',
    match: function (r) { return r === 'arsiv' || (r.indexOf('kayit-') === 0 && !!rec(r.slice(6))); },
    render: function (r) {
      h = VY.h; cur = r === 'arsiv' ? null : rec(r.slice(6));
      if (!cur) return { html: '<div class="arc-view">' + hub() + '</div>', title: 'The Archive · VYCTORY', desc: 'Bilim, mühendislik, tarih, sanat, felsefe ve keşiflerin dönüm noktalarını anlatan görsel dijital müze.' };
      return { html: '<div class="arc-view">' + page(cur) + '</div>', title: cur.t + ' · The Archive · VYCTORY', desc: cur.d };
    },
    mount: function () {
      document.addEventListener('click', onClick); document.addEventListener('input', onInput);
      if (cur) markRead(cur.id); else results();
    },
    unmount: function () { document.removeEventListener('click', onClick); document.removeEventListener('input', onInput); cur = null; }
  });
})();
