/* VYCTORY Satranç — oyun arayüzü.
   "Satrançta stratejik düşünme" yazısının (#y-satranc-strateji) içine bilgisayara karşı oynanan bir satranç oyunu ekler.
   Kurallar: js/chess-core.js · Bilgisayar rakibi: js/chess-ai.js (arka planda çalışır). */
(function () {
  'use strict';
  var VY = window.VY = window.VY || {};
  var C = window.VYChess; if (!C) return;
  var ARTICLE = 'satranc-strateji', STORE = 'vy-chess', STATS = 'vy-chess-stats';
  var LEVELS = [['kolay', 'Kolay'], ['zor', 'Zor'], ['cok-zor', 'Çok zor']];
  var NAMES = { 1: 'piyon', 2: 'at', 3: 'fil', 4: 'kale', 5: 'vezir', 6: 'şah' };

  /* ---------- Taş çizimleri (VYCTORY'ye özel) ---------- */
  var BASE = '<path d="M24 80h52a5 5 0 0 1 5 5v5a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3v-5a5 5 0 0 1 5-5z"/>';
  var BAND = function (y) { return '<path d="M35 ' + y + 'h30a3 3 0 0 1 0 6H35a3 3 0 0 1 0-6z"/>'; };
  var SHAPES = {
    1: '<path d="M42 47h16c1 12 7 22 14 33H28c7-11 13-21 14-33z"/>' + BAND(41) + '<circle cx="50" cy="27" r="12.5"/>' + BASE,
    2: '<path d="M70 80c-3-12-1-23 3-33 4-10 3-21-4-28-5-5-12-7-18-7l-4-7-5 9c-8 4-14 11-18 19l-7 13c-2 4 0 8 4 9l6 1c3 1 6 0 8-2l8-6c2 5 0 10-4 15-5 6-9 11-10 17z"/>' +
       '<circle class="vpd" cx="45" cy="26" r="2.8"/><circle class="vpd" cx="22.5" cy="47" r="1.6"/><path class="vpl" d="M60 20c6 7 8 16 6 27"/>' + BASE,
    3: '<path d="M42 51h16c1 11 6 20 12 29H30c6-9 11-18 12-29z"/>' + BAND(45) + '<path d="M50 17c11 9 16 19 13 28H37c-3-9 2-19 13-28z"/><path class="vpl" d="M56 24l-9 12"/><circle cx="50" cy="12" r="5"/>' + BASE,
    4: '<path d="M36 40h28l3 40H33z"/><path d="M29 15h9v8h7v-8h10v8h7v-8h9v19H29z"/><path d="M33 34h34v6H33z"/>' + BASE,
    5: '<path d="M38 60h24c0 8 4 14 9 20H29c5-6 9-12 9-20z"/><path d="M25 30l6 10 6-18 7 16 6-19 6 19 7-16 6 18 6-10-9 24H34z"/>' + BAND(54) +
       '<circle cx="25" cy="28" r="4.5"/><circle cx="37" cy="20" r="4.5"/><circle cx="50" cy="16" r="5"/><circle cx="63" cy="20" r="4.5"/><circle cx="75" cy="28" r="4.5"/>' + BASE,
    6: '<path d="M38 60h24c0 8 4 14 9 20H29c5-6 9-12 9-20z"/><path d="M50 28c-14 0-23 8-20 19l4 7h32l4-7c3-11-6-19-20-19z"/>' + BAND(54) + '<path d="M46 4h8v7h7v8h-7v9h-8v-9h-7v-8h7z"/>' + BASE
  };
  function pieceSvg(pc) {
    if (!pc) return '';
    var black = pc & 8;
    return '<svg class="vp ' + (black ? 'vpb' : 'vpw') + '" viewBox="0 0 100 100" aria-hidden="true"><g>' + SHAPES[pc & 7] + '</g></svg>';
  }
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="vyChW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset=".55" stop-color="#ece6d4"/><stop offset="1" stop-color="#c9c1ab"/></linearGradient>' +
    '<linearGradient id="vyChB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4f57"/><stop offset=".5" stop-color="#25282d"/><stop offset="1" stop-color="#0d0e10"/></linearGradient></defs></svg>';

  /* ---------- Yardımcılar ---------- */
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- Oyun ---------- */
  function mount(root) {
    var host = root.querySelector('.post-im'); host = host && host.closest('.wrap');
    if (!host || root.querySelector('#vych')) return;
    var sec = document.createElement('section');
    sec.className = 'vych'; sec.id = 'vych'; sec.setAttribute('aria-label', 'Satranç oyunu');
    host.insertAdjacentElement('afterend', sec);
    var acts = root.querySelector('.acts');
    if (acts) { var jb = document.createElement('button'); jb.className = 'btn s vych-jump'; jb.type = 'button'; jb.innerHTML = '<span aria-hidden="true">♞</span> Satranç oyna'; jb.onclick = function () { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; acts.insertBefore(jb, acts.firstChild); }

    var saved = load(STORE, {});
    var S = {
      level: saved.level || 'kolay', user: saved.user === 8 ? 8 : 0, flip: false,
      moves: Array.isArray(saved.moves) ? saved.moves : [], g: null, sans: [],
      sel: -1, thinking: false, over: '', ovClosed: false, recorded: !!saved.recorded, hint: null, anim: null, req: 0, promo: null
    };
    function rebuild() {
      S.g = new C.Game(); S.sans = [];
      var ok = [];
      for (var i = 0; i < S.moves.length; i++) { var m = S.g.fromUci(S.moves[i]); if (!m) break; S.sans.push(S.g.san(m)); S.g.make(m); ok.push(S.moves[i]); }
      S.moves = ok; S.over = S.g.status(); if (S.over === 'playing') S.over = '';
    }
    function persist() { save(STORE, { level: S.level, user: S.user, moves: S.moves, recorded: S.recorded }); }
    rebuild();

    sec.innerHTML = DEFS + '<div class="wrap">' +
      '<div class="vych-head"><span class="vych-tag"><span aria-hidden="true">♞</span> OYNA</span><h2>VYCTORY Satranç</h2>' +
      '<p>Yazıda okuduklarını bilgisayara karşı dene. Seviyeni seç, taşı sürükle ya da önce taşa sonra gideceği kareye dokun.</p></div>' +
      '<div class="vych-grid"><div class="vych-left">' +
      '<div class="vych-pl" id="vyPTop"></div>' +
      '<div class="vych-bw"><div class="vych-board" id="vyBoard"></div><div class="vych-ov" id="vyOv" hidden></div></div>' +
      '<div class="vych-pl" id="vyPBot"></div></div>' +
      '<aside class="vych-side">' +
      '<div class="vych-status" id="vySt" role="status" aria-live="polite"></div>' +
      '<div class="vych-blk"><b>Seviye</b><div class="vych-seg" id="vyLv">' + LEVELS.map(function (l) { return '<button type="button" data-lv="' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="vych-blk"><b>Rengin</b><div class="vych-seg" id="vyCl"><button type="button" data-cl="0"><span class="vych-dot dw"></span>Beyaz</button><button type="button" data-cl="8"><span class="vych-dot db"></span>Siyah</button></div></div>' +
      '<div class="vych-btns"><button type="button" class="btn p" id="vyNew">Yeni oyun</button><button type="button" class="btn" id="vyUndo">↶ Geri al</button>' +
      '<button type="button" class="btn" id="vyHint">💡 İpucu</button><button type="button" class="btn" id="vyFlip">⇅ Tahtayı çevir</button></div>' +
      '<div class="vych-blk"><b>Hamleler</b><ol class="vych-moves" id="vyMv"></ol></div>' +
      '<div class="vych-blk vych-stats" id="vyStats"></div>' +
      '</aside></div></div>';

    var $ = function (id) { return sec.querySelector('#' + id); };
    var board = $('vyBoard'), worker = null, useSync = false;
    try { worker = new Worker('js/chess-ai.js'); worker.onmessage = onAi; worker.onerror = function (e) { e.preventDefault && e.preventDefault(); worker = null; useSync = true; if (S.thinking) askAi(); }; }
    catch (e) { useSync = true; }

    function whiteBottom() { return (S.user === 0) !== S.flip; }
    function squares() {
      var out = [], wb = whiteBottom();
      for (var row = 0; row < 8; row++) for (var col = 0; col < 8; col++) {
        var rank = wb ? 7 - row : row, file = wb ? col : 7 - col; out.push(rank * 16 + file);
      }
      return out;
    }
    function userTurn() { return !S.over && !S.thinking && S.g.turn === S.user && !S.promo; }
    function targets(from) {
      if (from < 0) return [];
      return S.g.legal().filter(function (m) { return C.from(m) === from; });
    }

    function render() {
      var g = S.g, b = g.b, last = S.moves.length ? S.moves[S.moves.length - 1] : '', lf = last ? C.sqOf(last.slice(0, 2)) : -1, lt = last ? C.sqOf(last.slice(2, 4)) : -1;
      var chk = !S.over || S.over === 'mate' ? (g.inCheck() ? g.kings[g.turn >> 3] : -1) : -1;
      var T = targets(S.sel), tset = {}; T.forEach(function (m) { tset[C.to(m)] = (C.flags(m) & 1) ? 2 : 1; });
      var sq = squares(), wb = whiteBottom(), html = '';
      for (var i = 0; i < 64; i++) {
        var s = sq[i], pc = b[s], light = ((s >> 4) + (s & 7)) & 1, r = i >> 3, c = i & 7, cls = 'vsq ' + (light ? 'vl' : 'vd');
        if (s === lf || s === lt) cls += ' last';
        if (s === S.sel) cls += ' sel';
        if (s === chk) cls += ' vchk';
        if (S.hint && (s === S.hint[0] || s === S.hint[1])) cls += ' hint';
        if (tset[s]) cls += tset[s] === 2 ? ' cap' : ' tgt';
        var lab = C.sqName(s) + (pc ? ', ' + (pc & 8 ? 'siyah ' : 'beyaz ') + NAMES[pc & 7] : '');
        html += '<button type="button" class="' + cls + '" data-sq="' + s + '" aria-label="' + lab + '">' +
          (c === 0 ? '<i class="vrk">' + ((s >> 4) + 1) + '</i>' : '') + (r === 7 ? '<i class="vfl">' + 'abcdefgh'[s & 7] + '</i>' : '') +
          pieceSvg(pc) + '</button>';
      }
      board.innerHTML = html;
      if (S.anim) {
        var a = S.anim; S.anim = null;
        var fromEl = board.querySelector('[data-sq="' + a[0] + '"]'), toEl = board.querySelector('[data-sq="' + a[1] + '"] .vp');
        if (fromEl && toEl) {
          var fr = fromEl.getBoundingClientRect(), tr = toEl.parentNode.getBoundingClientRect();
          toEl.style.transition = 'none'; toEl.style.transform = 'translate(' + (fr.left - tr.left) + 'px,' + (fr.top - tr.top) + 'px)';
          void toEl.offsetWidth; toEl.style.transition = ''; toEl.style.transform = '';
        }
      }
      side();
    }

    function captured(color) {
      var start = { 1: 8, 2: 2, 3: 2, 4: 2, 5: 1 }, have = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, b = S.g.b;
      for (var s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } var p = b[s]; if (p && (p & 8) === color && (p & 7) < 6) have[p & 7]++; }
      var out = [], val = 0, V = [0, 1, 3, 3, 5, 9];
      [5, 4, 3, 2, 1].forEach(function (t) { var n = Math.max(0, start[t] - have[t]); for (var k = 0; k < n; k++) out.push(t | color); val += n * V[t]; });
      return { list: out, val: val };
    }
    function playerBar(color, isUser) {
      var lost = captured(color ^ 8), mine = captured(color), adv = lost.val - mine.val;
      var name = isUser ? 'Sen' : 'Bilgisayar · ' + LEVELS.filter(function (l) { return l[0] === S.level; })[0][1];
      var turn = !S.over && S.g.turn === color;
      return '<span class="vych-who' + (turn ? ' von' : '') + '"><span class="vych-dot ' + (color ? 'db' : 'dw') + '"></span>' + esc(name) + (turn && !isUser && S.thinking ? ' <span class="vych-spin" aria-hidden="true"></span>' : '') + '</span>' +
        '<span class="vych-cap">' + lost.list.map(pieceSvg).join('') + (adv > 0 ? '<em>+' + adv + '</em>' : '') + '</span>';
    }
    function side() {
      var wb = whiteBottom(), topColor = wb ? 8 : 0, botColor = topColor ^ 8;
      $('vyPTop').innerHTML = playerBar(topColor, topColor === S.user);
      $('vyPBot').innerHTML = playerBar(botColor, botColor === S.user);
      var st = '', kind = '';
      if (S.over) {
        var won = S.over === 'mate' && S.g.turn !== S.user;
        st = S.over === 'mate' ? (won ? 'Şah mat! Kazandın 🎉' : 'Şah mat. Bu sefer bilgisayar kazandı.') :
          ({ stalemate: 'Pat — oyun berabere.', fifty: '50 hamle kuralı — berabere.', material: 'Mat edecek taş kalmadı — berabere.', repetition: 'Aynı pozisyon üç kez tekrarlandı — berabere.' })[S.over];
        kind = S.over === 'mate' ? (won ? 'win' : 'lose') : 'draw';
        var ov = $('vyOv'); ov.hidden = S.ovClosed;
        ov.innerHTML = '<div class="vych-res ' + kind + '"><b>' + st + '</b><div><button type="button" class="btn p" data-ov="new">Yeni oyun</button><button type="button" class="btn" data-ov="close">Tahtaya bak</button></div></div>';
      } else {
        $('vyOv').hidden = true;
        if (S.thinking) { st = '<span class="vych-spin"></span> Bilgisayar düşünüyor…'; kind = 'think'; }
        else if (S.g.turn === S.user) { st = S.g.inCheck() ? 'Şah! Şahını korumalısın.' : 'Sıra sende.'; kind = S.g.inCheck() ? 'vchk' : 'you'; }
      }
      var box = $('vySt'); box.className = 'vych-status ' + kind; box.innerHTML = st;
      Array.prototype.forEach.call(sec.querySelectorAll('[data-lv]'), function (x) { x.classList.toggle('von', x.dataset.lv === S.level); x.setAttribute('aria-pressed', x.dataset.lv === S.level); });
      Array.prototype.forEach.call(sec.querySelectorAll('[data-cl]'), function (x) { x.classList.toggle('von', +x.dataset.cl === S.user); x.setAttribute('aria-pressed', +x.dataset.cl === S.user); });
      $('vyUndo').disabled = !S.moves.length;
      $('vyHint').disabled = !userTurn();
      var mv = $('vyMv'), h = '';
      for (var i = 0; i < S.sans.length; i += 2) h += '<li><span>' + esc(S.sans[i]) + '</span><span>' + esc(S.sans[i + 1] || '') + '</span></li>';
      mv.innerHTML = h || '<li class="vych-empty">Henüz hamle yok.</li>'; mv.scrollTop = mv.scrollHeight;
      var stt = load(STATS, {});
      $('vyStats').innerHTML = '<b>Skorun</b><table><tr><th></th><th>Galibiyet</th><th>Beraberlik</th><th>Yenilgi</th></tr>' + LEVELS.map(function (l) { var x = stt[l[0]] || {}; return '<tr><td>' + l[1] + '</td><td>' + (x.w || 0) + '</td><td>' + (x.d || 0) + '</td><td>' + (x.l || 0) + '</td></tr>'; }).join('') + '</table>';
    }

    function finish() {
      var st = S.g.status();
      if (st === 'playing') { S.over = ''; return false; }
      S.over = st;
      if (!S.recorded) {
        var stt = load(STATS, {}), x = stt[S.level] = stt[S.level] || { w: 0, d: 0, l: 0 };
        if (st === 'mate') { if (S.g.turn !== S.user) x.w++; else x.l++; } else x.d++;
        save(STATS, stt); S.recorded = true;
      }
      return true;
    }
    function play(m, animate) {
      var from = C.from(m), to = C.to(m);
      S.sans.push(S.g.san(m)); S.moves.push(S.g.uci(m)); S.g.make(m);
      S.sel = -1; S.hint = null; S.anim = animate ? [from, to] : null;
      finish(); persist(); render();
      if (!S.over && S.g.turn !== S.user) { S.thinking = true; side(); setTimeout(askAi, 250); }
    }
    function askAi() {
      var id = ++S.req;
      if (worker && !useSync) worker.postMessage({ id: id, fen: C.START, moves: S.moves.slice(), level: S.level });
      else setTimeout(function () {
        var g = new C.Game(); S.moves.forEach(function (u) { g.move(u); });
        var r = C.think(g, S.level); onAi({ data: { id: id, uci: r && r.uci } });
      }, 30);
    }
    function onAi(e) {
      var d = e.data;
      if (d.hint) { if (d.id === S.req && d.uci && userTurn()) { S.hint = [C.sqOf(d.uci.slice(0, 2)), C.sqOf(d.uci.slice(2, 4))]; render(); setTimeout(function () { S.hint = null; if (document.body.contains(sec)) render(); }, 3000); } $('vyHint').textContent = '💡 İpucu'; return; }
      if (d.id !== S.req || !S.thinking) return;
      S.thinking = false;
      var m = d.uci && S.g.fromUci(d.uci);
      if (m) play(m, true); else { finish(); render(); }
    }
    function newGame(color) {
      S.req++; S.thinking = false; S.promo = null;
      if (color !== undefined) S.user = color;
      S.moves = []; S.recorded = false; S.ovClosed = false; S.sel = -1; S.hint = null; S.flip = false;
      rebuild(); persist(); render();
      if (S.g.turn !== S.user) { S.thinking = true; side(); setTimeout(askAi, 400); }
    }
    function undo() {
      if (!S.moves.length) return;
      S.req++; S.thinking = false; S.promo = null;
      S.moves.pop();
      while (S.moves.length && (S.moves.length % 2 === 0 ? 0 : 8) !== S.user) S.moves.pop();
      S.recorded = false; S.ovClosed = false; S.sel = -1; S.hint = null;
      rebuild(); persist(); render();
      if (!S.over && S.g.turn !== S.user) { S.thinking = true; side(); setTimeout(askAi, 300); }
    }

    /* Terfi seçimi */
    function tryMove(from, to) {
      var L = targets(from).filter(function (m) { return C.to(m) === to; });
      if (!L.length) return false;
      if (L.length === 1) { play(L[0], false); return true; }
      S.promo = L;
      var ov = $('vyOv'); ov.hidden = false;
      ov.innerHTML = '<div class="vych-res"><b>Piyonun neye dönüşsün?</b><div class="vych-promo">' + [5, 4, 3, 2].map(function (t) {
        return '<button type="button" data-pr="' + t + '" aria-label="' + NAMES[t] + '">' + pieceSvg(t | S.user) + '</button>';
      }).join('') + '</div></div>';
      render(); $('vyOv').hidden = false;
      return true;
    }

    /* ---------- Fare / dokunma ---------- */
    var drag = null, ghost = null, noClick = false;
    function sqAt(x, y) { var el = document.elementFromPoint(x, y); el = el && el.closest && el.closest('.vsq'); return el && board.contains(el) ? +el.dataset.sq : -1; }
    board.addEventListener('pointerdown', function (e) {
      var el = e.target.closest('.vsq'); if (!el || !userTurn() || e.button > 0) return;
      var s = +el.dataset.sq, pc = S.g.b[s];
      if (pc && (pc & 8) === S.user) drag = { sq: s, x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
    });
    board.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 6) return;
        drag.on = true; S.sel = drag.sq; S.hint = null; render();
        try { board.setPointerCapture(e.pointerId); } catch (x) { }
        var src = board.querySelector('[data-sq="' + drag.sq + '"] .vp'), size = board.getBoundingClientRect().width / 8;
        if (src) src.classList.add('lift');
        ghost = document.createElement('div'); ghost.className = 'vych-ghost'; ghost.style.width = ghost.style.height = size + 'px';
        ghost.innerHTML = pieceSvg(S.g.b[drag.sq]); document.body.appendChild(ghost);
      }
      e.preventDefault();
      var sz = parseFloat(ghost.style.width);
      ghost.style.transform = 'translate(' + (e.clientX - sz / 2) + 'px,' + (e.clientY - sz / 2) + 'px)';
    });
    function endDrag(e, cancel) {
      if (!drag) return;
      var d = drag; drag = null;
      if (!d.on) return;
      noClick = true; setTimeout(function () { noClick = false; }, 50);
      if (ghost) { ghost.remove(); ghost = null; }
      var to = cancel ? -1 : sqAt(e.clientX, e.clientY);
      if (to < 0 || to === d.sq || !tryMove(d.sq, to)) render();
    }
    board.addEventListener('pointerup', function (e) { endDrag(e, false); });
    board.addEventListener('pointercancel', function (e) { endDrag(e, true); });
    board.addEventListener('click', function (e) {
      if (noClick) return;
      var el = e.target.closest('.vsq'); if (!el || !userTurn()) return;
      var s = +el.dataset.sq, pc = S.g.b[s];
      if (S.sel >= 0 && tryMove(S.sel, s)) return;
      S.sel = pc && (pc & 8) === S.user && S.sel !== s ? s : -1; S.hint = null; render();
    });

    sec.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || board.contains(b)) return;
      if (b.dataset.lv) { S.level = b.dataset.lv; persist(); side(); }
      else if (b.dataset.cl !== undefined) { var c = +b.dataset.cl; if (c !== S.user) newGame(c); }
      else if (b.id === 'vyNew' || b.dataset.ov === 'new') newGame();
      else if (b.dataset.ov === 'close') { S.ovClosed = true; $('vyOv').hidden = true; }
      else if (b.id === 'vyUndo') undo();
      else if (b.id === 'vyFlip') { S.flip = !S.flip; render(); }
      else if (b.id === 'vyHint' && userTurn()) {
        b.textContent = '💡 Düşünüyor…'; var id = ++S.req;
        if (worker && !useSync) worker.postMessage({ id: id, fen: C.START, moves: S.moves.slice(), level: 'zor', hint: true });
        else setTimeout(function () { var g = new C.Game(); S.moves.forEach(function (u) { g.move(u); }); var r = C.think(g, 'zor'); onAi({ data: { id: id, uci: r && r.uci, hint: true } }); }, 30);
      } else if (b.dataset.pr && S.promo) {
        var t = +b.dataset.pr, m = S.promo.filter(function (x) { return C.promo(x) === t; })[0]; S.promo = null; $('vyOv').hidden = true; if (m) play(m, false);
      }
    });

    render();
    if (!S.over && S.g.turn !== S.user) { S.thinking = true; side(); setTimeout(askAi, 400); }

    /* Sayfadan çıkınca arka plan işçisini kapat */
    function cleanup() { if (!document.body.contains(sec)) { if (worker) worker.terminate(); worker = null; if (ghost) ghost.remove(); window.removeEventListener('hashchange', cleanup); } }
    window.addEventListener('hashchange', cleanup);
  }

  VY.ARTICLE_HOOKS = VY.ARTICLE_HOOKS || [];
  VY.ARTICLE_HOOKS.push(function (id, root) { if (id === ARTICLE) mount(root); });
})();
