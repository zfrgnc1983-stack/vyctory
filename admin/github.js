/* VYCTORY CMS — GitHub deposu ile konuşan küçük katman (Supabase yerine).
   - İçerikler tek bir JSON dosyasında (data/cms.json), dosyalar uploads/ klasöründe durur.
   - Her kayıt tek bir GitHub "commit"idir: yeni dosyalar + güncel JSON + silinen dosyalar aynı anda yazılır.
     Bir adım başarısız olursa hiçbir şey değişmez (yarım kayıt kalmaz).
   - Erişim anahtarı (token) yalnızca tarayıcıda tutulur; bu dosyada ya da depoda hiçbir zaman yer almaz. */
(function (root) {
  'use strict';
  var API = 'https://api.github.com';

  function GitHubStore(opt) {
    this.owner = opt.owner; this.repo = opt.repo; this.branch = opt.branch || 'main';
    this.dataPath = opt.data || 'data/cms.json'; this.uploads = (opt.uploads || 'uploads').replace(/\/+$/, '');
    this.token = opt.token || '';
    this.data = null;      // son okunan içerik (categories, subcategories, contents)
    this.head = null;      // son okunan commit
  }

  function GhError(status, msg, body) { var e = new Error(msg); e.status = status; e.body = body; e.gh = true; return e; }

  GitHubStore.prototype.url = function (p) { return API + '/repos/' + this.owner + '/' + this.repo + p; };
  GitHubStore.prototype.req = async function (method, p, body, accept) {
    var h = { 'Accept': accept || 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (this.token) h.Authorization = 'Bearer ' + this.token;
    if (body !== undefined) h['Content-Type'] = 'application/json';
    var r;
    try { r = await fetch(p.indexOf('http') === 0 ? p : this.url(p), { method: method, headers: h, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' }); }
    catch (e) { throw GhError(0, 'Failed to fetch'); }
    if (!r.ok) {
      var j = null; try { j = await r.json(); } catch (e) { }
      throw GhError(r.status, (j && j.message) || ('HTTP ' + r.status), j);
    }
    if (accept === 'raw') return r;
    if (r.status === 204) return null;
    return r.json();
  };

  /* Anahtarı ve depoyu kontrol et */
  GitHubStore.prototype.check = async function () {
    var info = await this.req('GET', '');
    this.info = info;
    return info;
  };

  function b64ToBytes(b64) { var s = atob(String(b64).replace(/\s+/g, '')), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function utf8ToB64(str) { var u = new TextEncoder().encode(str), s = '', n = 0x8000; for (var i = 0; i < u.length; i += n) s += String.fromCharCode.apply(null, u.subarray(i, i + n)); return btoa(s); }
  function blobToB64(blob) {
    return new Promise(function (ok, fail) {
      var fr = new FileReader();
      fr.onload = function () { var s = String(fr.result); ok(s.slice(s.indexOf(',') + 1)); };
      fr.onerror = function () { fail(fr.error || new Error('Dosya okunamadı')); };
      fr.readAsDataURL(blob);
    });
  }
  GitHubStore.b64ToBytes = b64ToBytes; GitHubStore.utf8ToB64 = utf8ToB64;

  function emptyData() { return { format: 'vyctory-cms', version: 1, updated_at: null, categories: [], subcategories: [], contents: [] }; }

  /* Dalın en son commit'ini ve ağacını al */
  GitHubStore.prototype.headCommit = async function () {
    var ref = await this.req('GET', '/git/ref/heads/' + encodeURIComponent(this.branch));
    var c = await this.req('GET', '/git/commits/' + ref.object.sha);
    return { sha: c.sha, tree: c.tree.sha };
  };

  /* İçerik dosyasını belirli bir commit'te oku */
  GitHubStore.prototype.readData = async function (commitSha) {
    var r;
    try { r = await this.req('GET', '/contents/' + this.dataPath.split('/').map(encodeURIComponent).join('/') + '?ref=' + commitSha); }
    catch (e) { if (e.status === 404) return emptyData(); throw e; }
    var bytes;
    if (r.content && r.encoding === 'base64') bytes = b64ToBytes(r.content);
    else { var b = await this.req('GET', '/git/blobs/' + r.sha); bytes = b64ToBytes(b.content); }
    var J = JSON.parse(new TextDecoder().decode(bytes));
    var d = emptyData();
    ['categories', 'subcategories', 'contents'].forEach(function (k) { if (Array.isArray(J[k])) d[k] = J[k]; });
    d.updated_at = J.updated_at || null;
    return d;
  };

  GitHubStore.prototype.load = async function () {
    var h = await this.headCommit();
    this.data = await this.readData(h.sha);
    this.head = h;
    return this.data;
  };

  /* Bir blob (dosya) oluştur — ilerleme çubuğu için XMLHttpRequest */
  GitHubStore.prototype.createBlob = async function (blob, onp) {
    var b64 = await blobToB64(blob), self = this;
    var body = JSON.stringify({ content: b64, encoding: 'base64' });
    if (typeof XMLHttpRequest === 'undefined') {
      var r = await this.req('POST', '/git/blobs', { content: b64, encoding: 'base64' }); if (onp) onp(1); return r.sha;
    }
    return new Promise(function (ok, fail) {
      var x = new XMLHttpRequest();
      x.open('POST', self.url('/git/blobs'));
      x.setRequestHeader('Accept', 'application/vnd.github+json');
      x.setRequestHeader('X-GitHub-Api-Version', '2022-11-28');
      x.setRequestHeader('Authorization', 'Bearer ' + self.token);
      x.setRequestHeader('Content-Type', 'application/json');
      x.timeout = 30 * 60 * 1000;
      if (x.upload) x.upload.onprogress = function (e) { if (e.lengthComputable && onp) onp(e.loaded / e.total); };
      x.onload = function () {
        var j = null; try { j = JSON.parse(x.responseText); } catch (e) { }
        if (x.status >= 200 && x.status < 300 && j && j.sha) return ok(j.sha);
        fail(GhError(x.status, (j && j.message) || ('Yükleme başarısız (HTTP ' + x.status + ')'), j));
      };
      x.onerror = function () { fail(GhError(0, 'Failed to fetch')); };
      x.ontimeout = function () { fail(GhError(0, 'Yükleme zaman aşımına uğradı.')); };
      x.send(body);
    });
  };

  /* Depodaki tüm dosya yollarını listele (silme ve bakım için) */
  GitHubStore.prototype.listTree = async function (treeSha) {
    var t = await this.req('GET', '/git/trees/' + treeSha + '?recursive=1');
    return t.tree.filter(function (x) { return x.type === 'blob'; });
  };

  /* Değişikliği tek commit olarak kaydet.
     mutate(data) içerik verisini değiştirir (en güncel veri üzerinde çalışır; başka bir cihazdan
     yapılan son değişiklikler korunur). uploads: [{path, blob, label}], removes: [yol]. */
  GitHubStore.prototype.commit = async function (message, mutate, uploads, removes, onp) {
    uploads = uploads || []; removes = removes || [];
    var self = this, shas = [], total = uploads.reduce(function (s, u) { return s + u.blob.size; }, 0) || 1, done = 0;
    for (var i = 0; i < uploads.length; i++) {
      var u = uploads[i];
      if (onp) onp('Yükleniyor (' + (i + 1) + '/' + uploads.length + '): ' + (u.label || u.path), done / total);
      shas.push(await this.createBlob(u.blob, function (p) { if (onp) onp('Yükleniyor (' + (i + 1) + '/' + uploads.length + '): ' + (u.label || u.path), (done + p * u.blob.size) / total); }));
      done += u.blob.size;
    }
    for (var attempt = 0; attempt < 3; attempt++) {
      if (onp) onp('Kayıt kaydediliyor…', 1);
      var h = await this.headCommit();
      var data = await this.readData(h.sha);
      var result = mutate ? mutate(data) : undefined;
      data.updated_at = new Date().toISOString();
      var tree = uploads.map(function (u, k) { return { path: u.path, mode: '100644', type: 'blob', sha: shas[k] }; });
      tree.push({ path: this.dataPath, mode: '100644', type: 'blob', content: JSON.stringify(data, null, 1) + '\n' });
      if (removes.length) {
        var existing = {}; (await this.listTree(h.tree)).forEach(function (x) { existing[x.path] = 1; });
        var upl = {}; uploads.forEach(function (u) { upl[u.path] = 1; });
        removes.forEach(function (p) { if (p && existing[p] && !upl[p]) tree.push({ path: p, mode: '100644', type: 'blob', sha: null }); });
      }
      var nt = await this.req('POST', '/git/trees', { base_tree: h.tree, tree: tree });
      var nc = await this.req('POST', '/git/commits', { message: message, tree: nt.sha, parents: [h.sha] });
      try {
        await this.req('PATCH', '/git/refs/heads/' + encodeURIComponent(this.branch), { sha: nc.sha, force: false });
      } catch (e) {
        if (e.status === 422 && attempt < 2) continue;   // bu sırada başka bir kayıt yapıldı: en güncel hâl üzerine tekrar dene
        throw e;
      }
      self.data = data; self.head = { sha: nc.sha, tree: nt.sha };
      return result;
    }
  };

  /* Bir dosyayı indir (yedek ve önizleme için) */
  GitHubStore.prototype.downloadBlob = async function (path) {
    var h = { 'Accept': 'application/vnd.github.raw+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (this.token) h.Authorization = 'Bearer ' + this.token;
    var r;
    try { r = await fetch(this.url('/contents/' + path.split('/').map(encodeURIComponent).join('/') + '?ref=' + encodeURIComponent(this.head ? this.head.sha : this.branch)), { headers: h, cache: 'no-store' }); }
    catch (e) { throw GhError(0, 'Failed to fetch'); }
    if (!r.ok) throw GhError(r.status, 'HTTP ' + r.status);
    return r.blob();
  };

  root.GitHubStore = GitHubStore;
  if (typeof module !== 'undefined' && module.exports) module.exports = GitHubStore;
})(typeof window !== 'undefined' ? window : globalThis);
