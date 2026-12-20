/* VYCTORY CMS — Yönetim panelinde YAYINLANAN içerikleri The Archive'a ekler.
   - İçerikler: data/cms.json (yönetim paneli GitHub'a kaydeder). Ayarlar: js/cms-config.js
   - Dosya okunamazsa site hiçbir şey olmamış gibi eski hâliyle çalışır.
   - Sitede yalnızca "published" durumundaki içerikler gösterilir; taslaklar gösterilmez. */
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

  /* ---------- Yayınlanmış içerikleri yükle (data/cms.json) ---------- */
  var DATA = CFG.data || 'data/cms.json';
  function fileUrl(p) { return String(p || '').split('/').map(encodeURIComponent).join('/'); }
  function timeout(ms) { return new Promise(function (_, rej) { setTimeout(function () { rej(new Error('zaman aşımı')); }, ms); }); }
  /* Dakikada bir değişen ek: yeni kaydedilen içerik önbelleğe takılmadan gelsin */
  var v = Math.floor(Date.now() / 60000);
  Promise.race([fetch(DATA + '?v=' + v, { cache: 'no-cache' }), timeout(10000)]).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (J) {
    var cats = J.categories || [], subs = J.subcategories || [];
    var rows = (J.contents || []).filter(function (r) { return r.status === 'published'; });
    if (!rows.length) return;
    rows.sort(function (a, b) { return String(b.published_at || '').localeCompare(String(a.published_at || '')); });
    var catById = {}, subById = {};
    cats.forEach(function (c) { catById[c.id] = c; }); subs.forEach(function (s) { subById[s.id] = s; });
    rows.forEach(function (r) {
      var cat = catById[r.category_id]; if (!cat) return;
      if (VY.ARCHIVE.some(function (x) { return x.id === 'c-' + r.slug; })) return;
      VY.ARCHIVE.push(toRecord(r, cat, subById[r.subcategory_id], fileUrl));
    });
    VY.ARC_SUBS.sort(function (a, b) { return a.sort - b.sort; });
    if (VY.archiveRefresh) VY.archiveRefresh();
    rerender();
  }).catch(function (e) { console.warn('VYCTORY CMS içerikleri yüklenemedi; sabit arşiv gösteriliyor.', e && e.message || e); });
})();
