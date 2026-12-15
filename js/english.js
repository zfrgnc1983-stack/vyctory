/* VYCTORY — English Game: Choose Your Reality
   Adresler: #english (hikâye listesi), #english-<hikâye-kimliği> (oyun). Veriler: js/data-english.js */
(function () {
  'use strict';
  var ST = VY.STORIES || [];
  var KEY = 'vy2-english';
  function loadP() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  var P = loadP(); P.s = P.s || {}; P.words = P.words || {}; if (P.tr == null) P.tr = true;
  function saveP() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } }
  function sp(id) { return P.s[id] || (P.s[id] = { endings: [], path: [], tests: {} }); }
  function story(id) { return ST.find(function (s) { return s.id === id; }); }
  function endingsOf(s) { return Object.keys(s.nodes).filter(function (k) { return s.nodes[k].ending; }); }
  function plain(t) { return t.replace(/\{([^}|]+)(\|[^}]+)?\}/g, '$1'); }
  function marked(t) { return t.replace(/\{([^}|]+)(?:\|([^}]+))?\}/g, function (m, w, k) { return '<button class="w" data-w="' + (k || w).toLowerCase() + '">' + w + '</button>'; }); }
  var h, cur = null, view = 'log';

  /* arama dizini */
  ST.forEach(function (s) {
    VY.SEARCH.push({ href: '#english-' + s.id, img: VY.art(s.art, 'hikaye-' + s.id, '#d9a441'), h: s.title + ' (English Game)', sub: 'İngilizce hikâye · ' + s.level + ' · ' + s.genre, txt: s.title + ' english game ingilizce hikaye oyun ' + s.desc + ' ' + Object.keys(s.words).join(' ') });
  });

  /* ---------- Sesli okuma (tarayıcının ücretsiz konuşma motoru) ---------- */
  var PITCH = { ECHO: .6, LENA: 1.15, SAM: .95, HQ: .8, BOAT: .85, YOU: 1, NARR: 1 };
  function voice() {
    if (!('speechSynthesis' in window)) return null;
    var v = speechSynthesis.getVoices().filter(function (x) { return /^en(-|_)/i.test(x.lang); });
    return v.find(function (x) { return /en.US/i.test(x.lang) && /Google|Samantha|Jenny|Aria|Natural/i.test(x.name); }) || v.find(function (x) { return /en.US/i.test(x.lang); }) || v[0] || null;
  }
  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = function () { }; } catch (e) { } }
  function say(text, rate, who, el) {
    if (!('speechSynthesis' in window)) { h.toast('Bu tarayıcı sesli okumayı desteklemiyor'); return false; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(plain(text)); u.lang = 'en-US'; u.rate = rate; u.pitch = PITCH[who] || 1;
      var v = voice(); if (v) u.voice = v;
      document.querySelectorAll('.speaking').forEach(function (x) { x.classList.remove('speaking'); });
      if (el) { el.classList.add('speaking'); u.onend = u.onerror = function () { el.classList.remove('speaking'); }; }
      speechSynthesis.speak(u); return true;
    } catch (e) { h.toast('Ses çalınamadı'); return false; }
  }

  /* ---------- Liste sayfası ---------- */
  function hub() {
    var lvls = VY.EN_LEVELS, totalEnd = 0, foundEnd = 0;
    ST.forEach(function (s) { totalEnd += endingsOf(s).length; foundEnd += sp(s.id).endings.length; });
    var words = Object.keys(P.words);
    return '<section class="eg-hero"><div class="wrap"><div>' + h.crumb([['Ana sayfa', 'kesfet'], ['English Game']]) +
      '<span class="eg-k">CHOOSE YOUR REALITY</span><h1>English Game<span class="dot">.</span></h1>' +
      '<p class="d">Seçimlerinle değişen interaktif İngilizce hikâyeler. Her cümleyi normal ya da yavaş dinle, bilmediğin kelimeye dokun, Türkçe çeviriyi istediğinde aç. Hikâye bitince kelime, dinleme ve anlama testlerini çöz.</p>' +
      '<div class="nums"><div><b>' + ST.length + '</b><span>hikâye</span></div><div><b>' + foundEnd + '/' + totalEnd + '</b><span>bulunan son</span></div><div><b>' + words.length + '</b><span>öğrenilen kelime</span></div></div></div>' +
      '<div class="frame"><img src="' + VY.art('signal', 'eg-hero', '#d9a441') + '" alt="Radyo sinyali illüstrasyonu"></div></div></section>' +
      '<section class="sec"><div class="wrap">' + h.head('Hikâyeler') +
      '<div class="tabs-l" role="group" aria-label="Seviye"><button class="chip on" data-eglv="">Tümü</button>' + lvls.map(function (l) {
        var n = ST.filter(function (s) { return s.levels.indexOf(l[0]) > -1; }).length;
        return '<button class="chip" data-eglv="' + l[0] + '">' + l[0] + ' · ' + l[1] + (n ? '' : ' · yakında') + '</button>';
      }).join('') + '</div><div class="grid" id="egGrid">' + cards('') + '</div></div></section>' +
      '<section class="sec t0"><div class="wrap two"><div>' + h.head('Nasıl oynanır?') + '<div class="pillars">' +
      [['play', 'Oku ve dinle', 'Her satırın yanındaki düğmelerle cümleyi normal ya da yavaş hızda dinle.'], ['lang', 'Kelimeye dokun', 'Altı çizili kelimelere dokununca anlamı, okunuşu ve örnek cümlesi açılır.'], ['flag', 'Kararını ver', 'Seçimlerin hikâyeyi değiştirir. Tüm sonları bulmaya çalış.'], ['quiz', 'Testi çöz', 'Hikâye bitince kelime, dinleme ve anlama testleriyle kendini dene.']].map(function (p) {
        return '<div class="pillar"><span class="pi">' + h.ico(p[0]) + '</span><div><b>' + p[1] + '</b><span>' + p[2] + '</span></div></div>';
      }).join('') + '</div></div><div>' + h.head('Kelime defterim') + '<div class="box">' + (words.length ? '<div class="wl">' + words.map(function (k) {
        var s = story(P.words[k].s), w = s && s.words[k]; if (!w) return '';
        return '<button class="wchip" data-w="' + k + '" data-st="' + s.id + '"><b>' + k + '</b><span>' + w[0] + '</span></button>';
      }).join('') + '</div>' : '<p class="empty" style="padding:0">Hikâyede altı çizili bir kelimeye dokunduğunda buraya eklenir.</p>') +
      '<p style="color:var(--dim);font-size:13px;margin:14px 0 0">İlerlemen yalnızca bu cihazda saklanır.</p></div></div></div></section>';
  }
  function cards(lv) {
    var list = ST.filter(function (s) { return !lv || s.levels.indexOf(lv) > -1; });
    if (!list.length) return '<div class="box eg-soon"><b>' + lv + ' seviyesinde hikâye yakında.</b><p>Yeni hikâyeler eklendikçe burada görünecek.</p></div>';
    return list.map(function (s) {
      var p = sp(s.id), E = endingsOf(s), inProg = p.path.length > 1 && !s.nodes[p.path[p.path.length - 1].n].ending;
      return '<article class="course eg-card"><div class="im"><img src="' + VY.art(s.art, 'hikaye-' + s.id, '#d9a441') + '" alt="" loading="lazy"><span class="lvl">' + s.level + '</span></div>' +
        '<div class="bd"><span class="area">' + s.genre + ' · ' + s.minutes + ' dk</span><h3><a href="#english-' + s.id + '">' + s.title + '</a></h3><p>' + s.desc + '</p>' +
        '<div class="pr"><div><span>Bulunan sonlar</span><b>' + p.endings.length + ' / ' + E.length + '</b></div><div class="bar"><i style="width:' + (p.endings.length / E.length * 100) + '%"></i></div>' +
        '<span class="btn p" style="margin-top:8px">' + (inProg ? 'Devam et' : p.endings.length ? 'Yeniden oyna' : 'Oyna') + h.ico('arr') + '</span></div></div></article>';
    }).join('');
  }

  /* ---------- Oyun ekranı ---------- */
  function game(s) {
    var p = sp(s.id);
    if (!p.path.length) p.path = [{ n: s.start }];
    return '<section class="eg"><div class="wrap"><div class="eg-bar">' +
      '<a class="btn s" href="#english">' + h.ico('left') + '<span class="hm">Hikâyeler</span></a>' +
      '<div class="eg-t"><b>' + s.title + '</b><span>' + s.level + ' · ' + s.genre + '</span></div>' +
      '<label class="tog"><input type="checkbox" id="egTr"' + (P.tr ? ' checked' : '') + '><span></span>TR</label>' +
      '<button class="btn s" data-egrestart>' + h.ico('hist') + '<span class="hm">Baştan</span></button></div>' +
      '<div class="eg-cast">' + Object.keys(s.cast).filter(function (k) { return k !== 'NARR'; }).map(function (k) { return '<span class="who-' + k + '"><i></i>' + s.cast[k].name + '<small>' + s.cast[k].tr + '</small></span>'; }).join('') + '</div>' +
      '<div id="egLog" class="eg-log' + (P.tr ? '' : ' notr') + '"></div></div></section>';
  }
  function nodeHTML(s, step, i, last) {
    var nd = s.nodes[step.n];
    var html = '<div class="eg-node' + (last ? ' cur' : '') + '" data-i="' + i + '"><div class="eg-scene">' + h.ico('flag') + nd.scene + '</div>' +
      nd.lines.map(function (l, j) {
        var c = s.cast[l[0]];
        return '<div class="ln who-' + l[0] + '" id="ln-' + i + '-' + j + '">' + (l[0] === 'NARR' ? '' : '<div class="sp"><i></i>' + c.name + '</div>') +
          '<p class="en">' + marked(l[1]) + '</p><p class="tr">' + l[2] + '</p>' +
          '<div class="pl"><button data-say="' + i + '-' + j + '" data-rate="1" aria-label="Normal hızda dinle">' + h.ico('sound') + '</button><button data-say="' + i + '-' + j + '" data-rate=".62" aria-label="Yavaş dinle">' + h.ico('slow') + '<small>yavaş</small></button></div></div>';
      }).join('');
    if (step.c != null) {
      var ch = nd.choices[step.c];
      html += '<div class="eg-chosen">' + h.ico('arr') + plain(ch[0]) + '<small>' + ch[1] + '</small></div>';
    } else if (nd.ending) {
      var p = sp(s.id), E = endingsOf(s);
      html += '<div class="eg-end"><span class="eg-k">THE END · ' + nd.ending.type + '</span><h2>' + nd.ending.title + '<span class="dot">.</span></h2><p class="tr2">' + nd.ending.tr + '</p>' +
        '<p>Bulduğun sonlar: <b>' + p.endings.length + ' / ' + E.length + '</b></p><div class="ends">' + E.map(function (k) {
          var f = p.endings.indexOf(k) > -1; return '<span class="' + (f ? 'got' : '') + '">' + (f ? s.nodes[k].ending.title : '? ? ?') + '</span>';
        }).join('') + '</div>' +
        '<div class="cta"><button class="btn p" data-egtests>' + h.ico('quiz') + 'Testleri çöz</button><button class="btn s" data-egback>' + h.ico('left') + 'Son karara dön</button><button class="btn s" data-egrestart>' + h.ico('hist') + 'Baştan oyna</button></div></div>';
    } else {
      html += '<div class="eg-choices"><p>What do you do? <small>Ne yaparsın?</small></p>' + nd.choices.map(function (c, k) {
        return '<button class="eg-ch" data-ch="' + k + '"><b>' + marked(c[0]) + '</b><small>' + c[1] + '</small>' + h.ico('arr') + '</button>';
      }).join('') + '</div>';
    }
    return html + '</div>';
  }
  function drawLog(scrollLast) {
    var s = cur, p = sp(s.id), log = document.getElementById('egLog'); if (!log) return;
    log.innerHTML = p.path.map(function (st, i) { return nodeHTML(s, st, i, i === p.path.length - 1); }).join('');
    if (scrollLast) { var l = log.lastElementChild; setTimeout(function () { l.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40); }
  }
  function choose(k) {
    var s = cur, p = sp(s.id), last = p.path[p.path.length - 1], nd = s.nodes[last.n];
    last.c = k; var to = nd.choices[k][2]; p.path.push({ n: to });
    if (s.nodes[to].ending && p.endings.indexOf(to) < 0) { p.endings.push(to); h.toast('Yeni son bulundu: ' + s.nodes[to].ending.title); }
    saveP(); drawLog(true);
  }

  /* ---------- Testler ---------- */
  var T = null;
  function buildTests(s) {
    var keys = h.shuffle(Object.keys(s.words)).slice(0, 5);
    var vocab = keys.map(function (k) {
      var wrong = h.shuffle(Object.keys(s.words).filter(function (x) { return x !== k; })).slice(0, 3).map(function (x) { return s.words[x][0]; });
      var opts = h.shuffle(wrong.concat(s.words[k][0])); return { q: '“' + k + '” kelimesinin Türkçesi hangisi?', say: k, o: opts, a: opts.indexOf(s.words[k][0]) };
    });
    var all = []; Object.keys(s.nodes).forEach(function (n) { s.nodes[n].lines.forEach(function (l) { var t = plain(l[1]); if (t.split(' ').length >= 5 && t.split(' ').length <= 14) all.push(t); }); });
    var listen = h.shuffle(all).slice(0, 4).map(function (t) {
      var wrong = h.shuffle(all.filter(function (x) { return x !== t; })).slice(0, 2), opts = h.shuffle(wrong.concat(t));
      return { q: 'Cümleyi dinle. Hangisini duydun?', listen: t, o: opts, a: opts.indexOf(t) };
    });
    var comp = s.comprehension.map(function (c) { var opts = h.shuffle(c[2].slice()); return { q: c[0], qtr: c[1], o: opts, a: opts.indexOf(c[2][c[3]]) }; });
    return { parts: [['vocab', 'Kelime', vocab], ['listen', 'Dinleme', listen], ['comp', 'Anlama', comp]], p: 0, i: 0, score: 0, ans: -1, res: {} };
  }
  function drawTests() {
    var el = document.getElementById('egLog'), s = cur, part = T.parts[T.p];
    var steps = '<div class="eg-steps">' + T.parts.map(function (x, i) { return '<span class="' + (i < T.p ? 'd' : i === T.p ? 'c' : '') + '">' + (i + 1) + '. ' + x[1] + (T.res[x[0]] != null ? ' · ' + T.res[x[0]] + '/' + x[2].length : '') + '</span>'; }).join('') + '</div>';
    if (T.p >= T.parts.length) {
      var p = sp(s.id);
      el.innerHTML = '<div class="eg-node cur">' + steps + '<div class="eg-end"><span class="eg-k">SONUÇLAR</span><h2>Well done<span class="dot">!</span></h2>' +
        T.parts.map(function (x) { return '<p>' + x[1] + ' testi: <b>' + T.res[x[0]] + ' / ' + x[2].length + '</b> · en iyi: ' + p.tests[x[0]] + ' / ' + x[2].length + '</p>'; }).join('') +
        '<div class="cta"><button class="btn p" data-egrestart>' + h.ico('hist') + 'Başka bir son bul</button><a class="btn s" href="#english">' + h.ico('left') + 'Hikâyelere dön</a><button class="btn s" data-egtests>Testleri tekrarla</button></div></div></div>';
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    var q = part[2][T.i], L = 'ABCD';
    el.innerHTML = '<div class="eg-node cur">' + steps + '<div class="quiz"><div class="qh"><span>' + part[1] + ' · Soru ' + (T.i + 1) + ' / ' + part[2].length + '</span><div class="bar"><i style="width:' + (T.i / part[2].length * 100) + '%"></i></div></div>' +
      '<h3>' + q.q + (q.qtr ? '<small class="tr" style="display:block;font:500 14px Inter;color:var(--mut);margin-top:6px">' + q.qtr + '</small>' : '') + '</h3>' +
      (q.listen ? '<div class="cta" style="margin-bottom:14px"><button class="btn p" data-tsay="1">' + h.ico('sound') + 'Dinle</button><button class="btn s" data-tsay=".62">' + h.ico('slow') + 'Yavaş dinle</button></div><p class="nosp" style="display:none;color:var(--mut);font-size:13px">Tarayıcın sesli okumayı desteklemiyorsa bu soruyu okuyarak çözebilirsin.</p>' : '') +
      (q.say ? '<div class="cta" style="margin-bottom:14px"><button class="btn s" data-tsay="1">' + h.ico('sound') + 'Kelimeyi dinle</button></div>' : '') +
      '<div class="opts">' + q.o.map(function (o, j) { return '<button class="opt" data-to="' + j + '"><i>' + L[j] + '</i>' + o + '</button>'; }).join('') + '</div>' +
      '<div class="qf"><span class="msg"></span><button class="btn p" data-tn disabled style="opacity:.4">Sonraki' + h.ico('arr') + '</button></div></div></div>';
    if (!('speechSynthesis' in window)) { var ns = el.querySelector('.nosp'); if (ns) ns.style.display = 'block'; }
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function testClick(e) {
    var t = e.target, b;
    var q = T.parts[T.p] && T.parts[T.p][2][T.i];
    if ((b = t.closest('[data-tsay]'))) { say(q.listen || q.say, +b.dataset.tsay, 'NARR'); return true; }
    if ((b = t.closest('[data-to]')) && T.ans < 0) {
      T.ans = +b.dataset.to; var ok = T.ans === q.a; if (ok) T.score++;
      document.querySelectorAll('#egLog .opt').forEach(function (x, j) { x.disabled = true; if (j === q.a) x.classList.add('ok'); else if (j === T.ans) x.classList.add('no'); });
      var m = document.querySelector('#egLog .msg'); m.textContent = ok ? 'Correct!' : 'Doğru cevap: ' + q.o[q.a]; m.className = 'msg ' + (ok ? 'ok' : 'no');
      var n = document.querySelector('[data-tn]'); n.disabled = false; n.style.opacity = 1; return true;
    }
    if (t.closest('[data-tn]') && T.ans > -1) {
      T.i++; T.ans = -1;
      if (T.i >= T.parts[T.p][2].length) {
        var key = T.parts[T.p][0], p = sp(cur.id); T.res[key] = T.score; p.tests[key] = Math.max(p.tests[key] || 0, T.score); saveP();
        T.p++; T.i = 0; T.score = 0;
      }
      drawTests(); return true;
    }
    return false;
  }

  /* ---------- Kelime kartı ---------- */
  function wordCard(k, s) {
    var w = s.words[k]; if (!w) return;
    if (!P.words[k]) { P.words[k] = { s: s.id, n: 0 }; }
    P.words[k].n++; saveP();
    h.openModal('<div class="bd eg-word"><span class="eg-k">' + w[1] + ' · ' + s.title + '</span><h2>' + k + '</h2><p class="ipa">' + w[2] + '</p><p class="mean">' + w[0] + '</p>' +
      '<div class="cta"><button class="btn p" data-wsay="' + k + '" data-rate="1">' + h.ico('sound') + 'Dinle</button><button class="btn s" data-wsay="' + k + '" data-rate=".55">' + h.ico('slow') + 'Yavaş dinle</button></div>' +
      '<div class="ex"><small>Örnek cümle</small><p>' + w[3] + '</p><button class="btn s" data-wsay="' + h.esc(w[3]) + '" data-rate=".85">' + h.ico('sound') + 'Cümleyi dinle</button></div>' +
      '<p style="color:var(--dim);font-size:13px;margin:16px 0 0">' + h.ico('check', 'i" style="width:14px;height:14px;vertical-align:-2px') + ' Kelime defterine eklendi.</p></div>');
  }

  /* ---------- Tıklamalar ---------- */
  function onClick(e) {
    var t = e.target, b;
    if ((b = t.closest('[data-wsay]'))) { say(b.dataset.wsay, +b.dataset.rate, 'NARR'); return; }
    if (!document.querySelector('.eg-view')) return;
    if ((b = t.closest('[data-eglv]'))) {
      document.querySelectorAll('[data-eglv]').forEach(function (x) { x.classList.toggle('on', x === b); });
      document.getElementById('egGrid').innerHTML = cards(b.dataset.eglv); return;
    }
    if ((b = t.closest('.wchip'))) { wordCard(b.dataset.w, story(b.dataset.st)); return; }
    if (!cur) return;
    if (view === 'tests' && T && testClick(e)) return;
    if ((b = t.closest('.w'))) { e.preventDefault(); e.stopPropagation(); wordCard(b.dataset.w, cur); return; }
    if ((b = t.closest('[data-say]'))) {
      var ij = b.dataset.say.split('-'), st = sp(cur.id).path[+ij[0]], l = cur.nodes[st.n].lines[+ij[1]];
      say(l[1], +b.dataset.rate, l[0], document.getElementById('ln-' + b.dataset.say)); return;
    }
    if ((b = t.closest('[data-ch]'))) { choose(+b.dataset.ch); return; }
    if (t.closest('[data-egrestart]')) { var p = sp(cur.id); p.path = [{ n: cur.start }]; saveP(); view = 'log'; T = null; drawLog(false); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (t.closest('[data-egback]')) { var p2 = sp(cur.id); if (p2.path.length > 1) { p2.path.pop(); delete p2.path[p2.path.length - 1].c; saveP(); drawLog(true); } return; }
    if (t.closest('[data-egtests]')) { view = 'tests'; T = buildTests(cur); drawTests(); return; }
  }
  function onChange(e) {
    if (e.target.id === 'egTr') { P.tr = e.target.checked; saveP(); var l = document.getElementById('egLog'); if (l) l.classList.toggle('notr', !P.tr); }
  }

  VY.MODULES = VY.MODULES || [];
  VY.MODULES.push({
    nav: 'english',
    match: function (r) { return r === 'english' || (r.indexOf('english-') === 0 && !!story(r.slice(8))); },
    render: function (r) {
      h = VY.h; cur = null; view = 'log'; T = null; P = loadP(); P.s = P.s || {}; P.words = P.words || {}; if (P.tr == null) P.tr = true;
      if (r === 'english') return { html: '<div class="eg-view">' + hub() + '</div>', title: 'English Game · VYCTORY', desc: 'Seçimlerle değişen interaktif İngilizce hikâyeler. İlk hikâye: The Last Signal (A2–B1).' };
      var s = story(r.slice(8)); cur = s;
      return { html: '<div class="eg-view">' + game(s) + '</div>', title: s.title + ' · English Game · VYCTORY', desc: s.desc };
    },
    mount: function () {
      document.addEventListener('click', onClick); document.addEventListener('change', onChange);
      if (cur) { drawLog(false); var p = sp(cur.id); if (p.path.length > 1) setTimeout(function () { var l = document.querySelector('.eg-node.cur'); if (l) l.scrollIntoView({ block: 'start' }); }, 80); }
    },
    unmount: function () {
      document.removeEventListener('click', onClick); document.removeEventListener('change', onChange);
      if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) { }
      cur = null;
    }
  });
})();
