/* VYCTORY Satranç — bilgisayar rakibi arka planda (Web Worker) düşünür, sayfa donmaz. */
importScripts('chess-core.js');
self.onmessage = function (e) {
  var d = e.data, g = new self.VYChess.Game(d.fen);
  for (var i = 0; i < d.moves.length; i++) g.move(d.moves[i]);
  var r = self.VYChess.think(g, d.level);
  self.postMessage({ id: d.id, hint: !!d.hint, uci: r ? r.uci : null, score: r ? r.score : 0, depth: r ? r.depth : 0 });
};
