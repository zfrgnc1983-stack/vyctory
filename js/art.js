/* VYCTORY v2 — Özel vektör illüstrasyonlar
   Her içerik görseli burada çizilir: koyu şehir silüeti, perspektif ızgara,
   neon çizgili bir ana nesne. Her ekran boyutunda nettir ve dosya indirmez.
   Kullanım: VY.art('pylon', 'anahtar', '#c6f432') -> görsel adresi */
(function () {
  var LIME = '#c6f432', RED = '#ff3b47';

  function rng(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }

  function gear(cx, cy, ro, ri, n) {
    var d = '', s = Math.PI * 2 / n;
    for (var i = 0; i < n; i++) {
      var a = i * s, p = [[ri, a], [ro, a + s * .15], [ro, a + s * .45], [ri, a + s * .6]];
      p.forEach(function (q, j) { d += (i === 0 && j === 0 ? 'M' : 'L') + (cx + q[0] * Math.cos(q[1])).toFixed(1) + ' ' + (cy + q[0] * Math.sin(q[1])).toFixed(1); });
    }
    return d + 'Z';
  }

  /* Her motif: [koyu gövde (solid), neon çizgiler] */
  var M = {
    pylon: function () {
      return ['<path d="M296 72h8l50 190h-108z" opacity=".55"/>',
        '<path d="M300 58v14M296 72 248 262M304 72l48 190M230 112h140M244 152h112M286 112l14 40 14-40M266 152l68 52M334 152l-68 52M258 204h84M254 214l92 48M346 214l-92 48M230 112v10M370 112v10M244 152v10M356 152v10"/>' +
        '<path stroke-width="1.6" opacity=".75" d="M230 122Q120 156-20 142M370 122q130 34 290 18M244 162q-100 26-264 20M356 162q110 26 304 14"/>'];
    },
    substation: function () {
      var s = '', n = '<path d="M120 262V96h400v166M120 120h400" stroke-width="2" opacity=".7"/>';
      for (var i = 0; i < 4; i++) {
        var x = 170 + i * 100;
        s += '<rect x="' + (x - 20) + '" y="200" width="40" height="62" rx="4"/>';
        n += '<path d="M' + x + ' 120v24M' + (x - 10) + ' 148h20M' + (x - 12) + ' 156h24M' + (x - 10) + ' 164h20M' + (x - 12) + ' 172h24M' + (x - 10) + ' 180h20M' + x + ' 180v20M' + (x - 20) + ' 200h40"/>' +
          '<circle cx="' + (x + 9) + '" cy="216" r="3.5" fill="' + (i === 2 ? RED : LIME) + '" stroke="none"/>';
      }
      return [s, n];
    },
    shield: function () {
      var p = 'M320 60 410 95v75c0 55-38 85-90 105-52-20-90-50-90-105V95z';
      return ['<path d="' + p + '"/>', '<path d="' + p + '"/><path d="M332 102 296 176h28l-14 62 44-82h-30z" stroke-width="3.5"/>' +
        '<path stroke-width="1.8" d="M410 140h56l20-20h56M230 190h-60l-20 20H96"/><circle cx="546" cy="120" r="5"/><circle cx="92" cy="210" r="5"/>'];
    },
    blueprint: function () {
      return ['<rect x="160" y="64" width="320" height="198" rx="4"/>',
        '<path stroke-width="1" opacity=".35" d="M160 104h320M160 144h320M160 184h320M160 224h320M200 64v198M240 64v198M280 64v198M320 64v198M360 64v198M400 64v198M440 64v198"/>' +
        '<path d="' + gear(270, 160, 62, 50, 12) + '"/><circle cx="270" cy="160" r="20"/>' +
        '<path stroke-width="1.6" d="M208 244h124M208 238v12M332 238v12M380 110h62v100h-62zM370 160h82" stroke-dasharray=""/><path stroke-width="1.4" stroke-dasharray="8 6" d="M270 84v152"/>' +
        '<text x="270" y="236" fill="' + LIME + '" stroke="none" font-family="Arial,sans-serif" font-size="13" text-anchor="middle">Ø124</text>'];
    },
    cap: function () {
      return ['<rect x="226" y="236" width="208" height="26" rx="3"/><rect x="220" y="210" width="196" height="26" rx="3"/><rect x="234" y="184" width="176" height="26" rx="3"/>' +
        '<path d="M262 148v30c28 18 88 18 116 0v-30l-58 22z"/><path d="M320 88 420 128 320 168 220 128z"/>',
        '<path d="M320 88 420 128 320 168 220 128zM420 128v48M262 148v30c28 18 88 18 116 0v-30"/><path stroke="' + RED + '" d="M420 176v14"/><circle cx="420" cy="194" r="4" fill="' + RED + '" stroke="none"/>' +
        '<path stroke-width="1.6" d="M234 197h168M220 223h188M226 249h200"/>'];
    },
    terminal: function (R) {
      var n = '<rect x="170" y="70" width="300" height="190" rx="10"/><path d="M170 96h300M190 118l8 6-8 6"/>' +
        '<circle cx="188" cy="83" r="4" fill="' + RED + '" stroke="none"/><circle cx="202" cy="83" r="4" fill="#666" stroke="none"/><circle cx="216" cy="83" r="4" fill="' + LIME + '" stroke="none"/>';
      for (var k = 0; k < 7; k++) {
        var y = 124 + k * 18, x = 210 + (k % 3 === 1 ? 20 : k % 3 === 2 ? 40 : 0), w = 40 + R() * 170;
        n += '<path stroke-width="4" opacity="' + (k % 2 ? .55 : 1) + '"' + (k % 2 ? ' stroke="#e8e8e8"' : '') + ' d="M' + x + ' ' + y + 'h' + w.toFixed(0) + '"/>';
      }
      return ['<rect x="170" y="70" width="300" height="190" rx="10"/>', n + '<rect x="210" y="246" width="10" height="4" fill="' + LIME + '" stroke="none"/>'];
    },
    chip: function () {
      var n = '<rect x="255" y="95" width="130" height="130" rx="10"/><rect x="285" y="125" width="70" height="70" rx="4" stroke-width="1.6"/>' +
        '<text x="320" y="172" fill="' + LIME + '" stroke="none" font-family="Arial,sans-serif" font-weight="700" font-size="34" text-anchor="middle">AI</text>';
      for (var k = 0; k < 5; k++) {
        var o = 270 + k * 25, L = 22 + (k % 2) * 24;
        n += '<path stroke-width="1.8" d="M' + o + ' 95v-' + L + 'M' + o + ' 225v' + L + 'M255 ' + (o - 110) + 'h-' + (L + 30) + 'M385 ' + (o - 110) + 'h' + (L + 30) + '"/>' +
          '<circle cx="' + o + '" cy="' + (95 - L) + '" r="3.5"/><circle cx="' + o + '" cy="' + (225 + L) + '" r="3.5"/><circle cx="' + (225 - L) + '" cy="' + (o - 110) + '" r="3.5"/><circle cx="' + (415 + L) + '" cy="' + (o - 110) + '" r="3.5"/>';
      }
      return ['<rect x="255" y="95" width="130" height="130" rx="10"/>', n];
    },
    lang: function () {
      var b1 = 'M190 74h170a14 14 0 0 1 14 14v70a14 14 0 0 1-14 14H250l-30 26v-26h-30a14 14 0 0 1-14-14V88a14 14 0 0 1 14-14z',
        b2 = 'M300 160h150a14 14 0 0 1 14 14v58a14 14 0 0 1-14 14h-24v24l-28-24H300a14 14 0 0 1-14-14v-58a14 14 0 0 1 14-14z';
      return ['<path d="' + b1 + '"/><path d="' + b2 + '"/>', '<path d="' + b1 + '"/><path d="' + b2 + '"/>' +
        '<text x="275" y="134" fill="#f1f1ee" stroke="none" font-family="Arial,sans-serif" font-weight="700" font-size="30" text-anchor="middle">Hello!</text>' +
        '<text x="375" y="214" fill="' + LIME + '" stroke="none" font-family="Arial,sans-serif" font-weight="700" font-size="26" text-anchor="middle">Merhaba!</text>'];
    },
    kids: function () {
      var body = 'M320 48c30 30 42 80 36 152h-72c-6-72 6-122 36-152z';
      return ['<path d="' + body + '"/><path d="m284 168-30 52 32-12zM356 168l30 52-32-12z"/>',
        '<path d="' + body + 'M284 168l-30 52 32-12M356 168l30 52-32-12"/><circle cx="320" cy="118" r="16"/>' +
        '<path stroke="' + RED + '" d="M300 206q20 54 40 0M308 206q12 32 24 0"/>' +
        '<path stroke-width="2" d="M190 90v18M181 99h18M460 70v14M453 77h14M470 190v14M463 197h14M170 200v12M164 206h12"/>'];
    },
    chess: function () {
      var k = 'M300 262h80v-16h-80zM312 246l12-96h32l12 96zM318 150c-6-20 12-38 22-38s28 18 22 38z',
        p = 'M222 262h56v-14h-56zM232 248l12-48h12l12 48z';
      return ['<path d="' + k + p + '"/><circle cx="250" cy="186" r="18"/><path d="M336 82h8v10h10v8h-10v12h-8v-12h-10v-8h10z"/>',
        '<path d="' + k + p + 'M336 82h8v10h10v8h-10v12h-8v-12h-10v-8h10zM316 150h48"/><circle cx="250" cy="186" r="18"/>'];
    },
    printer: function () {
      return ['<path d="M320 190l40 20v34l-40 20-40-20v-34z"/><rect x="190" y="56" width="16" height="206"/><rect x="434" y="56" width="16" height="206"/>',
        '<path d="M198 262V56h244v206M198 118h244M320 118v24l-8 10h16l-8-10M226 262h188M280 210l40 20 40-20M320 230v34M280 210l40-20 40 20"/>' +
        '<path stroke-width="1.2" opacity=".7" d="M280 222l40 20 40-20M280 232l40 20 40-20M280 242l40 20 40-20"/><circle cx="480" cy="84" r="22"/><circle cx="480" cy="84" r="6"/><path stroke-width="1.6" d="M480 106q-20 20-160 12"/>'];
    },
    gamepad: function () {
      var p = 'M250 136h140c40 0 60 40 60 80 0 30-30 46-55 24l-25-24H270l-25 24c-25 22-55 6-55-24 0-40 20-80 60-80z';
      return ['<path d="' + p + '"/>', '<path d="' + p + 'M262 176h32M278 160v32"/><circle cx="362" cy="166" r="7"/><circle cx="382" cy="186" r="7" stroke="' + RED + '"/><circle cx="342" cy="186" r="7"/><circle cx="362" cy="206" r="7"/><path stroke-width="2" d="M306 160h28"/>'];
    },
    wrench: function () {
      var w = '<g transform="rotate(-35 300 180)"><rect x="200" y="168" width="190" height="24" rx="12"/><circle cx="196" cy="180" r="32"/><rect x="160" y="170" width="38" height="20" fill="#0b0c0d"/></g>';
      return [w + '<path d="' + gear(410, 130, 54, 42, 10) + '"/>',
        '<path d="' + gear(410, 130, 54, 42, 10) + '"/><circle cx="410" cy="130" r="16"/><g transform="rotate(-35 300 180)"><path d="M228 168h150a12 12 0 0 1 0 24H228M228 168a32 32 0 1 0 0 24M164 170h32v20h-32"/></g>'];
    },
    reel: function () {
      var n = '<circle cx="360" cy="150" r="90"/><circle cx="360" cy="150" r="14"/>';
      for (var i = 0; i < 5; i++) { var a = i * 1.2566 - 1.57; n += '<circle cx="' + (360 + 50 * Math.cos(a)).toFixed(1) + '" cy="' + (150 + 50 * Math.sin(a)).toFixed(1) + '" r="20"/>'; }
      return ['<circle cx="360" cy="150" r="90"/><path d="M160 190h120v72H160z"/><path d="M160 170l120-20v18l-120 22z"/>',
        n + '<path stroke-width="10" stroke-dasharray="4 8" opacity=".6" d="M420 216q60 50 160 30"/><path d="M160 190h120v72H160zM160 170l120-20v18l-120 22z"/>' +
        '<path stroke="' + RED + '" stroke-width="5" d="M180 186l14-22M214 180l14-22M248 175l14-22"/>'];
    },
    vinyl: function () {
      return ['<circle cx="300" cy="160" r="100" fill="#0d0e10"/>',
        '<circle cx="300" cy="160" r="100"/><circle cx="300" cy="160" r="80" stroke-width="1" opacity=".5"/><circle cx="300" cy="160" r="62" stroke-width="1" opacity=".5"/>' +
        '<circle cx="300" cy="160" r="30" fill="' + RED + '" fill-opacity=".85" stroke="' + RED + '"/><circle cx="300" cy="160" r="4" fill="#0b0c0d"/>' +
        '<circle cx="448" cy="70" r="12"/><path d="M448 82v22l-64 106-12 14"/>'];
    },
    wave: function (R) {
      var n = '';
      for (var i = 0; i < 44; i++) {
        var x = 150 + i * 8, hgt = 10 + Math.abs(Math.sin(i * .45)) * 70 * (.5 + R() * .5);
        n += '<path stroke-width="4" ' + (i > 26 && i < 32 ? 'stroke="' + RED + '" ' : '') + 'd="M' + x + ' ' + (160 - hgt).toFixed(0) + 'v' + (hgt * 2).toFixed(0) + '"/>';
      }
      return ['', n];
    },
    screen: function () {
      return ['<rect x="190" y="66" width="260" height="164" rx="10"/><path d="M300 230l-20 32h80l-20-32z"/>',
        '<rect x="190" y="66" width="260" height="164" rx="10"/><rect x="204" y="80" width="232" height="120" rx="4" stroke-width="1.4"/><path d="M302 112l48 28-48 28z"/>' +
        '<path stroke-width="3" opacity=".5" d="M210 214h220"/><path stroke-width="3" stroke="' + RED + '" d="M210 214h92"/><path d="M280 262h80"/>'];
    },
    saturn: function () {
      var t = 'rotate(-14 330 150)';
      return ['<path transform="' + t + '" fill="none" stroke="' + LIME + '" stroke-width="2.4" opacity=".45" d="M190 150a140 34 0 0 1 280 0"/><circle cx="330" cy="150" r="70"/>',
        '<circle cx="330" cy="150" r="70"/><path stroke-width="1.4" opacity=".6" d="M268 126q62-12 124 0M262 152q68-8 136 0M270 178q60-8 120 0"/><path transform="' + t + '" d="M190 150a140 34 0 0 0 280 0"/><circle cx="486" cy="74" r="12"/>'];
    },
    telescope: function () {
      return ['<g transform="rotate(-28 320 170)"><rect x="230" y="152" width="190" height="38" rx="6"/><rect x="420" y="145" width="26" height="52" rx="4"/></g>',
        '<g transform="rotate(-28 320 170)"><rect x="230" y="152" width="190" height="38" rx="6"/><rect x="420" y="145" width="26" height="52" rx="4"/></g>' +
        '<path d="M320 182l-50 80M320 182l50 80M320 182v80"/><circle cx="320" cy="182" r="8"/><circle cx="170" cy="92" r="34"/><circle cx="160" cy="84" r="6" stroke-width="1.4"/><circle cx="182" cy="104" r="4" stroke-width="1.4"/>'];
    },
    atom: function () {
      return ['<circle cx="320" cy="160" r="20"/>',
        '<circle cx="320" cy="160" r="20"/><ellipse cx="320" cy="160" rx="130" ry="42"/><ellipse cx="320" cy="160" rx="130" ry="42" transform="rotate(60 320 160)"/><ellipse cx="320" cy="160" rx="130" ry="42" transform="rotate(-60 320 160)"/>' +
        '<circle cx="450" cy="160" r="6" fill="' + LIME + '"/><circle cx="255" cy="47" r="6" fill="' + RED + '" stroke="' + RED + '"/><circle cx="255" cy="273" r="6" fill="' + LIME + '"/>'];
    },
    column: function () {
      var s = '<path d="M200 100l120-40 120 40z"/><rect x="200" y="100" width="240" height="16"/><rect x="190" y="246" width="260" height="16"/>', n = '<path d="M200 100l120-40 120 40zM200 116h240M190 246h260M190 262h260"/>';
      [220, 280, 336, 396].forEach(function (x) { s += '<rect x="' + x + '" y="116" width="24" height="130"/>'; n += '<path stroke-width="1.6" d="M' + x + ' 116v130M' + (x + 24) + ' 116v130M' + (x + 12) + ' 124v114"/>'; });
      return [s, n];
    },
    chart: function () {
      var s = '', hs = [50, 72, 100, 92, 140];
      hs.forEach(function (h, i) { s += '<rect x="' + (200 + i * 50) + '" y="' + (262 - h) + '" width="34" height="' + h + '"/>'; });
      return [s, '<path stroke-width="2" d="M180 262h280M180 262V70"/><path d="M190 220l50-24 50-30 50 6 50-56 50-30"/><path d="M426 82l14 4-4 15"/><circle cx="290" cy="166" r="5"/><circle cx="390" cy="116" r="5" stroke="' + RED + '"/>'];
    },
    mountain: function () {
      var r = 'M110 262 260 108l80 80 70-60 130 134', t = '';
      [150, 180, 470, 505, 530].forEach(function (x, i) { var h = 30 + (i % 2) * 14; t += 'M' + x + ' 262l-12 0 12-' + h + ' 12 ' + h + 'z'; });
      return ['<path d="' + r + 'z"/><path d="' + t + '"/>', '<path d="' + r + '"/><path stroke-width="2" d="M240 128l20-20 20 20M398 140l12-12 12 12"/><path stroke-width="1.8" d="' + t + '"/><circle cx="470" cy="80" r="20"/>'];
    },
    road: function () {
      return ['<path d="M60 262l110-70 80 40 70-30 90 40 80-46 90 66z"/>',
        '<path d="M60 262l110-70 80 40 70-30 90 40 80-46 90 66"/><path d="M316 262 150 360M324 262l166 98"/><path stroke-width="3" stroke-dasharray="10 14" d="M320 266v94"/><circle cx="460" cy="96" r="26" stroke="' + RED + '"/>'];
    },
    home: function () {
      return ['<path d="M240 262v-92l80-60 80 60v92z"/><path d="M450 262v-40" /><circle cx="455" cy="196" r="34"/>',
        '<path d="M226 180l94-76 94 76M240 262v-92M400 262v-92M298 262v-46h44v46"/><rect x="262" y="180" width="30" height="26" fill="' + LIME + '" fill-opacity=".85"/><rect x="348" y="180" width="30" height="26"/><path d="M363 180v26M348 193h30"/><circle cx="455" cy="196" r="34"/><path d="M455 230v32"/>'];
    },
    pc: function () {
      return ['<rect x="170" y="88" width="190" height="122" rx="6"/><path d="M250 210h30l8 40h-46z"/><rect x="384" y="104" width="92" height="158" rx="6"/>',
        '<rect x="170" y="88" width="190" height="122" rx="6"/><rect x="182" y="100" width="166" height="96" rx="2" stroke-width="1.4"/><path d="M226 254h78M250 210l-8 40M280 210l8 40"/>' +
        '<rect x="384" y="104" width="92" height="158" rx="6"/><circle cx="430" cy="150" r="20"/><circle cx="430" cy="208" r="20"/><path stroke-width="1.4" d="M430 130v40M410 150h40M430 188v40M410 208h40"/><circle cx="398" cy="118" r="3" fill="' + RED + '" stroke="' + RED + '"/>' +
        '<path stroke-width="3" opacity=".6" d="M198 120h70M198 136h110M198 152h50"/>'];
    },
    lock: function () {
      return ['<rect x="260" y="150" width="120" height="110" rx="12"/>',
        '<rect x="260" y="150" width="120" height="110" rx="12"/><path d="M285 150v-34a35 35 0 0 1 70 0v34"/><circle cx="320" cy="196" r="12"/><path d="M320 208v22"/>' +
        '<text x="180" y="110" fill="' + LIME + '" stroke="none" opacity=".5" font-family="monospace" font-size="16">1011</text><text x="420" y="230" fill="' + LIME + '" stroke="none" opacity=".5" font-family="monospace" font-size="16">0110</text>'];
    },
    plant: function () {
      var leaf = 'M320 196c-4-34-24-54-56-58 4 32 24 52 56 58zM320 180c4-40 28-62 64-64-4 36-28 58-64 64zM320 196V96';
      return ['<path d="M266 196h108l-14 66h-80z"/>', '<path d="M266 196h108l-14 66h-80z"/><path d="' + leaf + '"/>' +
        '<path stroke-width="2" d="M356 200v40M356 220h70"/><rect x="426" y="204" width="66" height="44" rx="4"/><circle cx="446" cy="226" r="4" fill="' + LIME + '"/>' +
        '<path stroke="' + RED + '" stroke-width="2" d="M210 120c-8 12-12 18-12 24a12 12 0 0 0 24 0c0-6-4-12-12-24z"/>'];
    },
    signal: function () {
      return ['<path d="M250 262l40-90h20l40 90z"/><ellipse cx="300" cy="120" rx="66" ry="24" transform="rotate(-24 300 120)"/>',
        '<path d="M250 262l40-90h20l40 90M300 172v-40"/><ellipse cx="300" cy="120" rx="66" ry="24" transform="rotate(-24 300 120)"/><path d="M300 120l40-44"/><circle cx="342" cy="74" r="5"/>' +
        '<path stroke-width="2.4" d="M376 60a40 40 0 0 1 14 44M398 42a70 70 0 0 1 22 76M422 24a100 100 0 0 1 28 110"/><path stroke="' + RED + '" stroke-width="2" d="M150 200h20l8-16 10 30 10-40 10 26h30"/>'];
    },
    coil: function () {
      var n = '<path d="M150 190h70M420 190h70"/>';
      for (var i = 0; i < 9; i++) n += '<ellipse cx="' + (240 + i * 20) + '" cy="190" rx="10" ry="46"/>';
      return ['<rect x="190" y="96" width="110" height="34" rx="4"/><rect x="300" y="96" width="70" height="34" rx="4" fill="' + RED + '" fill-opacity=".55"/>',
        n + '<rect x="190" y="96" width="180" height="34" rx="4"/><path d="M300 96v34"/><text x="244" y="119" fill="#f1f1ee" stroke="none" font-family="Arial,sans-serif" font-weight="700" font-size="16">N</text><text x="332" y="119" fill="#f1f1ee" stroke="none" font-family="Arial,sans-serif" font-weight="700" font-size="16">S</text>' +
        '<path d="M150 190v50h340v-50"/><circle cx="320" cy="250" r="22"/><path d="M320 250l12-14"/><path stroke-width="1.6" d="M160 80l14 10M480 80l-14 10"/>'];
    },
    book: function () {
      var l = 'M320 110c-30-16-70-20-110-12v150c40-8 80-4 110 12zM320 110c30-16 70-20 110-12v150c-40-8-80-4-110 12z';
      return ['<path d="' + l + '"/>', '<path d="' + l + 'M320 110v150"/><path stroke-width="1.4" opacity=".7" d="M232 128c26-4 52-1 72 8M232 150c26-4 52-1 72 8M232 172c26-4 52-1 72 8M336 136c20-9 46-12 72-8M336 158c20-9 46-12 72-8"/>' +
        '<path stroke="' + RED + '" d="M392 98v40l8-8 8 8V98"/><circle cx="320" cy="70" r="6"/><path stroke-width="1.6" d="M320 52v-10M296 60l-8-6M344 60l8-6"/>'];
    },
    bulb: function () {
      var b = 'M320 64a62 62 0 0 0-36 112c8 7 12 16 12 26h48c0-10 4-19 12-26a62 62 0 0 0-36-112z';
      return ['<path d="' + b + '"/><rect x="296" y="202" width="48" height="40" rx="6"/>', '<path d="' + b + '"/><path d="M296 214h48M298 228h44M306 242h28M306 176l8-50 6 20 6-20 8 50"/>' +
        '<path stroke-width="2" d="M230 126h-26M410 126h26M252 66l-18-18M388 66l18-18M320 40V18"/>'];
    },
    forest: function () {
      var t = '';
      [[150, 70], [195, 96], [240, 60], [430, 64], [475, 92], [520, 74]].forEach(function (p) { t += 'M' + p[0] + ' 262l-' + (p[1] / 3).toFixed(0) + ' 0 ' + (p[1] / 3).toFixed(0) + '-' + p[1] + ' ' + (p[1] / 3).toFixed(0) + ' ' + p[1] + 'z'; });
      var h = 'M290 232h56l14-10 6-16h8l-2 14-8 14v30M296 232l-6 30M340 232l4 30M300 232c-14 0-16 10-20 22';
      return ['<path d="' + t + '"/><ellipse cx="330" cy="286" rx="120" ry="12" fill="#0e1a1e"/>', '<path stroke-width="1.8" d="' + t + '"/><path d="' + h + '"/><circle cx="330" cy="120" r="30" stroke="' + RED + '"/><path stroke-width="1.4" opacity=".6" d="M230 286h200M260 296h140"/>'];
    },
    solar: function () {
      var s = '', n = '<circle cx="450" cy="92" r="28"/><path stroke-width="2" d="M450 48v-14M450 136v14M406 92h-14M494 92h14M419 61l-10-10M481 61l10-10M419 123l-10 10M481 123l10 10"/>';
      for (var i = 0; i < 3; i++) {
        var x = 150 + i * 110, p = 'M' + x + ' 200h90l24 56h-90z';
        s += '<path d="' + p + '"/>';
        n += '<path d="' + p + '"/><path stroke-width="1.2" d="M' + (x + 30) + ' 200l24 56M' + (x + 60) + ' 200l24 56M' + (x + 8) + ' 219h90M' + (x + 16) + ' 238h90"/>';
      }
      return [s, n];
    }
  };

  var cache = {};
  VY.art = function (motif, key, acc) {
    acc = acc || LIME;
    var ck = motif + '|' + key + '|' + acc;
    if (cache[ck]) return cache[ck];
    var R = rng(ck), f = M[motif] || M.atom, parts = f(R);
    var gx = (170 + R() * 300).toFixed(0), gy = (90 + R() * 70).toFixed(0), dx = ((R() - .5) * 60).toFixed(0);
    var stars = '', city = '', grid = '';
    var space = /saturn|telescope|kids|atom|mountain|road|signal|forest/.test(motif) || R() < .35;
    if (space) for (var i = 0; i < 46; i++) stars += '<circle cx="' + (R() * 640).toFixed(0) + '" cy="' + (R() * 200).toFixed(0) + '" r="' + (R() * 1.3 + .3).toFixed(1) + '" opacity="' + (R() * .7 + .2).toFixed(2) + '"/>';
    var x = -10;
    while (x < 650) {
      var w = 18 + R() * 44, hh = 14 + R() * 70;
      city += '<rect x="' + x.toFixed(0) + '" y="' + (262 - hh).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + hh.toFixed(0) + '"/>';
      if (R() < .5) city += '<rect x="' + (x + 5).toFixed(0) + '" y="' + (268 - hh).toFixed(0) + '" width="3" height="3" fill="' + (R() < .25 ? RED : acc) + '" opacity=".7"/>';
      x += w + 2;
    }
    for (var g = -8; g <= 16; g++) grid += 'M320 262L' + (320 + g * 70 - 280) + ' 360';
    [268, 278, 292, 312, 340].forEach(function (y) { grid += 'M0 ' + y + 'H640'; });
    var sl = (440 + R() * 160).toFixed(0);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17191d"/><stop offset=".72" stop-color="#0c0d0f"/><stop offset="1" stop-color="#060708"/></linearGradient>' +
      '<radialGradient id="g"><stop offset="0" stop-color="' + acc + '" stop-opacity=".30"/><stop offset=".5" stop-color="' + acc + '" stop-opacity=".07"/><stop offset="1" stop-color="' + acc + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="r"><stop offset="0" stop-color="' + RED + '" stop-opacity=".22"/><stop offset="1" stop-color="' + RED + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2d33"/><stop offset="1" stop-color="#111215"/></linearGradient>' +
      '<radialGradient id="v" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>' +
      '<filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter></defs>' +
      '<rect width="640" height="360" fill="url(#b)"/><circle cx="' + gx + '" cy="' + gy + '" r="260" fill="url(#g)"/><circle cx="' + (640 - gx) + '" cy="250" r="200" fill="url(#r)"/>' +
      '<g fill="#fff">' + stars + '</g><g fill="#0f1114">' + city + '</g>' +
      '<rect y="262" width="640" height="98" fill="#08090a"/><path d="' + grid + '" stroke="' + acc + '" stroke-opacity=".16" stroke-width="1"/>' +
      '<g transform="translate(' + dx + ' 0)"><g fill="url(#p)" stroke="#33363d" stroke-width="1.5">' + parts[0] + '</g>' +
      '<g fill="none" stroke="' + acc + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#f)" opacity=".75">' + parts[1] + '</g>' +
      '<g fill="none" stroke="' + acc + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + parts[1] + '</g></g>' +
      '<path d="M' + sl + ' 0h7l-60 150h-3zM' + (+sl + 26) + ' 20h3l-52 128h-2z" fill="' + acc + '" opacity=".55"/>' +
      '<rect width="640" height="360" fill="url(#v)"/></svg>';
    cache[ck] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    return cache[ck];
  };
})();
