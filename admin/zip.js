/* VYCTORY Admin — küçük ZIP aracı (yedek indirme / geri yükleme için).
   Dış kütüphane kullanmaz. Yazarken sıkıştırmasız (store) ZIP üretir;
   okurken hem sıkıştırmasız hem de standart (deflate) ZIP'leri açar. */
(function () {
  'use strict';
  var TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(u8, crc) {
    crc = (crc === undefined ? 0 : crc) ^ -1;
    for (var i = 0; i < u8.length; i++) crc = (crc >>> 8) ^ TABLE[(crc ^ u8[i]) & 0xFF];
    return (crc ^ -1) >>> 0;
  }
  function dosTime(d) {
    return {
      time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
      date: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
    };
  }

  /* entries: [{ name: 'klasor/dosya.jpg', data: Blob | Uint8Array | string }] → Blob */
  async function write(entries) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0, now = dosTime(new Date());
    for (var i = 0; i < entries.length; i++) {
      var en = entries[i], nameB = enc.encode(en.name), data;
      if (typeof en.data === 'string') data = enc.encode(en.data);
      else if (en.data instanceof Uint8Array) data = en.data;
      else data = new Uint8Array(await en.data.arrayBuffer());
      if (offset + data.length > 0xF0000000) throw new Error('Yedek 4 GB sınırını aşıyor.');
      var crc = crc32(data), lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, now.time, true); lh.setUint16(12, now.date, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nameB.length, true); lh.setUint16(28, 0, true);
      parts.push(lh.buffer, nameB, data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, now.time, true); ch.setUint16(14, now.date, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nameB.length, true);
      ch.setUint16(30, 0, true); ch.setUint16(32, 0, true); ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true);
      ch.setUint32(42, offset, true);
      central.push(ch.buffer, nameB);
      offset += 30 + nameB.length + data.length;
    }
    var cdSize = central.reduce(function (s, p) { return s + (p.byteLength || p.length); }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [end.buffer]), { type: 'application/zip' });
  }

  /* Blob → [{ name, read(): Promise<Uint8Array> }] */
  async function read(blob) {
    var buf = new Uint8Array(await blob.arrayBuffer()), dv = new DataView(buf.buffer), dec = new TextDecoder();
    var eocd = -1;
    for (var i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Bu dosya geçerli bir ZIP değil.');
    var count = dv.getUint16(eocd + 10, true), p = dv.getUint32(eocd + 16, true), out = [];
    for (var n = 0; n < count; n++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('ZIP içindekiler okunamadı.');
      var method = dv.getUint16(p + 10, true), crc = dv.getUint32(p + 16, true), csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true);
      var nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      var name = dec.decode(buf.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + el + cl;
      if (name.slice(-1) === '/') continue;
      (function (name, method, crc, csize, usize, lo) {
        out.push({
          name: name, size: usize,
          read: async function () {
            var start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), raw = buf.subarray(start, start + csize), data;
            if (method === 0) data = raw;
            else if (method === 8 && typeof DecompressionStream !== 'undefined') {
              var ds = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
              data = new Uint8Array(await new Response(ds).arrayBuffer());
            } else throw new Error('Desteklenmeyen sıkıştırma: ' + name);
            if (data.length !== usize || crc32(data) !== crc) throw new Error('Bozuk dosya: ' + name);
            return data;
          }
        });
      })(name, method, crc, csize, usize, lo);
    }
    return out;
  }

  window.VYZip = { write: write, read: read, crc32: crc32 };
})();
