/* VYCTORY CMS — Yönetim panelinde YAYINLANAN içerikleri The Archive'a ekler.
   - Ayarlar: js/cms-config.js
   - Supabase'e ulaşılamazsa site hiçbir şey olmamış gibi eski hâliyle çalışır.
   - Ziyaretçi her zaman "anonim" bağlanır: taslaklar veritabanı kuralları gereği gelmez.
   - Dosyalar gizli depodadır; yalnızca yayınlanmış içeriğin dosyaları için süreli bağlantı alınır. */
(function () {
  'use strict';
  var CFG = window.VY_CMS || {}, VY = window.VY;
  if (!VY || !VY.ARCHIVE) return;
  var MON = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  VY.ARC_SUBS = VY.ARC_SUBS || [];

  /* ---------- Kayıt dönüştürücü (panel önizlemesi de bunu kullanır) ---------- */
  function colFor(cat) {
    var C = VY.ARC_COLS, i;
    if (cat.archive_col) for (i = 0; i < C.length; i++) if (C[i].id === cat.archive_col) return C[i].id;
    var id = 'cms-' + cat.slug;
    for (i = 0; i < C.length; i++) if (C[i].id === id) return id;
    C.push({ id: id, name: cat.name, tr: cat.name_tr || cat.name, art: cat.art || 'book', cms: true });
    return id;
  }
  function dayLabel(d) { var p = String(d).split('-'); return (+p[2]) + ' ' + MON[+p[1] - 1] + ' ' + (+p[0]); }
  function toRecord(row, cat, sub, url) {
    var y = typeof row.year === 'number' ? row.year : (row.day ? +String(row.day).slice(0, 4) : null);
    var date = row.date_label || (row.day ? dayLabel(row.day) : (y !== null ? (y < 0 ? 'MÖ ' + (-y) : String(y)) : ''));
    var colId = colFor(cat);
    if (sub && !VY.ARC_SUBS.some(function (s) { return s.id === sub.id; })) VY.ARC_SUBS.push({ id: sub.id, col: colId, name: sub.name, sort: sub.sort || 0 });
    if (VY.ARC_TYPES.indexOf(row.content_type) < 0) VY.ARC_TYPES.push(row.content_type);
    return {
      id: 'c-' + row.slug, cms: true, col: colId, sub: sub ? sub.name : '', subId: sub ? sub.id : '',
      type: row.content_type || 'Fotoğraf', t: row.title, d: row.summary || '', date: date, y: y,
      day: row.day || null, by: '', lvl: '', art: cat.art || 'book',
      cover: row.cover_path ? url(row.cover_path) : '',
      files: (row.files || []).map(function (f) { return { url: url(f.path), name: f.name, mime: f.mime, size: f.size, original: !!f.original }; }),
      sum: String(row.body || '').split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean),
      story: '', impact: '', orig: null, refs: [], rel: [],
      source: row.source_url && /^https?:\/\//i.test(row.source_url) ? row.source_url : '',
      rights: row.rights || '', tags: row.tags || []
    };
  }
  VY.cmsToRecord = toRecord;

  function onArchiveRoute() { return /^(arsiv$|kayit-)/.test(location.hash.slice(1)); }
  function rerender() {
    if (!onArchiveRoute()) return;
    var y = window.scrollY;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    if (location.hash === '#arsiv') window.scrollTo(0, y);
  }

  /* ---------- Panelden açılan önizleme (#kayit-onizleme) ---------- */
  try {
    var pv = location.hash === '#kayit-onizleme' && JSON.parse(localStorage.getItem('vy-cms-preview') || 'null');
    if (pv && pv.row && pv.cat) {
      var rec = toRecord(pv.row, pv.cat, pv.sub, function (p) { return (pv.urls || {})[p] || ''; });
      rec.id = 'onizleme'; rec.hidden = true;
      VY.ARCHIVE.push(rec);
      if (VY.archiveRefresh) VY.archiveRefresh();
    }
  } catch (e) { console.warn('VYCTORY önizleme okunamadı', e); }

  /* ---------- Yayınlanmış içerikleri yükle ---------- */
  if (!CFG.url || !CFG.key) return;                         // henüz kurulmadı: site eskisi gibi
  if (/^sb_secret_/.test(CFG.key) || /service_role/.test(atobSafe(String(CFG.key).split('.')[1]))) {
    console.error('VYCTORY: cms-config.js içinde GİZLİ anahtar var! Hemen silin ve Supabase panelinden anahtarı yenileyin.');
    return;
  }
  function atobSafe(s) { try { return atob(String(s || '').replace(/-/g, '+').replace(/_/g, '/')); } catch (e) { return ''; } }

  /* Supabase kütüphanesi sitenin açılmasını geciktirmesin diye sonradan yüklenir */
  var LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
  var LIB_SRI = 'sha256-Qdi7c0qBLEG4dqVb60EP6Be185EO/6LAyuUZnv3R5HQ=';
  VY.cmsLoadLib = function () {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (ok, fail) {
      var s = document.createElement('script'); s.src = LIB; s.integrity = LIB_SRI; s.crossOrigin = 'anonymous'; s.async = true;
      s.onload = ok; s.onerror = function () { fail(new Error('Supabase kütüphanesi yüklenemedi')); };
      document.head.appendChild(s);
    });
  };
  VY.cmsLoadLib().then(start).catch(function (e) { console.warn('VYCTORY: ' + e.message + '; yalnızca sabit arşiv gösteriliyor.'); });

  function start() {
  var sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  var bucket = CFG.bucket || 'vyctory';
  function timeout(ms) { return new Promise(function (_, rej) { setTimeout(function () { rej(new Error('zaman aşımı')); }, ms); }); }

  Promise.race([Promise.all([
    sb.from('categories').select('id,slug,name,name_tr,archive_col,art,sort').order('sort'),
    sb.from('subcategories').select('id,category_id,slug,name,sort').order('sort'),
    sb.from('contents').select('id,slug,title,summary,body,category_id,subcategory_id,content_type,date_label,year,day,cover_path,files,source_url,rights,tags,published_at')
      .eq('status', 'published').order('published_at', { ascending: false }).limit(1000)
  ]), timeout(10000)]).then(function (res) {
    for (var i = 0; i < 3; i++) if (res[i].error) throw res[i].error;
    var cats = res[0].data, subs = res[1].data, rows = res[2].data;
    if (!rows.length) return;
    var paths = [];
    rows.forEach(function (r) { if (r.cover_path) paths.push(r.cover_path); (r.files || []).forEach(function (f) { if (f.path) paths.push(f.path); }); });
    var signing = paths.length ? sb.storage.from(bucket).createSignedUrls(paths, 6 * 3600) : Promise.resolve({ data: [] });
    return signing.then(function (sres) {
      var map = {};
      (sres.data || []).forEach(function (x) { if (x && x.signedUrl && !x.error) map[x.path] = x.signedUrl; });
      var catById = {}, subById = {};
      cats.forEach(function (c) { catById[c.id] = c; }); subs.forEach(function (s) { subById[s.id] = s; });
      rows.forEach(function (r) {
        var cat = catById[r.category_id]; if (!cat) return;
        if (VY.ARCHIVE.some(function (x) { return x.id === 'c-' + r.slug; })) return;
        VY.ARCHIVE.push(toRecord(r, cat, subById[r.subcategory_id], function (p) { return map[p] || ''; }));
      });
      VY.ARC_SUBS.sort(function (a, b) { return a.sort - b.sort; });
      if (VY.archiveRefresh) VY.archiveRefresh();
      rerender();
    });
  }).catch(function (e) { console.warn('VYCTORY CMS içerikleri yüklenemedi; sabit arşiv gösteriliyor.', e && e.message || e); });
  }
})();
