/* VYCTORY v2 — Uygulama
   Sayfalar adres çubuğundaki # ile açılır: #kesfet, #muhendislik, #academy,
   #y-<yazı> (içerik detayı), #kurs-<kurs> (kurs sayfası), #kisisel. */
(function () {
  'use strict';
  var CATS = VY.CATS, A = VY.ARTICLES, COURSES = VY.COURSES;
  VY.MODULES = VY.MODULES || []; VY.SEARCH = VY.SEARCH || [];
  var LIME = '#c6f432', RED = '#ff3b47';

  /* ---------- Yardımcılar ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ico(n, c) { return '<svg class="' + (c || 'i') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function cat(id) { return CATS.find(function (c) { return c.id === id; }); }
  function art(id) { return A.find(function (a) { return a.id === id; }); }
  function course(id) { return COURSES.find(function (k) { return k.id === id; }); }
  function cname(c) { return c.sh || c.name; }
  function imgA(a) { return VY.art(a.art, a.id, cat(a.c).red ? RED : LIME); }
  function imgC(c) { return VY.art(c.art, 'kategori-' + c.id, c.red ? RED : LIME); }
  function imgK(k) { return VY.art(k.art, 'kurs-' + k.id, LIME); }
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function fdate(d) { var p = d.split('-'); return (+p[2]) + ' ' + AY[p[1] - 1] + ' ' + p[0]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var byDate = A.slice().sort(function (x, y) { return y.d.localeCompare(x.d); });

  /* ---------- Bu cihazda saklanan veriler ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('vy2-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('vy2-' + k, JSON.stringify(v)); } catch (e) { } }
  };
  var S = {};
  function load() {
    S.saved = store.get('saved', []).filter(function (id) { return typeof id === 'string' && art(id); });
    S.lists = store.get('lists', [{ id: 'l1', name: 'Daha sonra oku', items: [] }]);
    S.recent = store.get('recent', []).filter(art);
    S.prog = store.get('prog', {});
    S.quiz = store.get('quiz', {});
    S.read = store.get('read', false);
    S.profile = store.get('profile', null);
    if (!S.profile) { /* v1'den kalan profil bilgisini taşı */
      var old = null; try { old = JSON.parse(localStorage.getItem('vy-profile')); } catch (e) { }
      S.profile = { name: (old && old.name) || '', ints: (old && old.ints) || [], notes: (old && old.notes) || '' };
    }
  }
  function save(k) { store.set(k, S[k]); }
  load();

  /* ---------- Menü ---------- */
  /* Ana menü (V3): 7 ana bölüm + "Daha fazla" */
  var NAV = [
    { id: 'kesfet', name: 'Home', tr: 'Ana sayfa', ic: 'home' },
    { id: 'muhendislik', name: 'Engineering', tr: 'Mühendislik', ic: 'bolt' },
    { id: 'academy', name: 'Academy', tr: 'Eğitim – Academy', ic: 'cap' },
    { id: 'english', name: 'English Game', tr: 'İngilizce hikâye oyunu', ic: 'lang' },
    { id: 'icatlar', name: 'Inventions', tr: 'İcatlar ve mucitler', ic: 'bulb' },
    { id: 'arsiv', name: 'The Archive', tr: 'Dijital kütüphane', ic: 'book' },
    { id: 'freeworld', name: 'Free World', tr: 'Serbest keşif oyunu', ic: 'tree' }
  ];
  var MORE = CATS.filter(function (c) { return ['muhendislik', 'academy'].indexOf(c.id) < 0; }).map(function (c) { return { id: c.id, name: cname(c), ic: c.ic }; }).concat([{ id: 'kisisel', name: 'Kişisel Alan', ic: 'user' }]);
  var MOREIDS = MORE.map(function (n) { return n.id; });
  $('#nav').innerHTML = NAV.map(function (n) { return '<a href="#' + n.id + '" data-r="' + n.id + '">' + n.name + '</a>'; }).join('') +
    '<div class="more-w"><button id="moreBtn" aria-expanded="false" aria-controls="moreMenu">Daha fazla' + ico('chev', 'i chv') + '</button><div class="pop more" id="moreMenu">' +
    MORE.map(function (n) { return '<a href="#' + n.id + '" data-r="' + n.id + '">' + ico(n.ic) + n.name + '</a>'; }).join('') + '</div></div>';
  $('#drawerNav').innerHTML = NAV.map(function (n) { return '<a href="#' + n.id + '" data-r="' + n.id + '">' + ico(n.ic) + '<span>' + n.name + '<small>' + n.tr + '</small></span></a>'; }).join('') +
    '<div class="dsep">Diğer alanlar</div>' + MORE.map(function (n) { return '<a href="#' + n.id + '" data-r="' + n.id + '">' + ico(n.ic) + n.name + '</a>'; }).join('');
  $('#rail').innerHTML = NAV.map(function (n, i) { return '<a href="#' + n.id + '" data-r="' + n.id + '" title="' + n.name + '">0' + (i + 1) + '</a>'; }).join('');
  $('#tabs').innerHTML = '<a href="#kesfet" data-r="kesfet">' + ico('home') + 'Home</a><button id="tabCats" aria-label="Tüm menü">' + ico('grid') + 'Menü</button>' +
    '<a href="#english" data-r="english">' + ico('lang') + 'English</a><a href="#arsiv" data-r="arsiv">' + ico('book') + 'Archive</a><a href="#kisisel" data-r="kisisel">' + ico('user') + 'Kâşif</a>';
  $('#f1').innerHTML = NAV.slice(3).map(function (n) { return '<li><a href="#' + n.id + '">' + n.name + '</a></li>'; }).join('') + CATS.map(function (c) { return '<li><a href="#' + c.id + '">' + c.name + '</a></li>'; }).join('');
  $('#f2').innerHTML = COURSES.slice(0, 5).map(function (k) { return '<li><a href="#kurs-' + k.id + '">' + k.h + '</a></li>'; }).join('') + '<li><a href="#academy">Tüm kurslar</a></li>';

  /* ---------- Kart şablonları ---------- */
  function artCard(a, big) {
    var c = cat(a.c), on = S.saved.indexOf(a.id) > -1;
    return '<article class="art' + (big ? ' big' : '') + (c.red ? ' red' : '') + '">' +
      '<div class="im"><img src="' + imgA(a) + '" alt="" loading="lazy" width="640" height="400"><span class="tag"><span class="ctag' + (c.red ? ' red' : '') + '">' + ico(c.ic) + cname(c) + '</span></span></div>' +
      '<button class="bm' + (on ? ' on' : '') + '" data-save="' + a.id + '" aria-pressed="' + on + '" aria-label="Kaydet: ' + esc(a.h) + '">' + ico('mark') + '</button>' +
      '<div class="bd"><span class="k">' + a.t + ' · ' + a.k + '</span><h3><a href="#y-' + a.id + '">' + a.h + '</a></h3><p>' + a.s + '</p>' +
      '<div class="mt"><span>' + ico('clock') + a.m + ' dk okuma</span><span>' + ico('cal') + fdate(a.d) + '</span></div></div></article>';
  }
  function miniA(a, extra) {
    return '<a class="mini" href="#y-' + a.id + '"><img src="' + imgA(a) + '" alt="" loading="lazy" width="104" height="66"><div><b>' + a.h + '</b><span>' + cname(cat(a.c)) + ' · ' + a.m + ' dk</span></div>' + (extra || '') + '</a>';
  }
  function pct(k) { var d = (S.prog[k.id] || []).length; return Math.round(d / k.L.length * 100); }
  function courseCard(k) {
    var p = pct(k), done = (S.prog[k.id] || []).length, mins = k.L.reduce(function (s, l) { return s + l[2]; }, 0);
    return '<article class="course"><div class="im"><img src="' + imgK(k) + '" alt="" loading="lazy" width="640" height="360"><span class="lvl ' + k.lvl + '">' + k.lvl + '</span></div>' +
      '<div class="bd"><span class="area">' + k.area + '</span><h3><a href="#kurs-' + k.id + '">' + k.h + '</a></h3><p>' + k.d + '</p>' +
      '<div class="pr"><div><span>' + k.L.length + ' ders · ' + mins + ' dk</span><b>' + (done ? '%' + p : 'Başla') + '</b></div><div class="bar"><i style="width:' + p + '%"></i></div></div></div></article>';
  }
  function head(t, extra, id) { return '<div class="sh"' + (id ? ' id="' + id + '"' : '') + '><h2>' + t + '</h2><span class="ln"></span>' + (extra || '') + '</div>'; }
  function crumb(parts) { return '<nav class="crumb" aria-label="Konum">' + parts.map(function (p, i) { return (i ? '<span aria-hidden="true">/</span>' : '') + (p[1] ? '<a href="#' + p[1] + '">' + p[0] + '</a>' : '<span>' + p[0] + '</span>'); }).join('') + '</nav>'; }
  function countFor(c) { return A.filter(function (a) { return a.c === c.id; }).length; }

  /* ---------- Sayfalar ---------- */
  var V = {};

  V.home = function () {
    var feat = VY.FEATURED.map(art), lessons = COURSES.reduce(function (s, k) { return s + k.L.length; }, 0);
    var kw = ['TEKNOLOJİ', 'EĞİTİM', 'ÜRETİM', 'SANAT', 'KEŞİF', 'YAŞAM'];
    var started = COURSES.filter(function (k) { return pct(k) > 0 && pct(k) < 100; });
    var showC = started.concat(COURSES.filter(function (k) { return started.indexOf(k) < 0; })).slice(0, 3);
    return '<section class="hero" aria-label="Karşılama">' +
      '<picture><source media="(max-width:640px)" srcset="assets/hero-mobil.jpg"><img class="hbg" src="assets/hero.jpg" alt="Ay ışığında şehre bakan VYCTORY kâşifi" fetchpriority="high" width="1405" height="755"></picture>' +
      '<div class="shade"></div><div class="scan"></div><span class="corner"></span><span class="corner b"></span>' +
      '<div class="wrap"><div class="lock"><svg aria-hidden="true"><use href="#logo"/></svg><b>VYCTORY</b><span></span><em>NO RULES.<br>JUST CURIOSITY.</em></div>' +
      '<h1>Merakın sınır tanımaz<span class="dot">.</span></h1><p class="sub">Öğren. Üret. Keşfet. Kendi yolunu çiz.</p>' +
      '<div class="cta"><a class="btn p" href="#kesfet" data-scroll="alanlar">Keşfetmeye Başla' + ico('arr') + '</a>' +
      '<a class="btn g" href="#kesfet" data-scroll="nedir"><svg class="i" style="fill:currentColor;stroke:none"><path d="M7 5v14l11-7z"/></svg>VYCTORY Nedir?</a></div></div>' +
      '<div class="kw" aria-hidden="true">' + kw.map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
      '</section>' +

      '<div class="wrap" id="alanlar"><h2 class="sr">Alanlar</h2><div class="cats">' + CATS.map(function (c) {
        var sub = c.id === 'academy' ? COURSES.length + ' kurs · ' + countFor(c) + ' yazı' : countFor(c) + ' içerik';
        return '<a class="cat' + (c.red ? ' red' : '') + '" href="#' + c.id + '"><div class="im"><img src="' + imgC(c) + '" alt="" width="640" height="360"></div>' +
          '<div class="bd">' + ico(c.ic) + '<h3>' + c.name + '</h3><p>' + c.d + '</p><div class="ft"><span>' + sub + '</span>' + ico('arr') + '</div></div></a>';
      }).join('') + '</div></div>' +
      newWorlds() +
      '<section class="sec" id="nedir"><div class="wrap about"><div>' +
      '<h2>VYCTORY nedir<span class="dot">?</span></h2>' +
      '<p>VYCTORY, merak eden herkes için kurulmuş bir dijital dünya. Trafo merkezlerinden film müziklerine, Python’dan uzaydaki yaşama kadar birbirinden farklı alanlar burada aynı çatı altında buluşur.</p>' +
      '<p>Kural yok. Bir konuya bir yerden girip bambaşka bir yerden çıkabilirsin. Önemli olan soru sormak, denemek ve öğrendiğini üretmeye dönüştürmek.</p>' +
      '<div class="nums"><div><b>' + CATS.length + '</b><span>alan</span></div><div><b>' + A.length + '</b><span>içerik</span></div><div><b>' + COURSES.length + '</b><span>kurs</span></div><div><b>' + lessons + '</b><span>ders</span></div></div></div>' +
      '<div class="pillars">' + [['learn', 'Öğren', 'Seviyeli kurslar, kısa dersler ve testlerle kendi hızında ilerle.'], ['make', 'Üret', 'Projeleri adım adım takip et, kendi atölyende dene, paylaş.'], ['compass', 'Keşfet', 'Alanlar arasında gezin, beklemediğin bağlantıları bul.']].map(function (p) {
        return '<div class="pillar"><span class="pi">' + ico(p[0]) + '</span><div><b>' + p[1] + '</b><span>' + p[2] + '</span></div></div>';
      }).join('') + '</div></div></section>' +

      '<section class="sec t0"><div class="wrap">' + head('Öne Çıkanlar', '<div class="arrows"><button data-row="-1" aria-label="Önceki">' + ico('left') + '</button><button data-row="1" aria-label="Sonraki">' + ico('arr') + '</button></div>') +
      '<div class="feat">' + artCard(feat[0], true) + '<div class="stack">' + feat.slice(1, 4).map(function (a) { return miniA(a); }).join('') + '</div></div>' +
      '<div class="row" id="featRow">' + feat.slice(4).concat(feat.slice(1, 4)).map(function (a) { return artCard(a); }).join('') + '</div></div></section>' +

      '<section class="sec band"><div class="wrap">' + head('VYCTORY Academy', '<a class="more" href="#academy">Tüm kurslar' + ico('arr') + '</a>') +
      '<p class="lede">İngilizceden koruma sistemlerine, seviyeli kurslar, ilerleme takibi, testler ve çocuklar için eğitici oyunlar.</p>' +
      '<div class="grid">' + showC.map(courseCard).join('') + '</div></div></section>' +

      '<section class="sec"><div class="wrap">' + head('Yeni Eklenenler', '<a class="more" href="#" data-search>Tüm içeriklerde ara' + ico('arr') + '</a>') +
      '<div class="grid" id="newGrid">' + byDate.slice(0, 8).map(function (a) { return artCard(a); }).join('') + '</div>' +
      '<div style="text-align:center;margin-top:28px"><button class="btn s" id="moreNew">Daha fazla göster</button></div></div></section>' +

      '<section class="mani" id="manifesto"><div class="wrap"><div class="big">No rules.<br>Just curiosity<span class="dot">.</span><small>VYCTORY manifestosu: Burada kimse sana neyi merak etmen gerektiğini söylemez. Mühendis sinemayı, öğrenci uzayı, çocuk kodu keşfedebilir.</small></div>' +
      '<ol>' + VY.MANIFESTO.map(function (m) { return '<li>' + m + '</li>'; }).join('') + '</ol></div>' +
      '<svg class="slashes" aria-hidden="true"><use href="#slash"/></svg></section>';
  };

  function newWorlds() {
    var W = [['english', 'English Game', 'Choose your reality', 'Seçimlerinle değişen İngilizce bilim kurgu hikâyeleri. İlk hikâye: The Last Signal.', 'signal', LIME],
      ['icatlar', 'Inventions', 'İcatlar ve mucitler', 'Faraday’dan Curie’ye on bilim insanı, sekiz icat alanı ve tarayıcıda çalışan deneyler.', 'coil', LIME],
      ['arsiv', 'The Archive', 'Dijital bilgi müzesi', 'Sekiz koleksiyon, kısa özetler, zaman yolculuğu ve birbirine bağlı fikirler.', 'book', RED],
      ['freeworld', 'Free World', 'Serbest keşif', 'Gün batımında bir orman. Görev yok, yarış yok. Yürü, ata bin, göl kenarında dinlen.', 'forest', LIME]];
    return '<section class="sec t0" style="padding-top:clamp(44px,6vw,84px)"><div class="wrap">' + head('Yeni dünyalar', '<span class="nw">V3</span>') +
      '<div class="worlds">' + W.map(function (w) {
        return '<a class="world" href="#' + w[0] + '"><img src="' + VY.art(w[4], 'dunya-' + w[0], w[5]) + '" alt="" loading="lazy"><div class="wb"><span>' + w[2] + '</span><h3>' + w[1] + '</h3><p>' + w[3] + '</p><b>Keşfet' + ico('arr') + '</b></div></a>';
      }).join('') + '</div></div></section>';
  }

  V.cat = function (c) {
    var list = A.filter(function (a) { return a.c === c.id; });
    var topics = c.t.filter(function (t) { return list.some(function (a) { return a.t === t; }); });
    return '<section class="pb"><div class="wrap"><div>' + crumb([['Keşfet', 'kesfet'], [c.name]]) +
      '<div class="ic' + (c.red ? ' red' : '') + '">' + ico(c.ic) + '</div><h1>' + c.name + '<span class="dot">.</span></h1><p class="d">' + c.l + '</p>' +
      '<div class="filters" role="group" aria-label="Konu filtresi"><button class="chip on" data-chip="">Tümü · ' + list.length + '</button>' +
      topics.map(function (t) { return '<button class="chip" data-chip="' + t + '">' + t + '</button>'; }).join('') + '</div></div>' +
      '<div class="frame"><img src="' + imgC(c) + '" alt="' + c.name + ' illüstrasyonu" width="640" height="400"></div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="feat">' + artCard(list[0], true) + '<div class="stack">' + list.slice(1, 4).map(function (a) { return miniA(a); }).join('') + '</div></div>' +
      head('Tüm içerikler', '', 'tumu') + '<div class="grid" id="catGrid">' + list.map(function (a) { return artCard(a); }).join('') + '</div></div></section>' +
      otherCats(c.id);
  };

  function otherCats(id) {
    return '<section class="sec t0"><div class="wrap">' + head('Diğer alanlar') + '<div class="others">' + CATS.filter(function (o) { return o.id !== id; }).map(function (o) {
      return '<a class="oc' + (o.red ? ' red' : '') + '" href="#' + o.id + '">' + ico(o.ic) + cname(o) + '</a>';
    }).join('') + '</div></div></section>';
  }

  function totals() {
    var all = COURSES.reduce(function (s, k) { return s + k.L.length; }, 0), done = COURSES.reduce(function (s, k) { return s + (S.prog[k.id] || []).length; }, 0);
    return { all: all, done: done };
  }
  function nextLesson() {
    for (var i = 0; i < COURSES.length; i++) {
      var k = COURSES[i], d = S.prog[k.id] || [];
      if (d.length && d.length < k.L.length) return k;
    }
    return null;
  }

  V.academy = function () {
    var c = cat('academy'), T = totals(), nk = nextLesson();
    var lv = ['Tümü', 'Başlangıç', 'Orta', 'İleri', 'Çocuk'];
    var dq = COURSES.slice(0, 5).map(function (k) { return k.Q[0]; });
    return '<section class="pb acad-hero"><div class="wrap"><div>' + crumb([['Keşfet', 'kesfet'], ['Eğitim – Academy']]) +
      '<div class="ic">' + ico('cap') + '</div><h1>VYCTORY Academy<span class="dot">.</span></h1><p class="d">' + c.l + '</p>' +
      '<div class="filters">' + c.t.map(function (t) { return '<span class="chip" style="cursor:default">' + t + '</span>'; }).join('') + '</div></div>' +
      '<div class="overall"><h3>Öğrenme ilerlemen</h3><div class="big">' + T.done + '<small>/ ' + T.all + ' ders tamamlandı</small></div>' +
      '<div class="bar"><i style="width:' + Math.round(T.done / T.all * 100) + '%"></i></div>' +
      (nk ? '<a class="btn p" href="#kurs-' + nk.id + '" style="width:100%">Kaldığın yerden devam et' + ico('arr') + '</a><p style="color:var(--mut);font-size:13px;margin:10px 0 0">Son kursun: ' + nk.h + '</p>'
        : '<button class="btn p" data-goto="kurslar" style="width:100%">İlk kursunu seç' + ico('arr') + '</button><p style="color:var(--mut);font-size:13px;margin:10px 0 0">İlerlemen yalnızca bu cihazda saklanır.</p>') +
      '</div></div></section>' +

      '<section class="sec"><div class="wrap">' + head('Kurslar', '', 'kurslar') +
      '<div class="tabs-l" role="group" aria-label="Seviye">' + lv.map(function (l, i) { return '<button class="chip' + (i ? '' : ' on') + '" data-lvl="' + (i ? l : '') + '">' + l + '</button>'; }).join('') + '</div>' +
      '<div class="grid" id="courseGrid">' + COURSES.map(courseCard).join('') + '</div></div></section>' +

      '<section class="sec t0"><div class="wrap">' + head('Video ve PDF materyaller') +
      '<p class="lede">Örnek materyaller. Gerçek video ve PDF dosyaları eklendiğinde aynı yerde yayınlanacak.</p><div class="mats">' +
      VY.MATERIALS.map(function (m) {
        var k = course(m.course);
        return '<button class="mat ' + m.type + '" data-mat="' + m.id + '"><span class="mi">' + ico(m.type === 'pdf' ? 'doc' : 'video') + '</span><div><b>' + m.h + '</b><span>' + (m.type === 'pdf' ? 'PDF önizleme' : 'Video · ' + m.m + ' dk') + ' · ' + k.h + '</span></div></button>';
      }).join('') + '</div></div></section>' +

      '<section class="sec t0"><div class="wrap two"><div>' + head('Günün testi') + '<div class="quiz" id="dailyQuiz" data-q="gunun-testi"></div></div>' +
      '<div>' + head('Çocuk köşesi') + '<div class="kids">' +
      '<button class="game" data-game="math"><span class="gi">+−</span><div><b>Matematik Yarışı</b><span>10 soruluk toplama ve çıkarma. Yıldızları topla!</span></div></button>' +
      '<button class="game b" data-game="word"><span class="gi">Aa</span><div><b>Kelime Avcısı</b><span>İngilizce kelimeleri Türkçeleriyle eşleştir.</span></div></button>' +
      '</div><a class="oc" href="#kurs-kucuk-kasifler" style="margin-top:14px">' + ico('learn') + 'Küçük Kâşifler kursuna git</a></div></div></section>' +

      '<section class="sec t0"><div class="wrap">' + head('Academy yazıları') + '<div class="grid">' + A.filter(function (a) { return a.c === 'academy'; }).map(function (a) { return artCard(a); }).join('') + '</div></div></section>' +
      otherCats('academy');
  };

  var TYPE = { video: ['Video', 'video'], okuma: ['Okuma', 'read'], pdf: ['PDF', 'doc'], test: ['Uygulama / Test', 'quiz'] };
  function lessonHTML(k, l, i) {
    var done = (S.prog[k.id] || []).indexOf(i) > -1, t = TYPE[l[1]];
    var media = '';
    if (l[1] === 'video') media = '<div class="player"><img src="' + imgK(k) + '" alt="" loading="lazy"><div class="pc"><i>' + ico('play') + '</i><span>Örnek video · ' + l[2] + ' dk<br>Gerçek video eklendiğinde burada oynatılacak.</span></div><div class="pbar"></div></div>';
    if (l[1] === 'pdf') media = '<p style="display:flex;gap:10px;align-items:center;color:var(--mut);font-size:14px">' + ico('doc') + 'Bu derse ait PDF çalışma kâğıdı yakında eklenecek.</p>';
    return '<div class="les' + (done ? ' done' : '') + '" data-les="' + i + '"><button class="lh" data-toggle="' + i + '" aria-expanded="false">' +
      '<span class="tn">' + ico(done ? 'check' : t[1]) + '</span><span class="lt"><b>Ders ' + (i + 1) + ': ' + l[0] + '</b><span>' + t[0] + ' · ' + l[2] + ' dk</span></span>' + ico('chev', 'i chev') + '</button>' +
      '<div class="lb">' + media + '<p>' + l[3] + '</p><div class="cta">' +
      '<button class="btn s' + (done ? ' on' : '') + '" data-done="' + i + '">' + (done ? ico('check') + 'Tamamlandı' : 'Tamamlandı olarak işaretle') + '</button>' +
      (l[1] === 'test' ? '<button class="btn s" data-goto="kursTesti">Teste git' + ico('arr') + '</button>' : '') + '</div></div></div>';
  }

  V.course = function (k) {
    var p = pct(k), d = (S.prog[k.id] || []).length, mins = k.L.reduce(function (s, l) { return s + l[2]; }, 0);
    return '<section class="pb"><div class="wrap"><div>' + crumb([['Keşfet', 'kesfet'], ['Academy', 'academy'], [k.h]]) +
      '<div style="display:flex;gap:10px;align-items:center;margin-bottom:16px"><span class="lvl ' + k.lvl + '">' + k.lvl + '</span><span style="color:var(--lime);font-weight:600;font-size:14px">' + k.area + '</span></div>' +
      '<h1>' + k.h + '<span class="dot">.</span></h1><p class="d">' + k.d + '</p>' +
      '<div class="mt" style="font-size:14px;padding-top:16px"><span>' + ico('list') + k.L.length + ' ders</span><span>' + ico('clock') + mins + ' dk</span><span>' + ico('quiz') + k.Q.length + ' soruluk test</span></div>' +
      '<div style="max-width:460px;margin-top:20px"><div style="display:flex;justify-content:space-between;font-size:14px;color:var(--mut);margin-bottom:8px"><span id="cpText">' + d + ' / ' + k.L.length + ' ders tamamlandı</span><b style="color:var(--ink)" id="cpPct">%' + p + '</b></div><div class="bar" style="height:8px"><i id="cpBar" style="width:' + p + '%"></i></div></div>' +
      '<div class="cta" style="margin-top:22px"><button class="btn p" data-continue>' + (d ? (d === k.L.length ? 'Kursu tekrar gözden geçir' : 'Devam et') : 'Kursa başla') + ico('arr') + '</button></div></div>' +
      '<div class="frame"><img src="' + imgK(k) + '" alt="' + esc(k.h) + ' illüstrasyonu" width="640" height="400"></div></div></section>' +
      '<section class="sec"><div class="wrap two wide"><div>' + head('Dersler') +
      '<div class="lessons" id="lessons">' + k.L.map(function (l, i) { return lessonHTML(k, l, i); }).join('') + '</div></div>' +
      '<div class="sidebox"><div>' + head('Kurs testi', '', 'kursTesti') + '<div class="quiz" id="courseQuiz" data-q="kurs-' + k.id + '"></div></div>' +
      '<div class="box"><h3>' + ico('cap') + 'Diğer kurslar</h3><div class="stack">' + COURSES.filter(function (o) { return o.id !== k.id; }).slice(0, 4).map(function (o) {
        return '<a class="mini" href="#kurs-' + o.id + '"><img src="' + imgK(o) + '" alt="" loading="lazy"><div><b>' + o.h + '</b><span>' + o.lvl + ' · ' + o.L.length + ' ders</span></div></a>';
      }).join('') + '</div></div></div></div></section>';
  };

  V.article = function (a) {
    var c = cat(a.c), list = A.filter(function (x) { return x.c === a.c; }), i = list.indexOf(a);
    var prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
    var rel = list.filter(function (x) { return x !== a; }).slice(0, 3);
    var on = S.saved.indexOf(a.id) > -1;
    return '<article><div class="wrap" style="z-index:5"><header class="post-h">' + crumb([['Keşfet', 'kesfet'], [c.name, c.id], [a.t]]) +
      '<span class="ctag' + (c.red ? ' red' : '') + '">' + ico(c.ic) + cname(c) + ' · ' + a.k + '</span>' +
      '<h1>' + a.h + '</h1><p class="lead">' + a.s + '</p>' +
      '<div class="mt"><span>' + ico('clock') + a.m + ' dk okuma</span><span>' + ico('cal') + fdate(a.d) + '</span><span>' + ico('compass') + a.t + '</span></div>' +
      '<div class="acts"><button class="btn s' + (on ? ' on' : '') + '" data-save="' + a.id + '" aria-pressed="' + on + '">' + ico('mark') + '<span>' + (on ? 'Kaydedildi' : 'Kaydet') + '</span></button>' +
      '<button class="btn s" data-listpop="' + a.id + '" aria-expanded="false">' + ico('list') + 'Listeye ekle</button>' +
      '<button class="btn s" data-copy>' + ico('link') + 'Bağlantıyı kopyala</button>' +
      '<div class="listpop" id="listpop"></div></div></header></div>' +
      '<div class="wrap"><figure class="post-im" style="margin-inline:auto"><img src="' + imgA(a) + '" alt="' + esc(a.h) + ' illüstrasyonu" width="1100" height="471"></figure></div>' +
      '<div class="wrap"><div class="post-b"><p>' + a.b[0] + '</p><h2>' + a.b[1][0] + '</h2><p>' + a.b[1][1] + '</p><h2>' + a.b[2][0] + '</h2><p>' + a.b[2][1] + '</p>' +
      '<p class="samp">Bu yazı VYCTORY’nin örnek içeriğidir. Genel bilgilendirme amaçlıdır; elektrik ve sağlık gibi konularda uygulama öncesinde yetkili bir uzmana danışın.</p></div>' +
      '<nav class="pn" aria-label="Diğer yazılar"><a href="#y-' + prev.id + '"><small>' + ico('left') + 'Önceki</small><b>' + prev.h + '</b></a><a class="nx" href="#y-' + next.id + '"><small>Sonraki' + ico('arr') + '</small><b>' + next.h + '</b></a></nav></div></article>' +
      '<section class="sec"><div class="wrap">' + head('İlgili içerikler', '<a class="more" href="#' + c.id + '">' + cname(c) + ' alanına git' + ico('arr') + '</a>') +
      '<div class="grid">' + rel.map(function (x) { return artCard(x); }).join('') + '</div></div></section>';
  };

  V.me = function () {
    var nm = S.profile.name || 'Kâşif';
    return '<section class="pb"><div class="wrap one"><div>' + crumb([['Keşfet', 'kesfet'], ['Kişisel Alan']]) +
      '<h1>Selam, <span id="hiName">' + esc(nm) + '</span><span class="dot">.</span></h1><p class="d">Kaydettiğin içerikler, okuma listelerin, ders ilerlemen ve notların burada.</p>' +
      '<div class="warn" role="note">' + ico('info') + '<div><b>Bu gerçek bir üyelik sistemi değildir.</b> Giriş, şifre veya sunucu yoktur. Buradaki bilgiler yalnızca bu tarayıcıda, bu cihazda saklanır; başka cihazlarda görünmez ve tarayıcı verileri silinirse kaybolur. Lütfen kişisel veya gizli bilgi yazmayın.</div></div></div></div></section>' +
      '<section class="sec"><div class="wrap me"><div class="col">' +
      '<div class="box pf"><div class="bigav" id="avBig">' + esc(nm.charAt(0).toLocaleUpperCase('tr')) + '</div><div class="nm" id="pfName">' + esc(nm) + '</div><div class="rk">VYCTORY Kâşifi</div>' +
      '<div class="stats" id="stats"></div><label for="nm">Görünen adın</label><input class="f" id="nm" value="' + esc(S.profile.name) + '" placeholder="Adını yaz" maxlength="30" autocomplete="nickname"></div>' +
      '<div class="box"><h3>' + ico('cap') + 'Academy ilerlemem</h3><div class="stack" id="progList"></div></div>' +
      '<div class="box"><h3>' + ico('trash') + 'Verilerim</h3><p style="color:var(--mut);font-size:14px;margin:0 0 12px">Bu cihazdaki tüm VYCTORY verilerini (kayıtlar, listeler, ilerleme, notlar) silebilirsin.</p><button class="btn s danger" data-reset>Bu cihazdaki verileri sil</button><div id="resetBox"></div></div>' +
      '</div><div class="col">' +
      '<div class="box"><h3>' + ico('heart') + 'İlgi alanların</h3><div class="chips">' + CATS.map(function (c) { var on = S.profile.ints.indexOf(c.id) > -1; return '<button class="chip' + (on ? ' on' : '') + '" data-int="' + c.id + '" aria-pressed="' + on + '">' + ico(c.ic) + cname(c) + '</button>'; }).join('') + '</div><div id="sugg"></div></div>' +
      '<div class="box"><h3>' + ico('mark') + 'Kaydettiklerim<small id="savedCount"></small></h3><div class="stack" id="savedList"></div></div>' +
      '<div class="box"><h3>' + ico('list') + 'Okuma listelerim</h3><div id="lists"></div><div class="inrow"><input class="f" id="newList" placeholder="Yeni liste adı (ör. Hafta sonu)" maxlength="40"><button class="btn s" data-newlist="newList">' + ico('plus') + 'Oluştur</button></div></div>' +
      '<div class="box"><h3>' + ico('hist') + 'Son ziyaret edilenler<small><button class="btn s" style="min-height:36px;padding:0 12px" data-clear-recent>Temizle</button></small></h3><div class="stack" id="recentList"></div></div>' +
      '<div class="box"><h3>' + ico('note') + 'Notlarım</h3><textarea class="f" id="notes2" placeholder="Bugün neyi merak ettin? Fikirlerini, okuma planını ya da proje notlarını buraya yaz.">' + esc(S.profile.notes) + '</textarea><div class="ok" id="okNote"></div></div>' +
      '</div></div></section>';
  };

  function renderMe() {
    if (!$('#stats')) return;
    var T = totals();
    $('#stats').innerHTML = '<div><b>' + S.saved.length + '</b><span>Kayıtlı</span></div><div><b>' + S.lists.length + '</b><span>Liste</span></div><div><b>' + T.done + '</b><span>Ders</span></div>';
    $('#savedCount').textContent = S.saved.length ? S.saved.length + ' içerik' : '';
    var rmB = function (id, attr) { return '<button class="ib rm" ' + attr + '="' + id + '" aria-label="Kaldır">' + ico('x') + '</button>'; };
    $('#savedList').innerHTML = S.saved.length ? S.saved.map(function (id) { return miniA(art(id), rmB(id, 'data-save')); }).join('')
      : '<p class="empty" style="padding:0">Henüz bir şey kaydetmedin. İçerik kartlarındaki ' + ico('mark', 'i" style="width:15px;height:15px;vertical-align:-2px') + ' simgesine dokunarak buraya ekleyebilirsin. <a href="#kesfet" style="color:var(--lime)">Keşfetmeye başla</a></p>';
    $('#recentList').innerHTML = S.recent.length ? S.recent.slice(0, 6).map(function (id) { return miniA(art(id)); }).join('') : '<p class="empty" style="padding:0">Okuduğun içerikler burada görünecek.</p>';
    $('#lists').innerHTML = S.lists.length ? S.lists.map(function (l) {
      return '<div class="list"><div class="lh2"><b>' + esc(l.name) + '</b><span>' + l.items.length + ' içerik</span><button class="ib danger" data-dellist="' + l.id + '" aria-label="' + esc(l.name) + ' listesini sil">' + ico('trash') + '</button></div>' +
        '<div class="items">' + (l.items.length ? l.items.filter(art).map(function (id) { return miniA(art(id), '<button class="ib rm" data-rmlist="' + l.id + '|' + id + '" aria-label="Listeden çıkar">' + ico('x') + '</button>'); }).join('') : '<p class="empty" style="padding:6px">Boş liste. Bir içeriğin sayfasındaki “Listeye ekle” butonunu kullan.</p>') + '</div></div>';
    }).join('') : '<p class="empty" style="padding:0 0 6px">Henüz listen yok.</p>';
    $('#progList').innerHTML = COURSES.map(function (k) { var p = pct(k); return '<a href="#kurs-' + k.id + '" style="display:grid;gap:6px;padding:6px 0"><span style="display:flex;justify-content:space-between;font-size:14px"><b style="font-weight:600">' + k.h + '</b><span style="color:var(--mut)">%' + p + '</span></span><span class="bar"><i style="width:' + p + '%"></i></span></a>'; }).join('');
    var pick = A.filter(function (a) { return S.profile.ints.indexOf(a.c) > -1 && S.saved.indexOf(a.id) < 0; }).slice(0, 4);
    $('#sugg').innerHTML = pick.length ? '<h4 style="margin:22px 0 12px;font-size:16px">Sana önerilenler</h4><div class="stack">' + pick.map(function (a) { return miniA(a); }).join('') + '</div>'
      : '<p style="color:var(--mut);font-size:14px;margin:14px 0 0">' + (S.profile.ints.length ? 'Seçtiğin alanlardaki tüm içerikleri kaydetmişsin. Harika!' : 'İlgi alanı seçtiğinde sana uygun içerikleri burada önereceğiz.') + '</p>';
  }

  /* ---------- Test bileşeni ---------- */
  function mountQuiz(el, qs, key, onFinish) {
    var i = 0, score = 0, ans = -1, L = 'ABCD';
    function draw() {
      if (i >= qs.length) {
        var best = Math.max(S.quiz[key] || 0, score); S.quiz[key] = best; save('quiz');
        el.innerHTML = '<div class="score"><b>' + score + ' / ' + qs.length + '</b><p>' + (score === qs.length ? 'Kusursuz! Tüm soruları doğru bildin.' : score >= qs.length / 2 ? 'Güzel iş! Biraz tekrar ile tam puan senin.' : 'Her deneme bir adım. Dersleri tekrar edip yeniden dene.') + '<br>En iyi sonucun: ' + best + ' / ' + qs.length + '</p><button class="btn p" data-qr>Tekrar dene</button></div>';
        if (onFinish) onFinish(score);
        return;
      }
      var q = qs[i];
      el.innerHTML = '<div class="qh"><span>Soru ' + (i + 1) + ' / ' + qs.length + '</span><div class="bar"><i style="width:' + (i / qs.length * 100) + '%"></i></div></div><h3>' + q[0] + '</h3>' +
        '<div class="opts">' + q[1].map(function (o, j) { return '<button class="opt" data-o="' + j + '"><i>' + L[j] + '</i>' + o + '</button>'; }).join('') + '</div>' +
        '<div class="qf"><span class="msg" aria-live="polite"></span><button class="btn p" data-qn disabled style="opacity:.4">' + (i === qs.length - 1 ? 'Sonucu gör' : 'Sonraki') + ico('arr') + '</button></div>';
    }
    el.onclick = function (e) {
      var o = e.target.closest('[data-o]');
      if (o && ans < 0) {
        ans = +o.dataset.o; var ok = ans === qs[i][2]; if (ok) score++;
        $$('.opt', el).forEach(function (b, j) { b.disabled = true; if (j === qs[i][2]) b.classList.add('ok'); else if (j === ans) b.classList.add('no'); });
        var m = $('.msg', el); m.textContent = ok ? 'Doğru!' : 'Doğru cevap: ' + qs[i][1][qs[i][2]]; m.className = 'msg ' + (ok ? 'ok' : 'no');
        var n = $('[data-qn]', el); n.disabled = false; n.style.opacity = 1; n.focus();
      }
      if (e.target.closest('[data-qn]') && ans > -1) { i++; ans = -1; draw(); }
      if (e.target.closest('[data-qr]')) { i = 0; score = 0; ans = -1; draw(); }
    };
    draw();
  }

  /* ---------- Çocuk oyunları ---------- */
  function playGame(kind) {
    var rounds = kind === 'math' ? 10 : 8, i = 0, score = 0, cur, locked = false, words = shuffle(VY.WORDS);
    function gen() {
      if (kind === 'math') {
        var plus = Math.random() < .55, a = 1 + Math.floor(Math.random() * 12), b = 1 + Math.floor(Math.random() * (plus ? 8 : a));
        var r = plus ? a + b : a - b, set = [r];
        while (set.length < 4) { var x = Math.max(0, r + Math.floor(Math.random() * 9) - 4); if (set.indexOf(x) < 0) set.push(x); }
        return { q: a + (plus ? ' + ' : ' − ') + b + ' = ?', o: shuffle(set).map(String), a: String(r) };
      }
      var w = words[i % words.length], others = shuffle(VY.WORDS.filter(function (p) { return p !== w; })).slice(0, 3).map(function (p) { return p[1]; });
      return { q: w[0], o: shuffle(others.concat(w[1])), a: w[1] };
    }
    function draw() {
      var box = $('#gameBox');
      if (i >= rounds) {
        var st = score >= rounds - 1 ? 3 : score >= rounds * .6 ? 2 : 1;
        box.innerHTML = '<div class="score"><div class="stars">' + '★★★'.slice(0, st) + '<span style="color:#444">' + '★★★'.slice(st) + '</span></div><b>' + score + ' / ' + rounds + '</b><p>' + (st === 3 ? 'Süpersin, bir bilim kâşifisin!' : st === 2 ? 'Çok iyi! Bir tur daha?' : 'Güzel başlangıç! Tekrar deneyelim mi?') + '</p><button class="btn p" data-again>Tekrar oyna</button></div>';
        return;
      }
      cur = gen(); locked = false;
      box.innerHTML = '<div class="qh"><span>' + (i + 1) + ' / ' + rounds + '</span><span>Puan: <b style="color:var(--lime)">' + score + '</b></span></div>' +
        (kind === 'word' ? '<p style="text-align:center;color:var(--mut);margin:0">Bu kelimenin Türkçesi ne?</p>' : '') + '<div class="gq">' + cur.q + '</div>' +
        '<div class="opts big-opts">' + cur.o.map(function (o) { return '<button class="opt" data-g="' + esc(o) + '">' + o + '</button>'; }).join('') + '</div>';
    }
    openModal('<div class="bd"><h2>' + (kind === 'math' ? 'Matematik Yarışı' : 'Kelime Avcısı') + '<span class="dot">.</span></h2><div id="gameBox" class="quiz" style="border:0;padding:0;background:none"></div></div>');
    $('#gameBox').onclick = function (e) {
      var b = e.target.closest('[data-g]');
      if (b && !locked) {
        locked = true; var ok = b.dataset.g === cur.a; if (ok) score++;
        $$('[data-g]', this).forEach(function (x) { x.disabled = true; if (x.dataset.g === cur.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
        setTimeout(function () { i++; draw(); }, ok ? 650 : 1200);
      }
      if (e.target.closest('[data-again]')) { i = 0; score = 0; words = shuffle(VY.WORDS); draw(); }
    };
    draw();
  }

  /* ---------- Materyal önizleme ---------- */
  function openMat(id) {
    var m = VY.MATERIALS.find(function (x) { return x.id === id; }), k = course(m.course);
    if (m.type === 'pdf') {
      openModal('<div class="bd"><span class="ctag">' + ico('doc') + 'PDF önizleme</span><h2>' + m.h + '</h2><div class="paper"><h3>' + m.h + '</h3><small>VYCTORY Academy · ' + k.h + '</small>' +
        '<table><thead><tr>' + m.rows[0].map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + m.rows.slice(1).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table><small>' + m.note + '</small></div>' +
        '<p style="font-size:13px;color:var(--dim);margin-top:14px">Örnek önizleme: indirilebilir PDF dosyası henüz eklenmedi.</p><div class="cta"><a class="btn p" href="#kurs-' + k.id + '" data-close>Kursa git' + ico('arr') + '</a></div></div>');
    } else {
      openModal('<div class="bd"><span class="ctag">' + ico('video') + 'Video · ' + m.m + ' dk</span><h2>' + m.h + '</h2><div class="player" style="max-width:none"><img src="' + imgK(k) + '" alt=""><div class="pc"><i>' + ico('play') + '</i><span>Örnek video alanı<br>Gerçek video eklendiğinde burada oynatılacak.</span></div><div class="pbar"></div></div>' +
        '<div class="cta"><a class="btn p" href="#kurs-' + k.id + '" data-close>' + k.h + ' kursuna git' + ico('arr') + '</a></div></div>');
    }
  }

  /* ---------- Yönlendirme (router) ---------- */
  var pendingScroll = null, curMod = null;
  function setMeta(title, desc) {
    document.title = title;
    var m = $('meta[name=description]'); if (m) m.setAttribute('content', desc);
    var o = $('meta[property="og:title"]'); if (o) o.setAttribute('content', title);
  }
  function route() {
    var r = location.hash.slice(1), html, act = r, c, a, k, mod = null;
    closeAll();
    if (curMod && curMod.unmount) { try { curMod.unmount(); } catch (x) { console.error(x); } }
    curMod = null;
    for (var mi = 0; mi < VY.MODULES.length; mi++) if (VY.MODULES[mi].match(r)) { mod = VY.MODULES[mi]; break; }
    if (mod) {
      var o = mod.render(r); html = o.html; act = mod.nav; setMeta(o.title, o.desc); curMod = mod;
    } else if ((a = r.indexOf('y-') === 0 && art(r.slice(2)))) {
      html = V.article(a); act = a.c; setMeta(a.h + ' · VYCTORY', a.s);
      S.recent = [a.id].concat(S.recent.filter(function (x) { return x !== a.id; })).slice(0, 10); save('recent');
    } else if ((k = r.indexOf('kurs-') === 0 && course(r.slice(5)))) {
      html = V.course(k); act = 'academy'; setMeta(k.h + ' · VYCTORY Academy', k.d);
    } else if (r === 'academy') {
      html = V.academy(); setMeta('Eğitim – Academy · VYCTORY', cat('academy').l);
    } else if ((c = cat(r))) {
      html = V.cat(c); setMeta(c.name + ' · VYCTORY', c.l);
    } else if (r === 'kisisel') {
      html = V.me(); setMeta('Kişisel Alan · VYCTORY', 'Kaydettiğin içerikler, okuma listelerin, ders ilerlemen ve notların.');
    } else {
      act = 'kesfet'; html = V.home(); setMeta('VYCTORY — Merakın sınır tanımaz.', 'VYCTORY: mühendislik, eğitim, teknoloji, hobiler, müzik, sinema, bilim ve yaşam üzerine Türkçe keşif platformu. No rules. Just curiosity.');
    }
    $('#app').innerHTML = '<div class="view">' + html + '</div>';
    $$('[data-r]').forEach(function (el) { var on = el.dataset.r === act; el.classList.toggle('on', on); if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); });
    document.body.dataset.view = r.indexOf('y-') === 0 ? 'article' : act;
    var mb = $('#moreBtn'); if (mb) mb.classList.toggle('on', MOREIDS.indexOf(act) > -1);
    if (mod && mod.mount) { try { mod.mount(r, $('#app .view')); } catch (x) { console.error(x); } }
    /* yazı sayfalarına eklenen etkileşimli bölümler (ör. js/chess.js: satranç oyunu) */
    if (!mod && r.indexOf('y-') === 0) (VY.ARTICLE_HOOKS || []).forEach(function (f) { try { f(r.slice(2), $('#app .view')); } catch (x) { console.error(x); } });
    if ($('#dailyQuiz')) mountQuiz($('#dailyQuiz'), COURSES.slice(0, 5).map(function (x) { return x.Q[0]; }), 'gunun-testi');
    if ($('#courseQuiz')) mountQuiz($('#courseQuiz'), k.Q, 'kurs-' + k.id, function (sc) { if (sc >= 2) markDone(k, k.L.length - 1, true); });
    if (r === 'kisisel') renderMe();
    if (pendingScroll) { var id = pendingScroll; pendingScroll = null; setTimeout(function () { var t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth' }); }, 60); }
    else window.scrollTo(0, 0);
    onScroll();
  }
  window.addEventListener('hashchange', route);

  /* ---------- Paneller ---------- */
  function closeAll() { closeDrawer(); closeSearch(); closeModal(); $('#notes').classList.remove('on'); var mm = $('#moreMenu'); if (mm) mm.classList.remove('on'); }
  function openDrawer() { $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); setTimeout(function () { $('#closeDrawer').focus(); }, 50); }
  function closeDrawer() { $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); }
  $('#burger').onclick = openDrawer; $('#tabCats').onclick = openDrawer;
  $('#closeDrawer').onclick = closeDrawer; $('#scrim').onclick = closeDrawer;

  var lastFocus = null;
  function openModal(html) { lastFocus = document.activeElement; $('#mbox').innerHTML = '<button class="ib x" data-close aria-label="Kapat">' + ico('x') + '</button>' + html; $('#modal').classList.add('on'); $('#mbox .x').focus(); }
  function closeModal() { if (!$('#modal').classList.contains('on')) return; $('#modal').classList.remove('on'); $('#mbox').innerHTML = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  var tt;
  function toast(msg) { var t = $('#toast'); t.innerHTML = ico('check') + esc(msg); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2200); }

  /* Yeni bölümler (English Game, Inventions, Archive, Free World) bu yardımcıları kullanır */
  VY.h = { esc: esc, ico: ico, head: head, crumb: crumb, toast: toast, openModal: openModal, closeModal: closeModal, store: store, shuffle: shuffle, fdate: fdate, LIME: LIME, RED: RED };
  $('#moreBtn').onclick = function (e) { e.stopPropagation(); var m = $('#moreMenu'); m.classList.toggle('on'); this.setAttribute('aria-expanded', m.classList.contains('on')); };

  /* bildirimler */
  function drawNotes() {
    $('#noteList').innerHTML = VY.NOTES.map(function (n) { return '<a class="note' + (S.read ? ' read' : '') + '" href="#' + n[1] + '"><i></i><div>' + n[0] + '<small>' + n[2] + '</small></div></a>'; }).join('');
    $('#badge').style.display = S.read ? 'none' : '';
  }
  drawNotes();
  $('#bell').onclick = function (e) { e.stopPropagation(); var p = $('#notes'); p.classList.toggle('on'); this.setAttribute('aria-expanded', p.classList.contains('on')); };
  $('#readAll').onclick = function (e) { e.stopPropagation(); S.read = true; save('read'); drawNotes(); };

  /* arama */
  var norm = function (s) { return s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i'); };
  var INDEX = A.map(function (a) { return { href: '#y-' + a.id, img: imgA(a), h: a.h, sub: cat(a.c).name + ' · ' + a.t + ' · ' + a.m + ' dk', txt: norm(a.h + ' ' + a.s + ' ' + a.t + ' ' + cat(a.c).name + ' ' + a.b[0]) }; })
    .concat(COURSES.map(function (k) { return { href: '#kurs-' + k.id, img: imgK(k), h: k.h, sub: 'Academy kursu · ' + k.lvl + ' · ' + k.L.length + ' ders', txt: norm(k.h + ' ' + k.d + ' ' + k.area + ' kurs ders ' + k.L.map(function (l) { return l[0]; }).join(' ')) }; }));
  /* VY.SEARCH sonradan da büyüyebilir (yönetim panelinden gelen içerikler): her aramada yeni kayıtları dizine ekle */
  var srcN = 0;
  function syncIndex() { for (; srcN < VY.SEARCH.length; srcN++) { var x = VY.SEARCH[srcN]; INDEX.push({ href: x.href, img: x.img, h: x.h, sub: x.sub, txt: norm(x.txt) }); } }
  syncIndex();
  $('#shint').innerHTML = ['Trafo', 'Python', 'Faraday', 'Last Signal', 'Rosetta', 'Uzay', 'Koruma'].map(function (t) { return '<button class="chip" data-hint="' + t + '">' + t + '</button>'; }).join('');
  function openSearch() { closeDrawer(); $('#search').classList.add('on'); $('#q').value = ''; doSearch(); setTimeout(function () { $('#q').focus(); }, 30); }
  function closeSearch() { $('#search').classList.remove('on'); }
  function doSearch() {
    syncIndex();
    var raw = $('#q').value.trim(), q = norm(raw);
    var res = INDEX.filter(function (x) { return !q || q.split(/\s+/).every(function (w) { return x.txt.indexOf(w) > -1; }); });
    $('#sres').innerHTML = res.length ? (raw ? '<p style="color:var(--mut);font-size:14px;margin:0 0 6px">' + res.length + ' sonuç</p>' : '') + res.map(function (x) { return '<a href="' + x.href + '"><img src="' + x.img + '" alt="" loading="lazy"><div><b>' + x.h + '</b><span>' + x.sub + '</span></div></a>'; }).join('')
      : '<div class="empty">“' + esc(raw) + '” için sonuç bulunamadı. Başka bir kelime dene.</div>';
  }
  $('#q').oninput = doSearch;
  $('#closeSearch').onclick = closeSearch;
  $('#openSearch').onclick = openSearch;
  $('#sres').onclick = function (e) { if (e.target.closest('a')) closeSearch(); };

  /* ---------- Kaydetme, listeler, ilerleme ---------- */
  function toggleSave(id) {
    var on = S.saved.indexOf(id) < 0;
    S.saved = on ? [id].concat(S.saved) : S.saved.filter(function (x) { return x !== id; }); save('saved');
    $$('[data-save="' + id + '"]').forEach(function (b) {
      if (b.classList.contains('rm')) return;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      var sp = $('span', b); if (sp) sp.textContent = on ? 'Kaydedildi' : 'Kaydet';
    });
    toast(on ? 'Kaydedildi · Kişisel Alan’da görebilirsin' : 'Kayıtlardan çıkarıldı');
    renderMe();
  }
  function renderListPop(aid) {
    var p = $('#listpop'); if (!p) return;
    p.innerHTML = '<h4>Okuma listesine ekle</h4>' + (S.lists.length ? S.lists.map(function (l) {
      return '<label class="chk"><input type="checkbox" data-lt="' + l.id + '" data-a="' + aid + '"' + (l.items.indexOf(aid) > -1 ? ' checked' : '') + '>' + esc(l.name) + '</label>';
    }).join('') : '<p style="color:var(--mut);font-size:14px;margin:0">Henüz listen yok, hemen oluştur.</p>') +
      '<div class="inrow"><input class="f" id="popNew" placeholder="Yeni liste adı" maxlength="40"><button class="btn s" data-newlist="popNew" data-a="' + aid + '" aria-label="Liste oluştur">' + ico('plus') + '</button></div>';
  }
  function createList(inputId, aid) {
    var inp = $('#' + inputId), name = inp.value.trim();
    if (!name) { inp.focus(); return; }
    var l = { id: 'l' + Date.now(), name: name, items: aid ? [aid] : [] };
    S.lists.push(l); save('lists'); inp.value = '';
    toast(aid ? '“' + name + '” listesi oluşturuldu ve içerik eklendi' : '“' + name + '” listesi oluşturuldu');
    if (aid) renderListPop(aid); renderMe();
  }
  function markDone(k, i, force) {
    var d = S.prog[k.id] || [], has = d.indexOf(i) > -1;
    if (has && force) return;
    S.prog[k.id] = has ? d.filter(function (x) { return x !== i; }) : d.concat(i); save('prog');
    var el = $('.les[data-les="' + i + '"]');
    if (el) { var tmp = document.createElement('div'); tmp.innerHTML = lessonHTML(k, k.L[i], i); var nw = tmp.firstChild; if (el.classList.contains('open')) { nw.classList.add('open'); $('.lh', nw).setAttribute('aria-expanded', 'true'); } el.replaceWith(nw); }
    var p = pct(k), n = (S.prog[k.id] || []).length;
    if ($('#cpBar')) { $('#cpBar').style.width = p + '%'; $('#cpPct').textContent = '%' + p; $('#cpText').textContent = n + ' / ' + k.L.length + ' ders tamamlandı'; }
    if (!has) toast(n === k.L.length ? 'Tebrikler! Kursu tamamladın.' : 'Ders tamamlandı');
  }
  function openLesson(i) {
    var el = $('.les[data-les="' + i + '"]'); if (!el) return;
    var open = !el.classList.contains('open');
    el.classList.toggle('open', open); $('.lh', el).setAttribute('aria-expanded', open);
    return el;
  }

  /* ---------- Tıklamalar (tek merkezden) ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target, el, r = location.hash.slice(1);
    if (!t.closest('#notes') && !t.closest('#bell')) $('#notes').classList.remove('on');
    if (!t.closest('.more-w')) $('#moreMenu').classList.remove('on');
    if (!t.closest('.acts') && $('#listpop')) $('#listpop').classList.remove('on');
    if ((el = t.closest('[data-save]'))) { e.preventDefault(); e.stopPropagation(); toggleSave(el.dataset.save); return; }
    if ((el = t.closest('[data-close]'))) { closeModal(); if (el.tagName !== 'A') return; }
    if (t.closest('[data-search]')) { e.preventDefault(); openSearch(); return; }
    if ((el = t.closest('[data-hint]'))) { $('#q').value = el.dataset.hint; doSearch(); $('#q').focus(); return; }
    if ((el = t.closest('[data-scroll]'))) {
      e.preventDefault(); closeDrawer();
      var id = el.dataset.scroll, onHome = !r || r === 'kesfet';
      if (onHome && document.getElementById(id)) document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
      else { pendingScroll = id; if (r === 'kesfet') route(); else location.hash = 'kesfet'; }
      return;
    }
    if ((el = t.closest('[data-goto]'))) { var g = document.getElementById(el.dataset.goto); if (g) g.scrollIntoView({ behavior: 'smooth' }); return; }
    if ((el = t.closest('[data-row]'))) { var row = $('#featRow'); row.scrollBy({ left: +el.dataset.row * row.clientWidth * .8, behavior: 'smooth' }); return; }
    if (t.id === 'moreNew') { $('#newGrid').insertAdjacentHTML('beforeend', byDate.slice(8).map(function (a) { return artCard(a); }).join('')); t.remove(); return; }
    if ((el = t.closest('[data-chip]'))) {
      var v = el.dataset.chip;
      $$('[data-chip]').forEach(function (b) { b.classList.toggle('on', b === el); });
      $('#catGrid').innerHTML = A.filter(function (a) { return a.c === r && (!v || a.t === v); }).map(function (a) { return artCard(a); }).join('');
      $('#tumu').scrollIntoView({ behavior: 'smooth' }); return;
    }
    if ((el = t.closest('[data-lvl]'))) {
      var lv = el.dataset.lvl;
      $$('[data-lvl]').forEach(function (b) { b.classList.toggle('on', b === el); });
      var cs = COURSES.filter(function (k) { return !lv || k.lvl === lv; });
      $('#courseGrid').innerHTML = cs.length ? cs.map(courseCard).join('') : '<p class="empty">Bu seviyede kurs yakında.</p>'; return;
    }
    if ((el = t.closest('[data-mat]'))) { openMat(el.dataset.mat); return; }
    if ((el = t.closest('[data-game]'))) { playGame(el.dataset.game); return; }
    if ((el = t.closest('[data-toggle]'))) { openLesson(+el.dataset.toggle); return; }
    if ((el = t.closest('[data-done]'))) { markDone(course(r.slice(5)), +el.dataset.done); return; }
    if (t.closest('[data-continue]')) {
      var k = course(r.slice(5)), d = S.prog[k.id] || [], n = 0;
      while (d.indexOf(n) > -1 && n < k.L.length - 1) n++;
      if (d.length === k.L.length) n = 0;
      var les = $('.les[data-les="' + n + '"]'); if (!les.classList.contains('open')) openLesson(n);
      les.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
    }
    if ((el = t.closest('[data-int]'))) {
      var ci = el.dataset.int, has = S.profile.ints.indexOf(ci) > -1;
      S.profile.ints = has ? S.profile.ints.filter(function (x) { return x !== ci; }) : S.profile.ints.concat(ci); save('profile');
      el.classList.toggle('on', !has); el.setAttribute('aria-pressed', !has); renderMe(); return;
    }
    if ((el = t.closest('[data-listpop]'))) { var p = $('#listpop'); renderListPop(el.dataset.listpop); p.classList.toggle('on'); el.setAttribute('aria-expanded', p.classList.contains('on')); return; }
    if ((el = t.closest('[data-newlist]'))) { createList(el.dataset.newlist, el.dataset.a); return; }
    if ((el = t.closest('[data-dellist]'))) { var dl = S.lists.find(function (l) { return l.id === el.dataset.dellist; }); S.lists = S.lists.filter(function (l) { return l !== dl; }); save('lists'); renderMe(); toast('“' + dl.name + '” listesi silindi'); return; }
    if ((el = t.closest('[data-rmlist]'))) { e.preventDefault(); var pr = el.dataset.rmlist.split('|'), ll = S.lists.find(function (l) { return l.id === pr[0]; }); ll.items = ll.items.filter(function (x) { return x !== pr[1]; }); save('lists'); renderMe(); return; }
    if (t.closest('[data-clear-recent]')) { S.recent = []; save('recent'); renderMe(); return; }
    if (t.closest('[data-reset]')) { $('#resetBox').innerHTML = '<div class="confirm">Emin misin? Bu işlem geri alınamaz. <button class="btn s danger" data-reset-yes>Evet, sil</button><button class="btn s" data-reset-no>Vazgeç</button></div>'; return; }
    if (t.closest('[data-reset-no]')) { $('#resetBox').innerHTML = ''; return; }
    if (t.closest('[data-reset-yes]')) {
      ['saved', 'lists', 'recent', 'prog', 'quiz', 'read', 'profile'].forEach(function (k2) { try { localStorage.removeItem('vy2-' + k2); localStorage.removeItem('vy-profile'); localStorage.removeItem('vy-saved'); } catch (x) { } });
      load(); S.lists = []; save('lists'); drawNotes(); $('#avSmall').textContent = 'K'; route(); toast('Bu cihazdaki veriler silindi'); return;
    }
    if (t.closest('[data-copy]')) {
      var url = location.href;
      try { navigator.clipboard.writeText(url).then(function () { toast('Bağlantı kopyalandı'); }, function () { toast('Kopyalanamadı; adres çubuğundaki bağlantıyı kullanın'); }); } catch (x) { toast('Kopyalanamadı; adres çubuğundaki bağlantıyı kullanın'); }
      return;
    }
    if (t.closest('#toTop')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if ((el = t.closest('a[href^="#"]')) && el.getAttribute('href') === location.hash && el.getAttribute('href') !== '#') { closeAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  document.addEventListener('change', function (e) {
    var c = e.target.closest('[data-lt]'); if (!c) return;
    var l = S.lists.find(function (x) { return x.id === c.dataset.lt; }), id = c.dataset.a;
    l.items = c.checked ? [id].concat(l.items.filter(function (x) { return x !== id; })) : l.items.filter(function (x) { return x !== id; });
    save('lists'); toast(c.checked ? '“' + l.name + '” listesine eklendi' : '“' + l.name + '” listesinden çıkarıldı');
  });
  var noteT;
  document.addEventListener('input', function (e) {
    if (e.target.id === 'nm') {
      S.profile.name = e.target.value.trim(); save('profile');
      var n = S.profile.name || 'Kâşif', ch = n.charAt(0).toLocaleUpperCase('tr');
      $('#hiName').textContent = n; $('#pfName').textContent = n; $('#avBig').textContent = ch; $('#avSmall').textContent = ch;
    }
    if (e.target.id === 'notes2') { S.profile.notes = e.target.value; save('profile'); $('#okNote').textContent = 'Yazılıyor…'; clearTimeout(noteT); noteT = setTimeout(function () { var o = $('#okNote'); if (o) o.textContent = 'Kaydedildi (bu cihazda)'; }, 600); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAll();
    if (e.key === 'Enter' && (e.target.id === 'newList' || e.target.id === 'popNew')) { e.preventDefault(); var b = e.target.parentNode.querySelector('[data-newlist]'); createList(b.dataset.newlist, b.dataset.a); }
    if (e.key === '/' && !e.target.matches('input,textarea')) { e.preventDefault(); openSearch(); }
    var row = $('#featRow');
    if (row && row.contains(document.activeElement) && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) row.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 300, behavior: 'smooth' });
  });

  /* ---------- Kaydırma: menü gölgesi ve okuma çubuğu ---------- */
  var ticking = false;
  function onScroll() {
    $('header').classList.toggle('sc', window.scrollY > 10);
    var pg = $('#prog');
    if (document.body.dataset.view === 'article') { var h = document.documentElement.scrollHeight - innerHeight; pg.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%'; }
    else pg.style.width = 0;
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  $('#avSmall').textContent = (S.profile.name || 'K').charAt(0).toLocaleUpperCase('tr');
  route();
})();
