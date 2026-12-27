/* Penyimpan offline.
   Naskah dan tampilan selalu dicoba dari internet dulu, jadi perubahan di GitHub langsung terlihat.
   Berkas besar (musik, pustaka, huruf, gambar) diambil dari simpanan. Kalau salah satunya diganti,
   naikkan angka VERSI supaya semua perangkat mengunduh ulang. */
var VERSI = "mcr-1";
var KECIL = ["./", "index.html", "gaya.css", "acara.js", "game.js", "mcr.js", "studio.js", "offline.js", "manifest.webmanifest"];
var BESAR = ["huruf/huruf.css", "huruf/barlow-400.woff2", "huruf/barlow-500.woff2", "huruf/barlow-600.woff2", "huruf/barlow-700.woff2",
  "huruf/barlow-condensed-600.woff2", "huruf/barlow-condensed-700.woff2", "huruf/barlow-condensed-800.woff2",
  "img/logo-smkn7.png", "img/ikon-192.png", "img/ikon-512.png", "pustaka/three.min.js", "pustaka/jspdf.umd.min.js",
  "musik/lagu-mars.js", "musik/suara-berita.js", "musik/suara-kopi.js", "musik/suara-nikah.js"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) {
    return c.addAll(KECIL.concat(BESAR).map(function (u) { return new Request(u, { cache: "reload" }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  /* hanya simpanan lama milik permainan ini yang dihapus */
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return /^mcr-/.test(n) && n !== VERSI; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.href.indexOf(self.registration.scope) !== 0) return;
  var nama = u.href.split(/[?#]/)[0].slice(self.registration.scope.length) || "./", besar = BESAR.indexOf(nama) >= 0;
  if (!besar && KECIL.indexOf(nama) < 0) return;
  e.respondWith(caches.open(VERSI).then(function (c) {
    return c.match(nama).then(function (ada) {
      if (besar && ada) return ada;
      var ambil = fetch(nama, { cache: "no-cache" }).then(function (h) { if (h.ok) { c.put(nama, h.clone()); return h; } return ada || h; });
      if (!ada) return ambil;
      /* internet lambat: setelah 3 detik pakai simpanan */
      return Promise.race([ambil.catch(function () { return ada; }), new Promise(function (s) { setTimeout(function () { s(ada); }, 3000); })]);
    });
  }));
});
