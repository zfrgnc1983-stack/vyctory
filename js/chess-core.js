/* VYCTORY Satranç — kurallar ve bilgisayar rakibi.
   Hem sayfada hem de arka plan işçisinde (js/chess-ai.js) çalışır.
   Tahta gösterimi: 0x88. Kare = sıra*16 + sütun (a1 = 0, h8 = 0x77).
   Taşlar: 1 piyon, 2 at, 3 fil, 4 kale, 5 vezir, 6 şah; siyah taşlara +8. */
(function (G) {
  'use strict';
  var P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6, BL = 8;
  var ND = [-33, -31, -18, -14, 14, 18, 31, 33], BD = [-17, -15, 15, 17], RD = [-16, -1, 1, 16], KD = [-17, -16, -15, -1, 1, 15, 16, 17];
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var VAL = [0, 100, 320, 330, 500, 900, 0];
  var FL_CAP = 1, FL_EP = 2, FL_CASTLE = 4, FL_DOUBLE = 8;

  /* Zobrist anahtarları (tekrar ve hafıza tablosu için) */
  var seed = 0x2545F491;
  function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed >>> 0; }
  var ZP = new Uint32Array(16 * 128 * 2), ZC = new Uint32Array(16 * 2), ZE = new Uint32Array(128 * 2), ZS0 = rnd(), ZS1 = rnd(), i;
  for (i = 0; i < ZP.length; i++) ZP[i] = rnd();
  for (i = 0; i < ZC.length; i++) ZC[i] = rnd();
  for (i = 0; i < ZE.length; i++) ZE[i] = rnd();

  var CR = new Int8Array(128); for (i = 0; i < 128; i++) CR[i] = 15;
  CR[0] = 15 & ~2; CR[4] = 15 & ~3; CR[7] = 15 & ~1; CR[0x70] = 15 & ~8; CR[0x74] = 15 & ~12; CR[0x77] = 15 & ~4;

  function sqName(s) { return 'abcdefgh'[s & 7] + ((s >> 4) + 1); }
  function sqOf(n) { return (n.charCodeAt(1) - 49) * 16 + (n.charCodeAt(0) - 97); }
  function mv(from, to, promo, fl) { return from | (to << 7) | (promo << 14) | (fl << 18); }
  function mFrom(m) { return m & 127; }
  function mTo(m) { return (m >> 7) & 127; }
  function mPromo(m) { return (m >> 14) & 7; }
  function mFlags(m) { return m >> 18; }

  function Game(fen) { this.b = new Int8Array(128); this.load(fen || START); }
  var GP = Game.prototype;

  GP.load = function (fen) {
    var f = fen.trim().split(/\s+/), b = this.b, r = 7, c = 0, ch, map = { p: P, n: N, b: B, r: R, q: Q, k: K };
    b.fill(0); this.kings = [-1, -1];
    for (var k = 0; k < f[0].length; k++) {
      ch = f[0][k];
      if (ch === '/') { r--; c = 0; } else if (ch >= '1' && ch <= '8') c += +ch;
      else { var lo = ch.toLowerCase(), pc = map[lo] | (ch === lo ? BL : 0), s = r * 16 + c; b[s] = pc; if ((pc & 7) === K) this.kings[pc >> 3] = s; c++; }
    }
    this.turn = f[1] === 'b' ? BL : 0;
    this.castle = 0; var cs = f[2] || '-';
    if (cs.indexOf('K') > -1) this.castle |= 1; if (cs.indexOf('Q') > -1) this.castle |= 2;
    if (cs.indexOf('k') > -1) this.castle |= 4; if (cs.indexOf('q') > -1) this.castle |= 8;
    this.ep = f[3] && f[3] !== '-' ? sqOf(f[3]) : -1;
    this.half = +(f[4] || 0); this.full = +(f[5] || 1);
    this.stack = []; this.rehash(); this.hl = [this.lo]; this.hh = [this.hi];
  };
  GP.rehash = function () {
    var lo = 0, hi = 0, b = this.b;
    for (var s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } if (b[s]) { lo ^= ZP[(b[s] * 128 + s) * 2]; hi ^= ZP[(b[s] * 128 + s) * 2 + 1]; } }
    lo ^= ZC[this.castle * 2]; hi ^= ZC[this.castle * 2 + 1];
    if (this.ep >= 0) { lo ^= ZE[this.ep * 2]; hi ^= ZE[this.ep * 2 + 1]; }
    if (this.turn) { lo ^= ZS0; hi ^= ZS1; }
    this.lo = lo >>> 0; this.hi = hi >>> 0;
  };
  GP.fen = function () {
    var out = '', b = this.b, ch = ' PNBRQK  pnbrqk';
    for (var r = 7; r >= 0; r--) {
      var e = 0;
      for (var c = 0; c < 8; c++) { var pc = b[r * 16 + c]; if (!pc) e++; else { if (e) { out += e; e = 0; } out += ch[pc]; } }
      if (e) out += e; if (r) out += '/';
    }
    var cs = (this.castle & 1 ? 'K' : '') + (this.castle & 2 ? 'Q' : '') + (this.castle & 4 ? 'k' : '') + (this.castle & 8 ? 'q' : '');
    return out + ' ' + (this.turn ? 'b' : 'w') + ' ' + (cs || '-') + ' ' + (this.ep >= 0 ? sqName(this.ep) : '-') + ' ' + this.half + ' ' + this.full;
  };

  GP.attacked = function (sq, by) {
    var b = this.b, t, d, k, x;
    if (by === 0) { t = sq - 15; if (!(t & 0x88) && b[t] === P) return true; t = sq - 17; if (!(t & 0x88) && b[t] === P) return true; }
    else { t = sq + 15; if (!(t & 0x88) && b[t] === (P | BL)) return true; t = sq + 17; if (!(t & 0x88) && b[t] === (P | BL)) return true; }
    for (k = 0; k < 8; k++) { t = sq + ND[k]; if (!(t & 0x88) && b[t] === (N | by)) return true; }
    for (k = 0; k < 8; k++) { t = sq + KD[k]; if (!(t & 0x88) && b[t] === (K | by)) return true; }
    for (k = 0; k < 4; k++) {
      d = BD[k]; t = sq + d;
      while (!(t & 0x88)) { x = b[t]; if (x) { if (x === (B | by) || x === (Q | by)) return true; break; } t += d; }
      d = RD[k]; t = sq + d;
      while (!(t & 0x88)) { x = b[t]; if (x) { if (x === (R | by) || x === (Q | by)) return true; break; } t += d; }
    }
    return false;
  };
  GP.inCheck = function (side) { if (side === undefined) side = this.turn; return this.attacked(this.kings[side >> 3], side ^ BL); };

  /* Sözde-yasal hamleler (şahı açıkta bırakanlar make() içinde elenir) */
  GP.gen = function (capsOnly) {
    var b = this.b, us = this.turn, them = us ^ BL, out = [], s, pc, t, to, d, x, k, dirs;
    for (s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      pc = b[s]; if (!pc || (pc & BL) !== us) continue; t = pc & 7;
      if (t === P) {
        var dir = us ? -16 : 16, startR = us ? 6 : 1, promR = us ? 0 : 7;
        to = s + dir;
        if (!(to & 0x88) && !b[to]) {
          if ((to >> 4) === promR) { out.push(mv(s, to, Q, 0), mv(s, to, N, 0), mv(s, to, R, 0), mv(s, to, B, 0)); }
          else if (!capsOnly) { out.push(mv(s, to, 0, 0)); if ((s >> 4) === startR && !b[to + dir]) out.push(mv(s, to + dir, 0, FL_DOUBLE)); }
        }
        for (k = 0; k < 2; k++) {
          to = s + (us ? (k ? -17 : -15) : (k ? 17 : 15)); if (to & 0x88) continue;
          x = b[to];
          if (x && (x & BL) === them) {
            if ((to >> 4) === promR) out.push(mv(s, to, Q, FL_CAP), mv(s, to, N, FL_CAP), mv(s, to, R, FL_CAP), mv(s, to, B, FL_CAP));
            else out.push(mv(s, to, 0, FL_CAP));
          } else if (to === this.ep) out.push(mv(s, to, 0, FL_CAP | FL_EP));
        }
      } else if (t === N || t === K) {
        dirs = t === N ? ND : KD;
        for (k = 0; k < 8; k++) {
          to = s + dirs[k]; if (to & 0x88) continue; x = b[to];
          if (!x) { if (!capsOnly) out.push(mv(s, to, 0, 0)); } else if ((x & BL) === them) out.push(mv(s, to, 0, FL_CAP));
        }
        if (t === K && !capsOnly) {
          var base = us ? 0x70 : 0, ks = us ? 4 : 1, qs = us ? 8 : 2;
          if (s === base + 4 && (this.castle & (ks | qs)) && !this.attacked(s, them)) {
            if ((this.castle & ks) && !b[base + 5] && !b[base + 6] && b[base + 7] === (R | us) && !this.attacked(base + 5, them) && !this.attacked(base + 6, them)) out.push(mv(s, base + 6, 0, FL_CASTLE));
            if ((this.castle & qs) && !b[base + 3] && !b[base + 2] && !b[base + 1] && b[base] === (R | us) && !this.attacked(base + 3, them) && !this.attacked(base + 2, them)) out.push(mv(s, base + 2, 0, FL_CASTLE));
          }
        }
      } else {
        dirs = t === B ? BD : t === R ? RD : KD;
        for (k = 0; k < dirs.length; k++) {
          d = dirs[k]; to = s + d;
          while (!(to & 0x88)) {
            x = b[to];
            if (!x) { if (!capsOnly) out.push(mv(s, to, 0, 0)); }
            else { if ((x & BL) === them) out.push(mv(s, to, 0, FL_CAP)); break; }
            to += d;
          }
        }
      }
    }
    return out;
  };

  function zx(g, pc, sq) { var i = (pc * 128 + sq) * 2; g.lo ^= ZP[i]; g.hi ^= ZP[i + 1]; }
  GP.make = function (m) {
    var from = m & 127, to = (m >> 7) & 127, promo = (m >> 14) & 7, fl = m >> 18, b = this.b, pc = b[from], cap = b[to], us = this.turn;
    this.stack.push([m, cap, this.castle, this.ep, this.half, this.lo, this.hi, this.full]);
    zx(this, pc, from); if (cap) zx(this, cap, to);
    if (fl & FL_EP) { var cs = us ? to + 16 : to - 16; zx(this, b[cs], cs); b[cs] = 0; }
    b[from] = 0; b[to] = promo ? (promo | us) : pc; zx(this, b[to], to);
    if (fl & FL_CASTLE) {
      var rf = to > from ? from + 3 : from - 4, rt = to > from ? from + 1 : from - 1;
      zx(this, b[rf], rf); b[rt] = b[rf]; b[rf] = 0; zx(this, b[rt], rt);
    }
    if ((pc & 7) === K) this.kings[us >> 3] = to;
    this.lo ^= ZC[this.castle * 2]; this.hi ^= ZC[this.castle * 2 + 1];
    if (this.ep >= 0) { this.lo ^= ZE[this.ep * 2]; this.hi ^= ZE[this.ep * 2 + 1]; }
    this.castle &= CR[from] & CR[to];
    this.ep = (fl & FL_DOUBLE) ? (from + to) >> 1 : -1;
    this.lo ^= ZC[this.castle * 2]; this.hi ^= ZC[this.castle * 2 + 1];
    if (this.ep >= 0) { this.lo ^= ZE[this.ep * 2]; this.hi ^= ZE[this.ep * 2 + 1]; }
    this.half = ((pc & 7) === P || cap || (fl & FL_EP)) ? 0 : this.half + 1;
    if (us) this.full++;
    this.turn ^= BL; this.lo ^= ZS0; this.hi ^= ZS1; this.lo >>>= 0; this.hi >>>= 0;
    this.hl.push(this.lo); this.hh.push(this.hi);
    if (this.attacked(this.kings[us >> 3], this.turn)) { this.unmake(); return false; }
    return true;
  };
  GP.unmake = function () {
    var s = this.stack.pop(), m = s[0], from = m & 127, to = (m >> 7) & 127, promo = (m >> 14) & 7, fl = m >> 18, b = this.b;
    this.turn ^= BL; var us = this.turn, pc = promo ? (P | us) : b[to];
    b[from] = pc; b[to] = s[1];
    if (fl & FL_EP) b[us ? to + 16 : to - 16] = P | (us ^ BL);
    if (fl & FL_CASTLE) {
      var rf = to > from ? from + 3 : from - 4, rt = to > from ? from + 1 : from - 1;
      b[rf] = b[rt]; b[rt] = 0;
    }
    if ((pc & 7) === K) this.kings[us >> 3] = from;
    this.castle = s[2]; this.ep = s[3]; this.half = s[4]; this.lo = s[5]; this.hi = s[6]; this.full = s[7];
    this.hl.pop(); this.hh.pop();
  };
  GP.legal = function () {
    var ps = this.gen(false), out = [];
    for (var k = 0; k < ps.length; k++) if (this.make(ps[k])) { this.unmake(); out.push(ps[k]); }
    return out;
  };
  GP.repeats = function () {
    var n = 0, L = this.hl.length, lo = this.lo, hi = this.hi, stop = Math.max(0, L - 1 - this.half);
    for (var k = L - 3; k >= stop; k -= 2) if (this.hl[k] === lo && this.hh[k] === hi) n++;
    return n;
  };
  GP.insufficient = function () {
    var b = this.b, minors = [], s, t;
    for (s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      t = b[s] & 7; if (!t || t === K) continue;
      if (t === P || t === R || t === Q) return false;
      minors.push([t, b[s] & BL, ((s >> 4) + (s & 7)) & 1]);
    }
    if (minors.length <= 1) return true;
    if (minors.length === 2 && minors[0][0] === B && minors[1][0] === B && minors[0][1] !== minors[1][1] && minors[0][2] === minors[1][2]) return true;
    return false;
  };
  /* Oyunun durumu: playing | mate | stalemate | fifty | material | repetition */
  GP.status = function () {
    if (!this.legal().length) return this.inCheck() ? 'mate' : 'stalemate';
    if (this.half >= 100) return 'fifty';
    if (this.insufficient()) return 'material';
    if (this.repeats() >= 2) return 'repetition';
    return 'playing';
  };

  /* Notasyon */
  var LET = ' PNBRQK', TR = { 2: 'A', 3: 'F', 4: 'K', 5: 'V', 6: 'Ş' };
  GP.uci = function (m) { return sqName(mFrom(m)) + sqName(mTo(m)) + (mPromo(m) ? ' pnbrqk'[mPromo(m)] : ''); };
  GP.fromUci = function (u) {
    var L = this.legal();
    for (var k = 0; k < L.length; k++) if (this.uci(L[k]) === u || (u.length === 4 && this.uci(L[k]) === u + 'q')) return L[k];
    return 0;
  };
  GP.san = function (m) {
    var from = mFrom(m), to = mTo(m), pc = this.b[from], t = pc & 7, fl = mFlags(m), s = '';
    if (fl & FL_CASTLE) s = to > from ? 'O-O' : 'O-O-O';
    else {
      if (t === P) { if (fl & FL_CAP) s = 'abcdefgh'[from & 7] + 'x'; s += sqName(to); if (mPromo(m)) s += '=' + TR[mPromo(m)]; }
      else {
        s = TR[t];
        var L = this.legal(), sameF = false, sameR = false, amb = false;
        for (var k = 0; k < L.length; k++) {
          var o = L[k]; if (o === m || mTo(o) !== to || this.b[mFrom(o)] !== pc) continue;
          amb = true; if ((mFrom(o) & 7) === (from & 7)) sameF = true; if ((mFrom(o) >> 4) === (from >> 4)) sameR = true;
        }
        if (amb) s += !sameF ? 'abcdefgh'[from & 7] : !sameR ? ((from >> 4) + 1) : sqName(from);
        if (fl & FL_CAP) s += 'x'; s += sqName(to);
      }
    }
    this.make(m);
    if (this.inCheck()) s += this.legal().length ? '+' : '#';
    this.unmake();
    return s;
  };
  GP.move = function (u) { var m = typeof u === 'number' ? u : this.fromUci(u); if (!m || !this.make(m)) return 0; return m; };

  /* ---------------- Değerlendirme ---------------- */
  var PST = {}, raw = {
    1: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    2: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    3: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    4: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    5: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    6: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    7: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
  };
  /* PST[parça][renk][kare0x88] — beyaz için tablo ters çevrilir */
  for (var pt = 1; pt <= 7; pt++) {
    PST[pt] = [new Int16Array(128), new Int16Array(128)];
    for (var s2 = 0; s2 < 128; s2++) { if (s2 & 0x88) continue; var r2 = s2 >> 4, c2 = s2 & 7; PST[pt][0][s2] = raw[pt][(7 - r2) * 8 + c2]; PST[pt][1][s2] = raw[pt][r2 * 8 + c2]; }
  }
  GP.evaluate = function () {
    var b = this.b, mg = 0, phase = 0, bish = [0, 0], s, pc, t, c, sg, wk = 0, bk = 0;
    for (s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      pc = b[s]; if (!pc) continue; t = pc & 7; c = pc >> 3; sg = c ? -1 : 1;
      if (t === K) { if (c) bk = s; else wk = s; continue; }
      mg += sg * (VAL[t] + PST[t][c][s]);
      if (t === N || t === B) phase += 1; else if (t === R) phase += 2; else if (t === Q) phase += 4;
      if (t === B) bish[c]++;
    }
    if (phase > 24) phase = 24;
    var kw = (PST[6][0][wk] * phase + PST[7][0][wk] * (24 - phase)) / 24, kb = (PST[6][1][bk] * phase + PST[7][1][bk] * (24 - phase)) / 24;
    var sc = mg + kw - kb + (bish[0] >= 2 ? 30 : 0) - (bish[1] >= 2 ? 30 : 0);
    return this.turn ? -sc : sc;
  };

  /* ---------------- Arama ---------------- */
  var MATE = 100000, INF = 1000000, ABORT = {};
  var TT_SIZE = 1 << 18, TT_MASK = TT_SIZE - 1;
  function Search(g) {
    this.g = g; this.nodes = 0; this.deadline = Infinity;
    this.tLo = new Uint32Array(TT_SIZE); this.tHi = new Uint32Array(TT_SIZE); this.tMove = new Int32Array(TT_SIZE);
    this.tScore = new Int32Array(TT_SIZE); this.tDepth = new Int8Array(TT_SIZE); this.tFlag = new Int8Array(TT_SIZE);
    this.killers = []; this.hist = new Int32Array(16 * 128);
  }
  var SP = Search.prototype;
  SP.order = function (moves, ttm, ply) {
    var g = this.g, b = g.b, sc = new Array(moves.length), k1 = this.killers[ply * 2], k2 = this.killers[ply * 2 + 1];
    for (var k = 0; k < moves.length; k++) {
      var m = moves[k], v = 0;
      if (m === ttm) v = 1e7;
      else if (mFlags(m) & FL_CAP) v = 1e6 + 10 * VAL[(b[mTo(m)] & 7) || P] - VAL[b[mFrom(m)] & 7];
      else if (mPromo(m)) v = 9e5;
      else if (m === k1) v = 8e5; else if (m === k2) v = 7e5;
      else v = this.hist[b[mFrom(m)] * 128 + mTo(m)];
      sc[k] = v;
    }
    var idx = moves.map(function (_, i) { return i; }).sort(function (a, c) { return sc[c] - sc[a]; });
    return idx.map(function (i) { return moves[i]; });
  };
  SP.q = function (alpha, beta, ply) {
    if ((++this.nodes & 2047) === 0 && Date.now() > this.deadline) throw ABORT;
    var g = this.g, stand = g.evaluate();
    if (ply > 40) return stand;
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    var moves = this.order(g.gen(true), 0, 63);
    for (var k = 0; k < moves.length; k++) {
      if (!g.make(moves[k])) continue;
      var s = -this.q(-beta, -alpha, ply + 1); g.unmake();
      if (s >= beta) return s;
      if (s > alpha) alpha = s;
    }
    return alpha;
  };
  SP.ab = function (depth, alpha, beta, ply) {
    if ((++this.nodes & 2047) === 0 && Date.now() > this.deadline) throw ABORT;
    var g = this.g;
    if (ply > 0 && (g.half >= 100 || g.repeats() >= 1)) return 0;
    var chk = g.inCheck();
    if (chk && ply < 24) depth++;
    if (depth <= 0) return this.q(alpha, beta, ply);
    var idx = g.lo & TT_MASK, ttm = 0, a0 = alpha;
    if (this.tLo[idx] === g.lo && this.tHi[idx] === g.hi) {
      ttm = this.tMove[idx];
      if (ply > 0 && this.tDepth[idx] >= depth) {
        var ts = this.tScore[idx], f = this.tFlag[idx];
        if (ts > MATE - 500) ts -= ply; else if (ts < -MATE + 500) ts += ply;
        if (f === 0) return ts; if (f === 1 && ts >= beta) return ts; if (f === 2 && ts <= alpha) return ts;
      }
    }
    var moves = this.order(g.gen(false), ttm, ply), best = -INF, bm = 0, legal = 0;
    for (var k = 0; k < moves.length; k++) {
      var m = moves[k];
      if (!g.make(m)) continue;
      legal++;
      var s = -this.ab(depth - 1, -beta, -alpha, ply + 1);
      g.unmake();
      if (s > best) {
        best = s; bm = m;
        if (s > alpha) {
          alpha = s;
          if (alpha >= beta) {
            if (!(mFlags(m) & FL_CAP)) { if (this.killers[ply * 2] !== m) { this.killers[ply * 2 + 1] = this.killers[ply * 2]; this.killers[ply * 2] = m; } this.hist[g.b[mFrom(m)] * 128 + mTo(m)] += depth * depth; }
            break;
          }
        }
      }
    }
    if (!legal) return chk ? -MATE + ply : 0;
    var st = best; if (st > MATE - 500) st += ply; else if (st < -MATE + 500) st -= ply;
    this.tLo[idx] = g.lo; this.tHi[idx] = g.hi; this.tMove[idx] = bm; this.tScore[idx] = st; this.tDepth[idx] = depth;
    this.tFlag[idx] = best >= beta ? 1 : best <= a0 ? 2 : 0;
    return best;
  };

  /* Seviyeler: kolay / zor / cok-zor */
  var LEVELS = {
    'kolay': { depth: 1, time: 600, noise: 90, blunder: 0.18, exact: true },
    'zor': { depth: 4, time: 1500, noise: 10, blunder: 0, exact: true },
    'cok-zor': { depth: 8, time: 2600, noise: 0, blunder: 0, exact: false }
  };
  function think(g, level, rand) {
    rand = rand || Math.random;
    var L = LEVELS[level] || LEVELS.zor, S = new Search(g), root = g.legal(), t0 = Date.now();
    if (!root.length) return null;
    if (root.length === 1) return { move: root[0], uci: g.uci(root[0]), score: 0, depth: 0 };
    if (L.blunder && rand() < L.blunder) { var rm = root[Math.floor(rand() * root.length)]; return { move: rm, uci: g.uci(rm), score: 0, depth: 0, random: true }; }
    S.deadline = t0 + L.time;
    var best = root[0], bestScore = -INF, done = 0, scores = {};
    try {
      for (var d = 1; d <= L.depth; d++) {
        var ordered = S.order(root, best, 0), alpha = -INF, curBest = 0, curScore = -INF, cur = {};
        for (var k = 0; k < ordered.length; k++) {
          var m = ordered[k]; g.make(m);
          var s;
          try { s = -S.ab(d - 1, -INF, L.exact ? INF : -alpha, 1); } finally { g.unmake(); }
          cur[m] = s;
          if (s > curScore) { curScore = s; curBest = m; }
          if (s > alpha) alpha = s;
        }
        best = curBest; bestScore = curScore; scores = cur; done = d;
        if (bestScore > MATE - 500) break;
      }
    } catch (e) { if (e !== ABORT) throw e; }
    if (L.noise && done) {
      var pick = best, ps = -INF;
      root.forEach(function (m) { if (scores[m] === undefined) return; var v = scores[m] + (rand() * 2 - 1) * L.noise; if (v > ps) { ps = v; pick = m; } });
      best = pick;
    }
    return { move: best, uci: g.uci(best), score: bestScore, depth: done, nodes: S.nodes, ms: Date.now() - t0 };
  }

  function perft(g, d) {
    if (!d) return 1;
    var ms = g.gen(false), n = 0;
    for (var k = 0; k < ms.length; k++) if (g.make(ms[k])) { n += perft(g, d - 1); g.unmake(); }
    return n;
  }

  G.VYChess = {
    Game: Game, START: START, think: think, perft: perft, LEVELS: LEVELS,
    sqName: sqName, sqOf: sqOf, from: mFrom, to: mTo, promo: mPromo, flags: mFlags,
    FL: { CAP: FL_CAP, EP: FL_EP, CASTLE: FL_CASTLE, DOUBLE: FL_DOUBLE }
  };
})(typeof self !== 'undefined' ? self : this);
