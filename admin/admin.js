/* VYCTORY Yönetim Paneli (GitHub sürümü)
   - İçerikler depodaki data/cms.json dosyasında, yüklenen dosyalar uploads/ klasöründe durur.
   - Giriş: GitHub erişim anahtarı (fine-grained token). Anahtar yalnızca bu tarayıcıda saklanır:
     "Bu cihazda hatırla" seçili değilse sekme kapanınca ya da 30 dk işlem yapılmazsa silinir.
   - Her kayıt tek bir GitHub commit'idir: yeni dosyalar, güncel içerik listesi ve silinen dosyalar
     aynı anda yazılır. Bir adım başarısız olursa hiçbir şey değişmez. */
(function () {
  'use strict';
  var CFG = Object.assign({}, window.VY_CMS || {});
  /* github.io adresinden açıldıysa kullanıcı/depo adresten alınır */
  (function () {
    var m = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname), seg = location.pathname.split('/').filter(Boolean)[0];
    if (m && !CFG.owner) CFG.owner = m[1];
    if (m && !CFG.repo && seg && seg !== 'admin') CFG.repo = seg;
  })();
  var UP = (CFG.uploads || 'uploads').replace(/\/+$/, ''), TOKEN_KEY = 'vy-admin-gh-token';
  var MB = 1048576, MAX_FILE = 50 * MB, IDLE_MS = 30 * 60 * 1000;
  var EXT = {
    jpg: ['image/jpeg', 'image'], jpeg: ['image/jpeg', 'image'], png: ['image/png', 'image'], webp: ['image/webp', 'image'],
    pdf: ['application/pdf', 'pdf'], mp4: ['video/mp4', 'video'], webm: ['video/webm', 'video'],
    glb: ['model/gltf-binary', 'model'], gltf: ['model/gltf+json', 'model'], stl: ['model/stl', 'model'], obj: ['model/obj', 'model']
  };
  var KIND_LIMIT = { image: 20 * MB, pdf: 50 * MB, video: 50 * MB, model: 50 * MB };
  var KIND_LABEL = { image: 'GÖRSEL', pdf: 'PDF', video: 'VİDEO', model: '3D' };
  var TYPES = ['Fotoğraf', 'Orijinal belge', 'Çizim', 'Makale', 'Kitap / PDF', 'Video/animasyon', '3D model', 'Biyografi', 'Patent', 'Deney', 'Eser özeti'];
  var ARTS = [['column', 'Sütun (tarih)'], ['bulb', 'Ampul (icat)'], ['blueprint', 'Teknik çizim'], ['telescope', 'Teleskop (bilim)'], ['screen', 'Ekran (sanat)'], ['book', 'Kitap'], ['printer', '3D yazıcı'], ['reel', 'Film makarası'], ['atom', 'Atom'], ['wrench', 'İngiliz anahtarı'], ['mountain', 'Dağ (coğrafya)'], ['chart', 'Grafik'], ['signal', 'Sinyal'], ['compass', 'Pusula'], ['chip', 'Çip'], ['saturn', 'Satürn'], ['coil', 'Bobin'], ['pylon', 'Enerji direği']];
  var COLS = [['', 'Ayrı koleksiyon olarak göster'], ['tarih', 'Tarih ve Antik Eserler'], ['bilim', 'Bilim ve Keşifler'], ['muhendislik', 'Mühendislik ve İcatlar'], ['sanat', 'Sanat ve Tasarım'], ['felsefe', 'Felsefe ve Fikirler'], ['cografya', 'Coğrafya ve Keşif'], ['makale', 'Makaleler ve Raporlar'], ['zaman', 'Zaman Çizelgesi']];
  var LIMIT = { repo: 1024 * MB, file: 50 * MB };   // GitHub Pages: site en fazla 1 GB; GitHub 50 MB üstü dosyada uyarır

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fsize(b) { b = +b || 0; return b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : b >= MB ? (b / MB).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function fdate(d) { try { return new Date(d).toLocaleString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function slugify(s, max) {
    return (String(s).toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max || 60).replace(/-+$/, '')) || 'icerik';
  }
  function extOf(n) { var m = /\.([a-z0-9]+)$/i.exec(n || ''); return m ? m[1].toLowerCase() : ''; }
  function safeName(n) { var e = extOf(n), b = n.replace(/\.[^.]+$/, ''); return slugify(b, 50) + (e ? '.' + e : ''); }
  function rid() { return (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = crypto.getRandomValues(new Uint8Array(1))[0] % 16; return (c === 'x' ? r : (r & 3 | 8)).toString(16); })); }
  function errMsg(e) {
    if (!e) return 'Bilinmeyen hata.';
    var m = e.message || String(e), st = e.status;
    if (st === 0 || /Failed to fetch|NetworkError|Load failed/i.test(m)) return 'GitHub\'a ulaşılamıyor. İnternet bağlantınızı kontrol edip tekrar deneyin.';
    if (st === 401 || /Bad credentials/i.test(m)) return 'Erişim anahtarı geçersiz ya da süresi dolmuş. Çıkış yapıp yeni bir anahtarla giriş yapın.';
    if (st === 403 && /rate limit/i.test(m)) return 'GitHub kısa süreli istek sınırına ulaşıldı. Birkaç dakika bekleyip tekrar deneyin.';
    if (st === 403) return 'Bu anahtarın depoya yazma izni yok. Anahtarı oluştururken “Contents” iznini “Read and write” seçin.';
    if (st === 404) return 'Depo bulunamadı ya da anahtar bu depoya erişemiyor. Anahtarı oluştururken “' + (CFG.repo || 'vyctory') + '” deposunu seçtiğinizden emin olun.';
    if (st === 409 || st === 422) return 'Kayıt sırasında depoda başka bir değişiklik oldu. Lütfen tekrar deneyin.';
    if (st === 413) return 'Dosya GitHub için çok büyük.';
    return m;
  }

  /* ---------- Bildirim ve onay pencereleri ---------- */
  var tT;
  function toast(msg, kind) { var t = $('#toast'); t.textContent = msg; t.className = 'toast on ' + (kind || 'ok'); clearTimeout(tT); tT = setTimeout(function () { t.className = 'toast'; }, kind === 'bad' ? 7000 : 3500); }
  function modal(html) { $('#mbox').innerHTML = html; $('#modal').hidden = false; var f = $('#mbox [data-focus]') || $('#mbox button'); if (f) f.focus(); }
  function closeModal() { $('#modal').hidden = true; $('#mbox').innerHTML = ''; }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(function (res) {
      modal('<h2>' + esc(title) + '</h2><p>' + text + '</p><div class="mact"><button class="btn" data-no data-focus>Vazgeç</button><button class="btn ' + (danger ? 'redfill' : 'lime') + '" data-yes>' + esc(okLabel) + '</button></div>');
      $('#mbox [data-no]').onclick = function () { closeModal(); res(false); };
      $('#mbox [data-yes]').onclick = function () { closeModal(); res(true); };
    });
  }
  function promptBox(title, label, value) {
    return new Promise(function (res) {
      modal('<h2>' + esc(title) + '</h2><label class="f"><span>' + esc(label) + '</span><input type="text" id="pIn" maxlength="60" value="' + esc(value || '') + '" data-focus></label><div class="mact"><button class="btn" data-no>Vazgeç</button><button class="btn lime" data-yes>Kaydet</button></div>');
      var inp = $('#pIn'); inp.select();
      inp.onkeydown = function (e) { if (e.key === 'Enter') $('#mbox [data-yes]').click(); };
      $('#mbox [data-no]').onclick = function () { closeModal(); res(null); };
      $('#mbox [data-yes]').onclick = function () { var v = inp.value.trim(); closeModal(); res(v || null); };
    });
  }

  /* ---------- Başlangıç ---------- */
  var GH, me = null, CATS = [], SUBS = [], tab = 'dash', E = null, busy = false, idleT = 0, remembered = false;
  function show(id) { ['login', 'setup', 'app'].forEach(function (x) { $('#' + x).hidden = x !== id; }); }
  function setup(msg) { if (msg) $('#setupMsg').innerHTML = msg; show('setup'); }
  function savedToken() { try { return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function forgetToken() { try { sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY); } catch (e) { } }

  function init() {
    if (!CFG.owner || !CFG.repo) return setup();
    if (!window.GitHubStore) return setup('Panel dosyalarından biri (github.js) yüklenemedi. Sayfayı yenileyin.');
    GH = new window.GitHubStore({ owner: CFG.owner, repo: CFG.repo, branch: CFG.branch || 'main', data: CFG.data, uploads: UP });
    $('#lRepo').textContent = CFG.owner + '/' + CFG.repo;
    $('#loginForm').onsubmit = onLogin;
    $('#logout').onclick = function () { logout(false); };
    $('#tabs').onclick = function (e) { var b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); };
    $('#modal').onclick = function (e) { if (e.target.id === 'modal' && !busy) closeModal(); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#modal').hidden && !busy) closeModal(); });
    ['mousemove', 'keydown', 'touchstart', 'scroll', 'click'].forEach(function (ev) { window.addEventListener(ev, bump, { passive: true }); });
    window.addEventListener('beforeunload', function (e) { if (busy || (E && E.dirty)) { e.preventDefault(); e.returnValue = ''; } });
    var t = savedToken();
    if (t) { try { remembered = !!localStorage.getItem(TOKEN_KEY); } catch (e) { } enter(t).catch(function (x) { if (x && x.status === 401) forgetToken(); show('login'); $('#lMsg').className = 'lmsg'; $('#lMsg').textContent = errMsg(x); }); }
    else show('login');
  }

  async function onLogin(e) {
    e.preventDefault();
    var btn = $('#lBtn'), msg = $('#lMsg'), tok = $('#lTok').value.trim(); msg.className = 'lmsg'; msg.textContent = '';
    if (!/^(github_pat_|ghp_|gho_|ghu_)[A-Za-z0-9_]{20,}$/.test(tok)) { msg.textContent = 'Bu bir GitHub erişim anahtarına benzemiyor. Anahtar “github_pat_” ile başlar.'; return; }
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Giriş yapılıyor…';
    remembered = $('#lRem').checked;
    try {
      await enter(tok);
      $('#lTok').value = '';
      try { forgetToken(); (remembered ? localStorage : sessionStorage).setItem(TOKEN_KEY, tok); } catch (x) { }
    } catch (x) { forgetToken(); GH.token = ''; show('login'); msg.className = 'lmsg'; msg.textContent = errMsg(x); }
    btn.disabled = false; btn.textContent = 'Giriş yap';
  }
  async function enter(tok) {
    GH.token = tok;
    var info = await GH.check();
    if (info.permissions && info.permissions.push === false) throw { status: 403, message: 'yazma izni yok' };
    await GH.load();
    me = { repo: info.full_name || (CFG.owner + '/' + CFG.repo) };
    $('#whoMail').textContent = me.repo;
    show('app'); bump();
    loadCats();
    go('dash', true);
  }
  function lock(msg) {
    me = null; E = null; busy = false; clearTimeout(idleT);
    if (GH) GH.token = '';
    $('#view').innerHTML = ''; closeModal(); show('login');
    $('#lMsg').className = 'lmsg ok'; $('#lMsg').textContent = msg || 'Çıkış yapıldı.';
    try { localStorage.removeItem('vy-cms-preview'); } catch (e) { }
  }
  async function logout(auto) {
    if (!auto && E && E.dirty && !(await confirmBox('Kaydedilmemiş değişiklikler var', 'Çıkış yaparsanız bu değişiklikler kaybolacak.', 'Yine de çık', true))) return;
    var m = auto ? '30 dakika işlem yapılmadığı için oturum güvenlik amacıyla kapatıldı.' : 'Çıkış yapıldı. Erişim anahtarı bu tarayıcıdan silindi.';
    forgetToken(); remembered = false;
    Object.keys(URLS).forEach(function (k) { URL.revokeObjectURL(URLS[k]); }); URLS = {};
    lock(m);
  }
  function bump() {
    if (!me || remembered) return; clearTimeout(idleT);
    idleT = setTimeout(function () { if (busy) return bump(); logout(true); }, IDLE_MS);
  }

  /* ---------- Sekmeler ---------- */
  async function go(t, force, arg) {
    if (busy) return toast('Lütfen işlem bitene kadar bekleyin.', 'bad');
    if (!force && E && E.dirty && !(await confirmBox('Kaydedilmemiş değişiklikler var', 'Bu sayfadan çıkarsanız değişiklikler kaybolacak.', 'Değişiklikleri at', true))) return;
    if (E) freeBlobs(); E = null; tab = t;
    $('#view').onclick = null;
    $$('#tabs [data-tab]').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === (t === 'edit' && arg ? 'list' : t)); });
    $('#view').innerHTML = '<div class="busy"><span class="spin"></span> Yükleniyor…</div>';
    window.scrollTo(0, 0);
    try {
      if (t === 'dash') await vDash();
      else if (t === 'list') await vList();
      else if (t === 'edit') await vEdit(arg);
      else if (t === 'cats') await vCats();
      else if (t === 'sys') await vSys();
    } catch (e) {
      console.error(e);
      $('#view').innerHTML = '<div class="card"><h2>Bir sorun oluştu</h2><p class="hint">' + esc(errMsg(e)) + '</p><p><button class="btn" id="retry">Tekrar dene</button></p></div>';
      $('#retry').onclick = function () { go(t, true, arg); };
    }
  }

  function bySort(a, b) { return (a.sort || 0) - (b.sort || 0) || String(a.name).localeCompare(String(b.name), 'tr'); }
  function loadCats() {
    CATS = GH.data.categories.slice().sort(bySort);
    SUBS = GH.data.subcategories.slice().sort(bySort);
  }
  function catName(id) { var c = CATS.find(function (x) { return x.id === id; }); return c ? c.name : '—'; }
  function subName(id) { var s = SUBS.find(function (x) { return x.id === id; }); return s ? s.name : ''; }
  function isImg(p) { return /\.(jpe?g|png|webp)$/i.test(p || ''); }
  /* Depodaki görselleri panelde göstermek için indir (anahtarla; site henüz güncellenmemiş olsa da görünür) */
  var URLS = {};
  async function signMap(paths) {
    paths = paths.filter(function (p, i) { return p && isImg(p) && paths.indexOf(p) === i; });
    var m = {}, todo = paths.filter(function (p) { if (URLS[p]) { m[p] = URLS[p]; return false; } return true; });
    async function worker() {
      while (todo.length) {
        var p = todo.shift();
        try { var b = await GH.downloadBlob(p); URLS[p] = m[p] = URL.createObjectURL(b); } catch (e) { }
      }
    }
    await Promise.all([worker(), worker(), worker(), worker()]);
    return m;
  }
  function sitePath(p) { return '../' + String(p).split('/').map(encodeURIComponent).join('/'); }
  async function allContents() {
    await GH.load(); loadCats();
    return GH.data.contents.slice().sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); });
  }
  function findContent(d, id) { var x = d.contents.find(function (r) { return r.id === id; }); if (!x) throw new Error('Bu içerik artık yok; başka bir yerden silinmiş olabilir.'); return x; }
  function nowIso() { return new Date().toISOString(); }
  function setStatus(x, st) {
    if (st === 'published' && x.status !== 'published') x.published_at = nowIso();
    x.status = st; x.updated_at = nowIso();
  }
  function uniqueSlugIn(d, title, id) {
    var base = slugify(title, 60), used = d.contents.filter(function (x) { return x.id !== id; }).map(function (x) { return x.slug; });
    if (used.indexOf(base) < 0) return base;
    for (var i = 2; i < 999; i++) if (used.indexOf(base + '-' + i) < 0) return base + '-' + i;
    return base + '-' + id.slice(0, 6);
  }
  function filesOf(x) { return [x.cover_path].concat((x.files || []).map(function (f) { return f.path; })).filter(Boolean); }

  /* ---------- Dashboard ---------- */
  async function vDash() {
    var L = await allContents(), info = null;
    try { info = await GH.check(); } catch (e) { }
    var pub = L.filter(function (x) { return x.status === 'published'; }).length;
    var nfiles = L.reduce(function (s, x) { return s + filesOf(x).length; }, 0);
    var recent = L.slice(0, 6), th = await signMap(recent.map(function (x) { return x.cover_path; }));
    var rb = info ? info.size * 1024 : 0, sp = info ? Math.round(rb / LIMIT.repo * 100) : null;
    $('#view').innerHTML = '<div class="ph"><div><h1>Hoş geldin<span style="color:var(--lime)">.</span></h1><p>VYCTORY içeriklerini buradan yönetebilirsin.</p></div></div>' +
      '<div class="stats"><div class="stat"><b>' + L.length + '</b><span>Toplam içerik</span></div><div class="stat lime"><b>' + pub + '</b><span>Yayında</span></div>' +
      '<div class="stat amber"><b>' + (L.length - pub) + '</b><span>Taslak</span></div><div class="stat"><b>' + nfiles + '</b><span>Toplam dosya</span></div></div>' +
      '<div class="quick"><button class="btn lime big" data-go="edit">+ Yeni içerik ekle</button><button class="btn big" data-go="list">İçerikleri yönet</button><a class="btn big" href="../#arsiv" target="_blank" rel="noopener">Siteyi aç ↗</a></div>' +
      '<div class="grid2"><div class="card"><h2>Son eklenen içerikler</h2>' + (recent.length ? '<div class="rows">' + recent.map(function (x) { return rowHtml(x, th, true); }).join('') + '</div>' : '<div class="empty">Henüz içerik yok. “Yeni içerik ekle” ile başlayın.</div>') + '</div>' +
      '<div class="card"><h2>GitHub kullanımı</h2>' + (info ? meter('Depo boyutu', rb, LIMIT.repo) +
        '<p class="hint">Ayrıntılar ve yedekleme için <a href="#" data-go="sys">Yedek &amp; Kullanım</a> bölümüne bakın.</p>' + (sp >= 80 ? '<div class="note warn">Önerilen 1 GB sınırın %' + sp + '’i doldu.</div>' : '') : '<p class="hint">Kullanım bilgisi alınamadı.</p>') + '</div></div>';
    $('#view').onclick = listClick;
  }
  function rowHtml(x, th, compact) {
    var url = th[x.cover_path];
    return '<div class="row" data-id="' + esc(x.id) + '"><div class="th">' + (url ? '<img src="' + esc(url) + '" alt="">' : 'görsel yok') + '</div>' +
      '<div><h3>' + esc(x.title) + '</h3><div class="meta"><span class="badge ' + (x.status === 'published' ? 'pub">YAYINDA' : 'dr">TASLAK') + '</span><span>' + esc(catName(x.category_id)) + (x.subcategory_id ? ' · ' + esc(subName(x.subcategory_id)) : '') + '</span><span>' + esc(x.content_type) + '</span><span>' + fdate(x.updated_at) + '</span></div></div>' +
      '<div class="act"><button class="btn s" data-edit="' + esc(x.id) + '">Düzenle</button>' +
      (compact ? '' : (x.status === 'published' ? '<button class="btn s" data-unpub="' + esc(x.id) + '">Yayından kaldır</button>' : '<button class="btn s lime" data-pub="' + esc(x.id) + '">Yayınla</button>') +
        '<button class="btn s red" data-del="' + esc(x.id) + '">Sil</button>') + '</div></div>';
  }
  function meter(label, used, max) {
    var p = Math.min(100, used / max * 100);
    return '<div class="meter' + (p >= 90 ? ' bad' : p >= 75 ? ' warn' : '') + '"><div class="mh"><b>' + esc(label) + '</b><span>' + fsize(used) + ' / ' + fsize(max) + ' (%' + p.toFixed(p < 1 ? 1 : 0) + ')</span></div><div class="bar"><i style="width:' + p.toFixed(1) + '%"></i></div></div>';
  }

  /* ---------- İçerik listesi ---------- */
  var LF = { q: '', cat: '', st: '' }, LALL = [], LTH = {};
  async function vList() {
    LALL = await allContents(); LTH = await signMap(LALL.map(function (x) { return x.cover_path; }));
    $('#view').innerHTML = '<div class="ph"><div><h1>İçerikler</h1><p>' + LALL.length + ' içerik</p></div><button class="btn lime big" data-go="edit">+ Yeni içerik</button></div>' +
      '<div class="filt"><input type="search" id="lq" placeholder="Başlık, açıklama veya etikette ara…" value="' + esc(LF.q) + '" aria-label="Ara">' +
      '<select id="lc" aria-label="Kategori"><option value="">Tüm kategoriler</option>' + CATS.map(function (c) { return '<option value="' + c.id + '"' + (LF.cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>' +
      '<select id="ls" aria-label="Durum"><option value="">Tüm durumlar</option><option value="published"' + (LF.st === 'published' ? ' selected' : '') + '>Yayında</option><option value="draft"' + (LF.st === 'draft' ? ' selected' : '') + '>Taslak</option></select></div>' +
      '<div class="rows" id="lrows"></div>';
    $('#lq').oninput = function () { LF.q = this.value; drawList(); };
    $('#lc').onchange = function () { LF.cat = this.value; drawList(); };
    $('#ls').onchange = function () { LF.st = this.value; drawList(); };
    $('#view').onclick = listClick;
    drawList();
  }
  function drawList() {
    var q = LF.q.trim().toLocaleLowerCase('tr');
    var L = LALL.filter(function (x) {
      if (LF.cat && x.category_id !== LF.cat) return false; if (LF.st && x.status !== LF.st) return false;
      return !q || [x.title, x.summary, (x.tags || []).join(' '), x.content_type, subName(x.subcategory_id)].join(' ').toLocaleLowerCase('tr').indexOf(q) > -1;
    });
    $('#lrows').innerHTML = L.length ? L.map(function (x) { return rowHtml(x, LTH, false); }).join('') : '<div class="empty">Bu filtrelere uyan içerik yok.</div>';
  }
  async function listClick(e) {
    var b = e.target.closest('[data-go],[data-edit],[data-pub],[data-unpub],[data-del]'); if (!b) return;
    e.preventDefault();
    if (b.dataset.go) return go(b.dataset.go);
    if (b.dataset.edit) return go('edit', false, b.dataset.edit);
    var id = b.dataset.pub || b.dataset.unpub || b.dataset.del;
    if (b.dataset.del) return delContent(id);
    var st = b.dataset.pub ? 'published' : 'draft';
    b.disabled = true;
    busy = true;
    try {
      var t0 = (GH.data.contents.find(function (x) { return x.id === id; }) || {}).title || '';
      await GH.commit((st === 'published' ? 'Yayınlandı: ' : 'Yayından kaldırıldı: ') + t0, function (d) { setStatus(findContent(d, id), st); });
    } catch (x) { busy = false; b.disabled = false; return toast(errMsg(x), 'bad'); }
    busy = false;
    toast(st === 'published' ? 'Yayınlandı. Site birkaç dakika içinde güncellenir.' : 'Yayından kaldırıldı. Site birkaç dakika içinde güncellenir.');
    go(tab, true);
  }
  async function delContent(id, after) {
    var x;
    try { await GH.load(); x = findContent(GH.data, id); } catch (e) { return toast(errMsg(e), 'bad'); }
    if (!(await confirmBox('İçerik silinsin mi?', '<b>“' + esc(x.title) + '”</b> ve ona ait tüm dosyalar silinecek. (GitHub geçmişinde eski hâli kalır.)', 'Evet, sil', true))) return;
    busy = true;
    try {
      var paths = filesOf(x), pre = UP + '/contents/' + id + '/';
      (await GH.listTree(GH.head.tree)).forEach(function (o) { if (o.path.indexOf(pre) === 0 && paths.indexOf(o.path) < 0) paths.push(o.path); });
      await GH.commit('İçerik silindi: ' + x.title, function (d) {
        var i = d.contents.findIndex(function (r) { return r.id === id; }); if (i > -1) d.contents.splice(i, 1);
      }, [], paths);
      toast('İçerik silindi.');
    } catch (e) { toast(errMsg(e), 'bad'); }
    busy = false;
    if (E) E.dirty = false;
    go(after || (tab === 'edit' ? 'list' : tab), true);
  }

  /* ---------- İçerik düzenleyici ---------- */
  function freeBlobs() { (E && E.blobs || []).forEach(function (u) { URL.revokeObjectURL(u); }); }
  function blobUrl(f) { var u = URL.createObjectURL(f); E.blobs.push(u); return u; }
  function fileInfo(f) {
    var ext = extOf(f.name), m = EXT[ext];
    if (!m) return { err: '“' + f.name + '” desteklenmeyen bir dosya türü. İzin verilenler: JPG, PNG, WEBP, PDF, MP4, WEBM, GLB, GLTF, STL, OBJ.' };
    if (f.size > Math.min(KIND_LIMIT[m[1]], MAX_FILE)) return { err: '“' + f.name + '” çok büyük (' + fsize(f.size) + '). ' + KIND_LABEL[m[1]] + ' için en fazla ' + fsize(Math.min(KIND_LIMIT[m[1]], MAX_FILE)) + '.' };
    if (!f.size) return { err: '“' + f.name + '” boş bir dosya.' };
    return { mime: m[0], kind: m[1] };
  }

  async function vEdit(id) {
    var row = null, urls = {};
    if (id) {
      await GH.load(); loadCats();
      row = JSON.parse(JSON.stringify(findContent(GH.data, id)));
      urls = await signMap(filesOf(row));
    }
    E = {
      id: row ? row.id : rid(), isNew: !row, row: row, dirty: false, blobs: [], optimize: true,
      cover: row && row.cover_path ? { path: row.cover_path, url: urls[row.cover_path] } : null,
      files: row ? (row.files || []).map(function (f) { return Object.assign({}, f, { url: urls[f.path] }); }) : [],
      removed: []
    };
    var v = row || { title: '', summary: '', body: '', category_id: (CATS[0] || {}).id, subcategory_id: null, content_type: 'Fotoğraf', date_label: '', year: null, day: null, source_url: '', rights: '', tags: [], status: 'draft' };
    var pub = v.status === 'published';
    $('#view').innerHTML = '<div class="ph"><div><h1>' + (row ? 'İçeriği düzenle' : 'Yeni içerik ekle') + '</h1><p>' + (row ? 'Son güncelleme: ' + fdate(row.updated_at) : 'Alanları doldurun, dosyalarınızı sürükleyin ve YAYINLA’ya basın.') + '</p></div></div>' +
      '<form class="ed" id="edf" novalidate><div class="stack">' +
      '<div class="card stack"><h2>İçerik bilgileri</h2>' +
      '<label class="f" id="fT"><span>İçerik başlığı <em>*</em></span><input type="text" id="eT" maxlength="200" required value="' + esc(v.title) + '" placeholder="Örn. Mustafa Kemal Atatürk"></label>' +
      '<label class="f"><span>Kısa açıklama</span><input type="text" id="eS" maxlength="500" value="' + esc(v.summary) + '" placeholder="Kartlarda görünen bir-iki cümle"><small>Arşiv kartında ve sayfanın üstünde görünür.</small></label>' +
      '<label class="f"><span>Detaylı açıklama</span><textarea id="eB" maxlength="30000" rows="8" placeholder="Paragrafları boş bir satırla ayırın.">' + esc(v.body) + '</textarea></label>' +
      '<div class="two"><label class="f" id="fC"><span>Ana kategori <em>*</em></span><select id="eC">' + CATS.map(function (c) { return '<option value="' + c.id + '"' + (c.id === v.category_id ? ' selected' : '') + '>' + esc(c.name) + (c.name_tr ? ' — ' + esc(c.name_tr) : '') + '</option>'; }).join('') + '</select></label>' +
      '<label class="f"><span>Alt kategori</span><select id="eU"></select></label></div>' +
      '<label class="f"><span>İçerik türü <em>*</em></span><select id="eY">' + TYPES.concat(TYPES.indexOf(v.content_type) < 0 ? [v.content_type] : []).map(function (t) { return '<option' + (t === v.content_type ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>' +
      '<div class="three"><label class="f"><span>Tarih / yayın yılı</span><input type="text" id="eD" maxlength="60" value="' + esc(v.date_label) + '" placeholder="Örn. 1923 veya 29 Ekim 1923"><small>Sitede yazıldığı gibi görünür.</small></label>' +
      '<label class="f"><span>Yıl (sayı)</span><input type="number" id="eYr" min="-10000" max="2200" step="1" value="' + (v.year == null ? '' : v.year) + '" placeholder="1923"><small>Zaman yolculuğu için. MÖ için eksi.</small></label>' +
      '<label class="f"><span>Tam gün (isteğe bağlı)</span><input type="date" id="eDay" value="' + esc(v.day || '') + '"><small>“Arşivde Bugün” için.</small></label></div></div>' +

      '<div class="card stack"><h2>Kapak görseli</h2><div id="coverBox"></div></div>' +
      '<div class="card stack"><h2>Dosyalar</h2><label class="drop" id="fDrop"><input type="file" id="fIn" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4,.webm,.glb,.gltf,.stl,.obj"><b>Dosyaları buraya sürükleyin veya tıklayın</b><small>JPG, PNG, WEBP · PDF · MP4, WEBM · 3D (GLB, GLTF, STL, OBJ)<br>Görsel en fazla 20 MB, diğerleri en fazla 50 MB</small></label><div class="flist" id="fList"></div></div>' +

      '<div class="card stack"><h2>Kaynak ve telif</h2>' +
      '<label class="f" id="fSrc"><span>Kaynak bağlantısı</span><input type="url" id="eSrc" maxlength="1000" value="' + esc(v.source_url) + '" placeholder="https://…"></label>' +
      '<label class="f"><span>Telif hakkı ve kullanım bilgisi</span><textarea id="eR" maxlength="1000" rows="3" placeholder="Örn. Kamu malı. Kaynak: …">' + esc(v.rights) + '</textarea></label>' +
      '<label class="f"><span>Etiketler</span><input type="text" id="eTg" maxlength="600" value="' + esc((v.tags || []).join(', ')) + '" placeholder="Atatürk, Cumhuriyet, 1923"><small>Virgülle ayırın.</small></label></div>' +
      '</div>' +

      '<aside class="side"><div class="card status-box"><div class="now"><b>Yayın durumu</b><span class="badge ' + (pub ? 'pub">YAYINDA' : 'dr">TASLAK') + '</span></div>' +
      '<button type="button" class="btn lime big" id="bPub">' + (pub ? 'DEĞİŞİKLİKLERİ YAYINLA' : 'YAYINLA') + '</button>' +
      '<button type="button" class="btn" id="bDraft">' + (pub ? 'Yayından kaldır ve taslak olarak kaydet' : 'Taslak olarak kaydet') + '</button>' +
      '<button type="button" class="btn" id="bPrev">Önizle (yeni sekmede)</button>' +
      '<label class="ck"><input type="checkbox" id="eOpt" checked><span>Büyük görselleri web için otomatik küçült <small style="color:var(--mut)">(en fazla 2000 piksel; orijinal dosya da saklanır)</small></span></label>' +
      '<div id="prog" hidden><div class="hint" id="progTxt"></div><div class="prog"><i id="progBar"></i></div></div>' +
      (row ? '<hr style="border:0;border-top:1px solid var(--line);width:100%"><button type="button" class="btn red" id="bDel">İçeriği sil</button>' : '') +
      '<p class="hint">Taslaklar sitede gösterilmez. GitHub deposu herkese açık olduğu için taslak metni ve dosyaları depoda görülebilir; gizli kalması gereken bir şeyi taslak olarak bile yüklemeyin.</p>' +
      '<p class="hint">Kaydettikten sonra site birkaç dakika içinde güncellenir.</p></div></aside></form>';

    function subs() {
      var c = $('#eC').value, cur = E && E.subSel !== undefined ? E.subSel : v.subcategory_id;
      var L = SUBS.filter(function (s) { return s.category_id === c; });
      $('#eU').innerHTML = '<option value="">— Alt kategori yok —</option>' + L.map(function (s) { return '<option value="' + s.id + '"' + (s.id === cur ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('');
    }
    subs();
    $('#eC').onchange = function () { E.subSel = null; subs(); };
    $('#eU').onchange = function () { E.subSel = this.value; };
    $('#edf').addEventListener('input', function () { E.dirty = true; });
    $('#edf').addEventListener('change', function () { E.dirty = true; });
    $('#edf').onsubmit = function (e) { e.preventDefault(); };
    $('#eOpt').onchange = function () { E.optimize = this.checked; };
    $('#bPub').onclick = function () { save('published'); };
    $('#bDraft').onclick = function () { save('draft'); };
    $('#bPrev').onclick = preview;
    if (row) $('#bDel').onclick = function () { delContent(row.id, 'list'); };
    dropZone($('#fDrop'), $('#fIn'), addFiles);
    drawCover(); drawFiles();
  }

  function dropZone(zone, input, cb) {
    input.onchange = function () { cb(Array.prototype.slice.call(this.files)); this.value = ''; };
    zone.addEventListener('dragover', function (e) { e.preventDefault(); zone.classList.add('over'); });
    zone.addEventListener('dragleave', function () { zone.classList.remove('over'); });
    zone.addEventListener('drop', function (e) { e.preventDefault(); zone.classList.remove('over'); cb(Array.prototype.slice.call(e.dataTransfer.files || [])); });
  }
  function drawCover() {
    var box = $('#coverBox'), c = E.cover;
    if (c) {
      box.innerHTML = '<div class="cover-prev">' + (c.url ? '<img src="' + esc(c.url) + '" alt="Kapak">' : '<div class="empty">Önizleme yok</div>') +
        '<div class="cbar"><small>' + (c.file ? esc(c.file.name) + ' · ' + fsize(c.file.size) + ' · kaydedilince yüklenecek' : 'Kayıtlı kapak') + '</small>' +
        '<label class="btn s" style="position:relative">Kapağı değiştir<input type="file" accept=".jpg,.jpeg,.png,.webp" id="cIn" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><button type="button" class="btn s red" id="cRm">Kaldır</button></div></div>';
      $('#cIn').onchange = function () { setCover(this.files[0]); this.value = ''; };
      $('#cRm').onclick = function () { if (E.cover.path) E.removed.push(E.cover.path); E.cover = null; dropCoverOriginal(); E.dirty = true; drawCover(); };
    } else {
      box.innerHTML = '<label class="drop" id="cDrop"><input type="file" id="cIn" accept=".jpg,.jpeg,.png,.webp"><b>Kapak görselini buraya sürükleyin veya tıklayın</b><small>JPG, PNG veya WEBP · en fazla 20 MB</small></label>';
      dropZone($('#cDrop'), $('#cIn'), function (fs) { setCover(fs[0]); });
    }
  }
  function dropCoverOriginal() {
    E.files = E.files.filter(function (f) { if (f.role === 'cover-original') { if (f.path) E.removed.push(f.path); return false; } return true; });
    drawFiles();
  }
  function setCover(f) {
    if (!f) return; var i = fileInfo(f);
    if (i.err) return toast(i.err, 'bad');
    if (i.kind !== 'image') return toast('Kapak için bir görsel (JPG, PNG, WEBP) seçin.', 'bad');
    if (E.cover && E.cover.path) E.removed.push(E.cover.path);
    dropCoverOriginal();
    E.cover = { file: f, mime: i.mime, url: blobUrl(f) }; E.dirty = true; drawCover();
  }
  function addFiles(list) {
    var bad = [];
    list.forEach(function (f) {
      var i = fileInfo(f); if (i.err) { bad.push(i.err); return; }
      if (E.files.length >= 18) { bad.push('Bir içerikte en fazla 18 dosya olabilir.'); return; }
      E.files.push({ file: f, mime: i.mime, kind: i.kind, name: f.name, size: f.size, url: i.kind === 'image' ? blobUrl(f) : '' });
    });
    if (bad.length) toast(bad[0], 'bad');
    if (list.length > bad.length) E.dirty = true;
    drawFiles();
  }
  function drawFiles() {
    var box = $('#fList'); if (!box) return;
    box.innerHTML = E.files.map(function (f, i) {
      var k = f.kind || (EXT[extOf(f.name)] || [])[1] || '';
      return '<div class="fi"><div class="ic">' + (k === 'image' && f.url ? '<img src="' + esc(f.url) + '" alt="">' : esc(KIND_LABEL[k] || 'DOSYA')) + '</div>' +
        '<div class="nm"><b>' + esc(f.name) + '</b><small>' + fsize(f.size) + (f.original ? ' · orijinal' : '') + (f.role === 'cover-original' ? ' (kapak)' : '') + (f.file ? ' · kaydedilince yüklenecek' : '') + '</small></div>' +
        '<button type="button" class="rm" data-rm="' + i + '" aria-label="Dosyayı kaldır" title="Kaldır">×</button></div>';
    }).join('');
    box.onclick = function (e) {
      var b = e.target.closest('[data-rm]'); if (!b) return;
      var f = E.files.splice(+b.dataset.rm, 1)[0]; if (f.path) E.removed.push(f.path); E.dirty = true; drawFiles();
    };
  }

  /* Görseli küçült: en fazla 2000 piksel, WEBP (desteklenmezse JPEG). Kazanç yoksa null döner. */
  async function optimizeImage(file, mime) {
    if (!/^image\/(jpeg|png|webp)$/.test(mime) || typeof createImageBitmap !== 'function') return null;
    var bmp; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { return null; }
    var max = 2000, sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (sc === 1 && file.size < 1.5 * MB) { bmp.close && bmp.close(); return null; }
    var cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc);
    var cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close && bmp.close();
    function enc(t, q) { return new Promise(function (r) { cv.toBlob(r, t, q); }); }
    var b = await enc('image/webp', 0.85);
    if (!b || b.type !== 'image/webp') b = await enc('image/jpeg', 0.86);
    if (!b || b.size >= file.size) return null;
    var ext = b.type === 'image/webp' ? 'webp' : 'jpg';
    return { blob: b, mime: b.type, name: file.name.replace(/\.[^.]+$/, '') + '-web.' + ext };
  }

  function progress(txt, p) { var b = $('#prog'); if (!b) return; b.hidden = txt === null; $('#progTxt').textContent = txt || ''; $('#progBar').style.width = Math.round((p || 0) * 100) + '%'; }
  function lockForm(on) { $$('#edf input, #edf select, #edf textarea, #edf button').forEach(function (el) { el.disabled = on; }); }

  function readForm() {
    var tags = $('#eTg').value.split(',').map(function (t) { return t.trim().slice(0, 40); }).filter(Boolean);
    tags = tags.filter(function (t, i) { return tags.indexOf(t) === i; }).slice(0, 30);
    var yr = $('#eYr').value.trim();
    return {
      title: $('#eT').value.trim(), summary: $('#eS').value.trim() || null, body: $('#eB').value.trim() || null,
      category_id: $('#eC').value, subcategory_id: $('#eU').value || null, content_type: $('#eY').value,
      date_label: $('#eD').value.trim() || null, year: yr === '' ? null : parseInt(yr, 10), day: $('#eDay').value || null,
      source_url: $('#eSrc').value.trim() || null, rights: $('#eR').value.trim() || null, tags: tags
    };
  }
  function validate(f) {
    $$('#edf .f.err').forEach(function (x) { x.classList.remove('err'); });
    if (!f.title) { $('#fT').classList.add('err'); $('#eT').focus(); return 'Lütfen bir başlık girin.'; }
    if (!f.category_id) { $('#fC').classList.add('err'); return 'Lütfen bir ana kategori seçin.'; }
    if (f.source_url && !/^https?:\/\/[^\s<>"]+$/i.test(f.source_url)) { $('#fSrc').classList.add('err'); $('#eSrc').focus(); return 'Kaynak bağlantısı http:// veya https:// ile başlamalı.'; }
    if (f.year !== null && (isNaN(f.year) || f.year < -10000 || f.year > 2200)) return 'Yıl -10000 ile 2200 arasında bir sayı olmalı.';
    return '';
  }
  async function save(status) {
    if (busy) return;
    var f = readForm(), err = validate(f);
    if (err) return toast(err, 'bad');
    busy = true; lockForm(true);
    var tasks = [], cover = E.cover, files = E.files.slice();
    try {
      /* 1) Yüklenecek dosyaları hazırla (gerekirse görselleri küçült) */
      progress('Dosyalar hazırlanıyor…', 0);
      var newCoverPath = cover && cover.path ? cover.path : null, outFiles = [];
      function dest(name) { return UP + '/contents/' + E.id + '/' + rid().slice(0, 8) + '-' + safeName(name); }
      if (cover && cover.file) {
        var oc = E.optimize ? await optimizeImage(cover.file, cover.mime) : null;
        if (oc) {
          var pc = dest(oc.name), po = dest(cover.file.name);
          tasks.push({ path: pc, blob: oc.blob, mime: oc.mime, label: 'Kapak (web)' });
          tasks.push({ path: po, blob: cover.file, mime: cover.mime, label: 'Kapak (orijinal)' });
          newCoverPath = pc;
          outFiles.push({ path: po, name: cover.file.name, mime: cover.mime, size: cover.file.size, original: true, role: 'cover-original' });
        } else {
          newCoverPath = dest(cover.file.name);
          tasks.push({ path: newCoverPath, blob: cover.file, mime: cover.mime, label: 'Kapak' });
        }
      }
      for (var i = 0; i < files.length; i++) {
        var x = files[i];
        if (!x.file) { outFiles.push({ path: x.path, name: x.name, mime: x.mime, size: x.size, original: !!x.original, role: x.role || undefined }); continue; }
        var o = E.optimize && x.kind === 'image' ? await optimizeImage(x.file, x.mime) : null;
        if (o) {
          var p1 = dest(o.name), p2 = dest(x.file.name);
          tasks.push({ path: p1, blob: o.blob, mime: o.mime, label: o.name });
          tasks.push({ path: p2, blob: x.file, mime: x.mime, label: x.file.name + ' (orijinal)' });
          outFiles.push({ path: p1, name: o.name, mime: o.mime, size: o.blob.size });
          outFiles.push({ path: p2, name: x.file.name, mime: x.mime, size: x.file.size, original: true });
        } else {
          var p = dest(x.file.name);
          tasks.push({ path: p, blob: x.file, mime: x.mime, label: x.file.name });
          outFiles.push({ path: p, name: x.file.name, mime: x.mime, size: x.file.size });
        }
      }
      outFiles = outFiles.map(function (o) { var c = {}; Object.keys(o).forEach(function (k) { if (o[k] !== undefined) c[k] = o[k]; }); return c; });

      /* 2) Dosyaları ve kaydı tek seferde GitHub'a yaz */
      var keep = [newCoverPath].concat(outFiles.map(function (o) { return o.path; }));
      var gone = E.removed.filter(function (p) { return keep.indexOf(p) < 0; });
      var id = E.id, isNew = E.isNew;
      await GH.commit((isNew ? 'Yeni içerik: ' : 'İçerik güncellendi: ') + f.title, function (d) {
        var x;
        if (isNew) {
          x = { id: id, slug: uniqueSlugIn(d, f.title, id), created_at: nowIso(), published_at: null, status: 'draft' };
          d.contents.push(x);
        } else x = findContent(d, id);
        Object.assign(x, f, { cover_path: newCoverPath, files: outFiles });
        setStatus(x, status);
      }, tasks, gone, progress);
    } catch (e) {
      progress(null); busy = false; lockForm(false);
      return toast('Kaydedilemedi: ' + errMsg(e) + ' İçerik değişmedi.', 'bad');
    }
    progress(null); busy = false; E.dirty = false;
    toast(status === 'published' ? 'Yayınlandı! Site birkaç dakika içinde güncellenir; içerik The Archive bölümünde görünecek.' : 'Taslak olarak kaydedildi. Sitede gösterilmez.');
    go('edit', true, E.id);
  }

  async function preview() {
    var f = readForm(), err = validate(f); if (err) return toast(err, 'bad');
    var cat = CATS.find(function (c) { return c.id === f.category_id; }), sub = SUBS.find(function (s) { return s.id === f.subcategory_id; }) || null;
    var urls = {}, files = [], cover = null;
    var stored = [E.cover && E.cover.path].concat(E.files.map(function (x) { return x.path; })).filter(Boolean);
    var m = await signMap(stored);
    if (E.cover) { cover = E.cover.path || 'yeni-kapak'; urls[cover] = E.cover.path ? (m[E.cover.path] || sitePath(E.cover.path)) : E.cover.url; }
    E.files.forEach(function (x, i) {
      var p = x.path || ('yeni-' + i); urls[p] = x.path ? (m[x.path] || sitePath(x.path)) : (x.url || (x.file ? blobUrl(x.file) : ''));
      files.push({ path: p, name: x.name, mime: x.mime, size: x.size, original: !!x.original });
    });
    var row = Object.assign({}, f, { slug: 'onizleme', cover_path: cover, files: files });
    try { localStorage.setItem('vy-cms-preview', JSON.stringify({ row: row, cat: cat, sub: sub, urls: urls })); }
    catch (e) { return toast('Önizleme hazırlanamadı (tarayıcı depolama alanı dolu).', 'bad'); }
    window.open('../#kayit-onizleme', '_blank', 'noopener');
  }

  /* ---------- Kategoriler ---------- */
  async function vCats() {
    var L = await allContents();
    var cnt = {}, scnt = {}; L.forEach(function (x) { cnt[x.category_id] = (cnt[x.category_id] || 0) + 1; if (x.subcategory_id) scnt[x.subcategory_id] = (scnt[x.subcategory_id] || 0) + 1; });
    $('#view').innerHTML = '<div class="ph"><div><h1>Kategoriler</h1><p>Ana kategorileri ve alt kategorileri buradan ekleyip düzenleyebilirsiniz.</p></div><button class="btn lime big" id="addCat">+ Yeni ana kategori</button></div>' +
      '<div class="stack">' + CATS.map(function (c) {
        var S = SUBS.filter(function (s) { return s.category_id === c.id; });
        return '<div class="cat"><div class="ch"><h3>' + esc(c.name) + (c.name_tr ? ' <small>· ' + esc(c.name_tr) + '</small>' : '') + '</h3><small>' + (cnt[c.id] || 0) + ' içerik · sitede: ' + esc((COLS.find(function (x) { return x[0] === (c.archive_col || ''); }) || COLS[0])[1]) + '</small>' +
          '<button class="btn s" data-ecat="' + c.id + '">Düzenle</button><button class="btn s red" data-dcat="' + c.id + '">Sil</button></div>' +
          '<div class="subs">' + S.map(function (s) { return '<span class="sub">' + esc(s.name) + ' <small style="color:var(--mut)">' + (scnt[s.id] || 0) + '</small><button data-esub="' + s.id + '" title="Adını değiştir" aria-label="Adını değiştir">✎</button><button data-dsub="' + s.id + '" title="Sil" aria-label="Sil">×</button></span>'; }).join('') +
          '<button class="btn s" data-asub="' + c.id + '">+ Alt kategori</button></div></div>';
      }).join('') + '</div>';
    $('#addCat').onclick = function () { catForm(null); };
    $('#view').onclick = async function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset, r;
      if (d.ecat) return catForm(CATS.find(function (c) { return c.id === d.ecat; }));
      if (d.dcat) {
        var c = CATS.find(function (x) { return x.id === d.dcat; });
        if (cnt[c.id]) return toast('“' + c.name + '” kategorisinde ' + cnt[c.id] + ' içerik var. Önce bu içerikleri başka kategoriye taşıyın.', 'bad');
        if (!(await confirmBox('Kategori silinsin mi?', '<b>' + esc(c.name) + '</b> ve alt kategorileri silinecek.', 'Sil', true))) return;
        r = [('Kategori silindi: ' + c.name), function (dd) {
          if (dd.contents.some(function (x) { return x.category_id === c.id; })) throw new Error('Bu kategoriye bağlı içerikler var. Önce içerikleri başka kategoriye taşıyın.');
          dd.categories = dd.categories.filter(function (x) { return x.id !== c.id; });
          dd.subcategories = dd.subcategories.filter(function (x) { return x.category_id !== c.id; });
        }];
      } else if (d.asub) {
        var n = await promptBox('Yeni alt kategori', 'Alt kategori adı'); if (!n) return;
        var slug = slugify(n, 40), ex = SUBS.filter(function (s) { return s.category_id === d.asub; }).map(function (s) { return s.slug; }), k = 2, base = slug;
        while (ex.indexOf(slug) > -1) slug = base + '-' + (k++);
        r = [('Alt kategori eklendi: ' + n), function (dd) { dd.subcategories.push({ id: rid(), category_id: d.asub, name: n, slug: slug, sort: (SUBS.length + 1) * 10, created_at: nowIso() }); }];
      } else if (d.esub) {
        var s0 = SUBS.find(function (s) { return s.id === d.esub; }), nn = await promptBox('Alt kategori adını değiştir', 'Yeni ad', s0.name); if (!nn) return;
        r = [('Alt kategori adı değişti: ' + nn), function (dd) { var x = dd.subcategories.find(function (y) { return y.id === s0.id; }); if (x) x.name = nn; }];
      } else if (d.dsub) {
        var s1 = SUBS.find(function (s) { return s.id === d.dsub; });
        if (!(await confirmBox('Alt kategori silinsin mi?', '<b>' + esc(s1.name) + '</b> silinecek.' + (scnt[s1.id] ? ' Bu alt kategorideki ' + scnt[s1.id] + ' içerik silinmez; yalnızca alt kategorisi boş kalır.' : ''), 'Sil', true))) return;
        r = [('Alt kategori silindi: ' + s1.name), function (dd) {
          dd.subcategories = dd.subcategories.filter(function (x) { return x.id !== s1.id; });
          dd.contents.forEach(function (x) { if (x.subcategory_id === s1.id) x.subcategory_id = null; });
        }];
      } else return;
      if (busy) return; busy = true;
      try { await GH.commit(r[0], r[1]); } catch (x) { busy = false; return toast(errMsg(x), 'bad'); }
      busy = false; toast('Kaydedildi.'); go('cats', true);
    };
  }
  function catForm(c) {
    modal('<h2>' + (c ? 'Kategoriyi düzenle' : 'Yeni ana kategori') + '</h2>' +
      '<label class="f"><span>Kategori adı (sitede başlık) <em>*</em></span><input type="text" id="cN" maxlength="60" value="' + esc(c ? c.name : '') + '" placeholder="Örn. MUSIC" data-focus></label>' +
      '<label class="f"><span>Türkçe adı</span><input type="text" id="cTr" maxlength="60" value="' + esc(c ? c.name_tr || '' : '') + '" placeholder="Örn. Müzik"></label>' +
      '<label class="f"><span>Sitede nerede görünsün?</span><select id="cCol">' + COLS.map(function (x) { return '<option value="' + x[0] + '"' + ((c ? c.archive_col || '' : '') === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select><small>Mevcut bir Archive koleksiyonunu seçerseniz içerikler onunla birlikte görünür.</small></label>' +
      '<label class="f"><span>Kapak görseli yoksa kullanılacak çizim</span><select id="cArt">' + ARTS.map(function (a) { return '<option value="' + a[0] + '"' + ((c ? c.art : 'book') === a[0] ? ' selected' : '') + '>' + esc(a[1]) + '</option>'; }).join('') + '</select></label>' +
      '<div class="mact"><button class="btn" data-no>Vazgeç</button><button class="btn lime" data-yes>Kaydet</button></div>');
    $('#mbox [data-no]').onclick = closeModal;
    $('#mbox [data-yes]').onclick = async function () {
      var name = $('#cN').value.trim(); if (!name) return toast('Kategori adı girin.', 'bad');
      var data = { name: name, name_tr: $('#cTr').value.trim() || null, archive_col: $('#cCol').value || null, art: $('#cArt').value }, r;
      this.disabled = true;
      var btn = this;
      try {
        if (c) await GH.commit('Kategori güncellendi: ' + name, function (dd) { var x = dd.categories.find(function (y) { return y.id === c.id; }); if (!x) throw new Error('Kategori bulunamadı.'); Object.assign(x, data); });
        else await GH.commit('Kategori eklendi: ' + name, function (dd) {
          var slug = slugify(name, 40), base = slug, k = 2; while (dd.categories.some(function (x) { return x.slug === slug; })) slug = base + '-' + (k++);
          dd.categories.push(Object.assign({ id: rid(), slug: slug, sort: (dd.categories.length + 1) * 10, created_at: nowIso() }, data));
        });
      } catch (x) { btn.disabled = false; return toast(errMsg(x), 'bad'); }
      closeModal(); toast('Kategori kaydedildi.'); go('cats', true);
    };
  }

  /* ---------- Yedek & Kullanım ---------- */
  async function vSys() {
    var info = null, tree = [];
    try { info = await GH.check(); await GH.load(); tree = await GH.listTree(GH.head.tree); } catch (e) { }
    var up = tree.filter(function (x) { return x.path.indexOf(UP + '/') === 0; });
    var upBytes = up.reduce(function (s, x) { return s + (x.size || 0); }, 0), big = up.reduce(function (s, x) { return Math.max(s, x.size || 0); }, 0);
    var C = GH.data.contents, pub = C.filter(function (x) { return x.status === 'published'; }).length;
    var repoUrl = 'https://github.com/' + CFG.owner + '/' + CFG.repo;
    $('#view').innerHTML = '<div class="ph"><div><h1>Yedek &amp; Kullanım</h1><p>Depo kullanımını izleyin, yedek alın ve gerekirse geri yükleyin.</p></div></div>' +
      '<div class="grid2"><div class="card"><h2>GitHub kullanımı</h2>' +
      (info ? meter('Depo boyutu (geçmiş dahil)', info.size * 1024, LIMIT.repo) + meter('Yüklenen dosyalar', upBytes, LIMIT.repo) + meter('En büyük dosya', big, LIMIT.file) +
        '<p class="hint">' + up.length + ' dosya · ' + C.length + ' içerik (' + pub + ' yayında)</p>' : '<p class="hint">Kullanım bilgisi alınamadı.</p>') +
      '<div class="note" style="margin-top:12px">GitHub Pages ücretsizdir. Sitenin 1 GB’ı ve ayda yaklaşık 100 GB trafiği geçmemesi önerilir. Hiç kullanmasanız da site ve panel kapanmaz.</div>' +
      '<div class="note" style="margin-top:10px">Her kayıt depoda bir değişiklik kaydı olarak saklanır. Silinen içeriklerin eski hâlleri <a href="' + esc(repoUrl) + '/commits/' + esc(CFG.branch || 'main') + '" target="_blank" rel="noopener">GitHub geçmişinde</a> durur.</div></div>' +

      '<div class="stack"><div class="card stack"><h2>Yedek al</h2><p class="hint">Tüm kategoriler, içerikler ve dosyalar tek bir ZIP dosyasına indirilir. Ayda en az bir kez ve büyük değişikliklerden önce yedek almanızı öneririm.</p>' +
      '<button class="btn lime big" id="bBk">Yedeği indir (ZIP)</button><div id="bkP" hidden><div class="hint" id="bkT"></div><div class="prog"><i id="bkB"></i></div></div></div>' +
      '<div class="card stack"><h2>Yedekten geri yükle</h2><p class="hint">Daha önce indirdiğiniz yedek ZIP dosyasını seçin (eski Supabase panelinin yedekleri de olur). Yedekteki içerikler geri yüklenir; aynı içerik varsa yedekteki hâliyle değiştirilir. Yedekte olmayan içerikler silinmez.</p>' +
      '<label class="btn big" style="position:relative">Yedek dosyası seç…<input type="file" id="rsIn" accept=".zip,application/zip" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><div id="rsP" hidden><div class="hint" id="rsT"></div><div class="prog"><i id="rsB"></i></div></div></div>' +
      '<div class="card stack"><h2>Bakım</h2><p class="hint">Hiçbir içeriğe bağlı olmayan yüklenmiş dosyaları bulur ve siler.</p><button class="btn" id="bOr">Sahipsiz dosyaları bul</button></div></div></div>';
    $('#bBk').onclick = backup;
    $('#rsIn').onchange = function () { var f = this.files[0]; this.value = ''; if (f) restore(f); };
    $('#bOr').onclick = orphans;
    $('#view').onclick = null;
  }
  function bar(p, t, x) { $('#' + p).hidden = t === null; if (t !== null) { $('#' + p.replace('P', 'T')).textContent = t; $('#' + p.replace('P', 'B')).style.width = Math.round((x || 0) * 100) + '%'; } }

  async function backup() {
    if (busy) return; busy = true; $('#bBk').disabled = true;
    try {
      bar('bkP', 'Veriler okunuyor…', 0);
      await GH.load();
      var a = { data: GH.data.categories }, b = { data: GH.data.subcategories }, c = { data: GH.data.contents };
      var paths = [];
      c.data.forEach(function (x) { if (x.cover_path) paths.push(x.cover_path); (x.files || []).forEach(function (f) { if (f.path && paths.indexOf(f.path) < 0) paths.push(f.path); }); });
      var entries = [{ name: 'vyctory-yedek.json', data: JSON.stringify({ format: 'vyctory-cms-yedek', version: 2, created_at: new Date().toISOString(), project: CFG.owner + '/' + CFG.repo, categories: a.data, subcategories: b.data, contents: c.data, files: paths }, null, 2) }];
      var missing = [];
      for (var i = 0; i < paths.length; i++) {
        bar('bkP', 'Dosyalar indiriliyor (' + (i + 1) + '/' + paths.length + ')…', i / Math.max(1, paths.length));
        try { entries.push({ name: 'files/' + paths[i], data: await GH.downloadBlob(paths[i]) }); }
        catch (x) { missing.push(paths[i]); }
      }
      bar('bkP', 'ZIP hazırlanıyor…', 1);
      var zip = await window.VYZip.write(entries), a2 = document.createElement('a');
      a2.href = URL.createObjectURL(zip); a2.download = 'vyctory-yedek-' + new Date().toISOString().slice(0, 10) + '.zip';
      document.body.appendChild(a2); a2.click(); setTimeout(function () { URL.revokeObjectURL(a2.href); a2.remove(); }, 4000);
      bar('bkP', 'Yedek hazır: ' + c.data.length + ' içerik, ' + (paths.length - missing.length) + ' dosya, ' + fsize(zip.size) + '.' + (missing.length ? ' Bulunamayan dosya: ' + missing.length : ''), 1);
      toast('Yedek indirildi. Dosyayı güvenli bir yerde (ör. Google Drive) saklayın.');
    } catch (e) { bar('bkP', null); toast('Yedek alınamadı: ' + errMsg(e), 'bad'); }
    busy = false; $('#bBk').disabled = false;
  }

  async function restore(file) {
    if (busy) return;
    var ents, J;
    try {
      ents = await window.VYZip.read(file);
      var je = ents.find(function (x) { return x.name === 'vyctory-yedek.json'; });
      if (!je) throw new Error('Bu ZIP bir VYCTORY yedeği değil (vyctory-yedek.json bulunamadı).');
      J = JSON.parse(new TextDecoder().decode(await je.read()));
      if (J.format !== 'vyctory-cms-yedek') throw new Error('Yedek biçimi tanınmadı.');
    } catch (e) { return toast(errMsg(e), 'bad'); }
    var fileEnts = ents.filter(function (x) { return x.name.indexOf('files/') === 0; });
    if (!(await confirmBox('Yedek geri yüklensin mi?', 'Yedek tarihi: <b>' + esc(fdate(J.created_at)) + '</b><br>' + J.categories.length + ' kategori, ' + J.subcategories.length + ' alt kategori, ' + J.contents.length + ' içerik, ' + fileEnts.length + ' dosya.<br><br>Aynı içerikler yedekteki hâliyle değiştirilecek. İşlem bitene kadar sayfayı kapatmayın.', 'Geri yükle', false))) return;
    busy = true;
    try {
      /* Eski (Supabase) yedeklerde dosya yolları "contents/..." biçimindedir: uploads/ altına taşınır */
      function np(p) { return p && p.indexOf(UP + '/') !== 0 ? UP + '/' + p : p; }
      var uploads = [], i;
      for (i = 0; i < fileEnts.length; i++) {
        var fe = fileEnts[i], path = np(fe.name.slice(6)), m = EXT[extOf(path)];
        bar('rsP', 'Dosyalar okunuyor (' + (i + 1) + '/' + fileEnts.length + ')…', 0.02 + 0.08 * i / Math.max(1, fileEnts.length));
        if (!m) continue;
        uploads.push({ path: path, blob: new Blob([await fe.read()], { type: m[0] }), label: path.split('/').pop() });
      }
      await GH.commit('Yedekten geri yüklendi (' + fdate(J.created_at) + ')', function (d) {
        var catMap = {}, subMap = {};
        J.categories.forEach(function (c) {
          var ex = d.categories.find(function (x) { return x.slug === c.slug; });
          var cd = { name: c.name, name_tr: c.name_tr || null, archive_col: c.archive_col || null, art: c.art || 'book', sort: c.sort || 100 };
          if (ex) { Object.assign(ex, cd); catMap[c.id] = ex.id; }
          else { d.categories.push(Object.assign({ id: c.id, slug: c.slug, created_at: c.created_at || nowIso() }, cd)); catMap[c.id] = c.id; }
        });
        J.subcategories.forEach(function (s) {
          var cid = catMap[s.category_id] || s.category_id, es = d.subcategories.find(function (x) { return x.category_id === cid && x.slug === s.slug; });
          if (es) { es.name = s.name; es.sort = s.sort; subMap[s.id] = es.id; }
          else { d.subcategories.push({ id: s.id, category_id: cid, slug: s.slug, name: s.name, sort: s.sort || 100, created_at: s.created_at || nowIso() }); subMap[s.id] = s.id; }
        });
        J.contents.forEach(function (src) {
          var x = JSON.parse(JSON.stringify(src)), same = d.contents.find(function (y) { return y.slug === x.slug; });
          x.category_id = catMap[x.category_id] || x.category_id; x.subcategory_id = x.subcategory_id ? (subMap[x.subcategory_id] || null) : null;
          x.cover_path = np(x.cover_path); x.files = (x.files || []).map(function (f) { return Object.assign({}, f, { path: np(f.path) }); });
          x.updated_at = nowIso();
          if (same) { delete x.id; delete x.created_at; Object.assign(same, x); }
          else { x.created_at = x.created_at || nowIso(); d.contents.push(x); }
        });
      }, uploads, [], function (t, p) { bar('rsP', t, 0.1 + 0.9 * p); });
      bar('rsP', 'Geri yükleme tamamlandı. Site birkaç dakika içinde güncellenir.', 1);
      toast('Yedek başarıyla geri yüklendi.');
    } catch (e) { bar('rsP', 'Geri yükleme yapılamadı: ' + errMsg(e) + ' Depoda hiçbir şey değişmedi; tekrar deneyebilirsiniz.', 0); toast('Geri yükleme hatası: ' + errMsg(e), 'bad'); }
    busy = false; loadCats();
  }

  async function orphans() {
    if (busy) return;
    var list;
    try {
      await GH.load();
      var used = {}; GH.data.contents.forEach(function (x) { filesOf(x).forEach(function (p) { used[p] = 1; }); });
      list = (await GH.listTree(GH.head.tree)).filter(function (o) { return o.path.indexOf(UP + '/') === 0 && !used[o.path] && !/(^|\/)\.gitkeep$/.test(o.path); });
    } catch (e) { return toast(errMsg(e), 'bad'); }
    if (!list.length) return toast('Sahipsiz dosya yok. Her şey düzenli.');
    var size = list.reduce(function (s, x) { return s + (+x.size || 0); }, 0);
    if (!(await confirmBox('Sahipsiz dosyalar', list.length + ' dosya (' + fsize(size) + ') hiçbir içeriğe bağlı değil. Silinsin mi?', 'Sil', true))) return;
    busy = true;
    try { await GH.commit('Sahipsiz dosyalar silindi (' + list.length + ')', null, [], list.map(function (x) { return x.path; })); }
    catch (e) { busy = false; return toast(errMsg(e), 'bad'); }
    busy = false;
    toast(list.length + ' sahipsiz dosya silindi.');
    go('sys', true);
  }

  init();
})();
