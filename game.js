/* Mesin permainan Ruang Kendali Siaran */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  function muat(k, d) { try { var v = localStorage.getItem("rks_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function simpan(k, v) { try { localStorage.setItem("rks_" + k, JSON.stringify(v)); } catch (e) { } }
  function info(t) { $("info").textContent = t; $("info").classList.add("ada"); clearTimeout(info.w); info.w = setTimeout(function () { $("info").classList.remove("ada"); }, 2800); }
  var siapa = { rara: "Rara", bima: "Bima", dimas: "Dimas", sari: "Sari", arga: "Arga", nadia: "Nadia", vokalis: "Vokalis", laras: "Laras", bagas: "Bagas", ibu: "Ibu", bapak: "Saksi dan orang tua", pembawa: "Pembawa acara" }, nada = { rara: 330, bima: 175, dimas: 205, sari: 300, arga: 160, nadia: 350, laras: 320, bagas: 180, ibu: 270, bapak: 140, pembawa: 220 };
  var NAMA_GANGGU = { kru: "ada kru masuk gambar", boom: "mikrofon boom terlihat", fokus: "gambar tidak fokus", geser: "kamera masih bergerak" };
  var S = { fase: "mcr", mode: "solo", tk: 0, t: 0, jam: 0, pgm: 0, pvw: 0 }, rekor = muat("rekor", {}), bersuara = muat("suara", true);

  /* ================= SUARA ================= */
  var A = { ctx: null };
  A.buka = function () {
    if (!A.ctx) { try { var C = window.AudioContext || window.webkitAudioContext; A.ctx = new C(); A.out = A.ctx.createGain(); A.komp = A.ctx.createDynamicsCompressor(); A.out.connect(A.komp); A.komp.connect(A.ctx.destination);
      var n = A.ctx.sampleRate, b = A.ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; A.derau = b; } catch (e) { return; } }
    A.out.gain.value = bersuara ? .55 : 0; if (A.ctx.state === "suspended") A.ctx.resume().catch(function () { });
  };
  A.nada = function (f, w, l, v, tipe, o) {
    if (!A.ctx || !bersuara) return; o = o || {}; var s = A.ctx.createOscillator(), g = A.ctx.createGain(), akhir = s; w = Math.max(A.ctx.currentTime, w); s.type = tipe || "sine"; s.frequency.setValueAtTime(f, w); if (o.ke) s.frequency.exponentialRampToValueAtTime(o.ke, w + l);
    if (o.lp) { var p = A.ctx.createBiquadFilter(); p.type = "lowpass"; p.frequency.value = o.lp; s.connect(p); akhir = p; }
    if (o.bp) { var q = A.ctx.createBiquadFilter(); q.type = "bandpass"; q.frequency.value = o.bp; q.Q.value = 1.4; s.connect(q); akhir = q; }
    if (o.getar) { var lf = A.ctx.createOscillator(), lg = A.ctx.createGain(); lf.frequency.value = 5.6; lg.gain.value = f * .012; lf.connect(lg); lg.connect(s.frequency); lf.start(w + .12); lf.stop(w + l + .1); }
    g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + (o.a || .006)); if (o.tahan) g.gain.setValueAtTime(v, w + l * .7); g.gain.exponentialRampToValueAtTime(.0008, w + l); akhir.connect(g); g.connect(A.out); s.start(w); s.stop(w + l + .03);
  };
  A.desis = function (w, l, v, hp) { if (!A.ctx || !bersuara) return; var s = A.ctx.createBufferSource(), f = A.ctx.createBiquadFilter(), g = A.ctx.createGain(); s.buffer = A.derau; f.type = "highpass"; f.frequency.value = hp; w = Math.max(A.ctx.currentTime, w); g.gain.setValueAtTime(v, w); g.gain.exponentialRampToValueAtTime(.0008, w + l); s.connect(f); f.connect(g); g.connect(A.out); s.start(w, Math.random() * .5); s.stop(w + l + .02); };
  A.kini = function () { return A.ctx ? A.ctx.currentTime : 0; };
  A.efek = function (j) {
    var w = A.kini(); if (j === "potong") { A.nada(1500, w, .03, .12, "square"); } else if (j === "tepat") { A.nada(880, w, .1, .16, "triangle"); A.nada(1320, w + .07, .16, .16, "triangle"); } else if (j === "salah") { A.nada(150, w, .28, .2, "sawtooth", { lp: 700 }); }
    else if (j === "hitung") A.nada(700, w, .1, .2); else if (j === "mulai") A.nada(1050, w, .4, .2); else if (j === "nama") { A.nada(520, w, .09, .14, "triangle"); A.nada(780, w + .06, .14, .14, "triangle"); }
  };
  A.jingle = function (id) { var w = A.kini() + .02, n = id === "nikah" ? [65, 69, 72, 76, 77, 76, 72, 69] : id === "kopi" ? [60, 64, 67, 71, 72, 71, 67, 64] : [62, 69, 74, 69, 77, 74, 81, 86]; n.forEach(function (m, i) { var f = 440 * Math.pow(2, (m - 69) / 12), l = w + i * (id === "kopi" ? .34 : .2); A.nada(f, l, id === "kopi" ? .9 : .5, .13, "triangle"); if (i % 2 === 0) A.nada(f / 4, l, .6, .16, "sine"); }); };
  /* lagu cadangan, hanya kalau berkas lagu tidak bisa diputar */
  var AKOR = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  var MEL = { vokal: [69, 0, 72, 74, 0, 72, 69, 0, 67, 0, 69, 0, 64, 0, 0, 0, 69, 0, 72, 74, 0, 76, 74, 0], chorus: [76, 0, 76, 74, 72, 0, 74, 0, 72, 0, 69, 72, 0, 74, 0, 0, 76, 0, 79, 76, 74, 0, 72, 0], gitar: [69, 72, 74, 76, 79, 76, 74, 72, 77, 76, 72, 69, 72, 74, 76, 0, 81, 79, 76, 74, 76, 72, 74, 69] };
  A.langkah = function (n, lagu, rel, w) {
    var a = AKOR[Math.floor(n / 8) % 4], penuh = lagu === "chorus", b = rel % 8;
    if (lagu === "akhir" && rel > 0) { if (rel === 8) { } return; }
    if (lagu === "akhir") { a = AKOR[0]; a.concat([69]).forEach(function (m) { A.nada(hz(m), w, 4, .09, "sawtooth", { lp: 1600 }); }); A.nada(hz(33), w, 3.5, .3, "triangle"); A.desis(w, 2.5, .22, 5000); A.nada(130, w, .3, .7, "sine", { ke: 42 }); return; }
    if (b % 4 === 0 || (penuh && b === 3) || lagu === "drum") A.nada(140, w, .2, .62, "sine", { ke: 44 });
    if (b % 4 === 2) { A.desis(w, .16, .28, 1500); A.nada(190, w, .09, .18, "triangle"); }
    A.desis(w, .045, b % 2 ? .055 : .1, 7500);
    if (lagu === "drum") { [0, .15].forEach(function (d, i) { A.nada([210, 170, 130, 100][(rel + i) % 4], w + d, .2, .34, "sine", { ke: 70 }); }); if (b % 4 === 0) A.desis(w, .7, .13, 5000); }
    if (rel === 0) A.desis(w, 1.2, .16, 5000);
    A.nada(hz(a[0] - 24 + (b === 6 ? 7 : 0)), w, .26, .24, "sawtooth", { lp: 420 });
    if (b === 0 || (penuh && b === 4)) a.forEach(function (m) { A.nada(hz(m), w, penuh ? 1.2 : 2.3, penuh ? .06 : .034, "sawtooth", { lp: penuh ? 2200 : 1100, a: .05 }); });
    if (lagu !== "gitar" && b % 2) A.nada(hz(a[(b - 1) / 2 % 3] + 12), w, .2, .04, "square", { lp: 2400 });
    var m = MEL[lagu] && MEL[lagu][rel % 24]; if (m) { if (lagu === "gitar") { A.nada(hz(m), w, .36, .12, "sawtooth", { lp: 2600, getar: 1 }); A.nada(hz(m) * 1.004, w, .36, .1, "square", { lp: 1900 }); } else { [700, 1200, 2600].forEach(function (f, i) { A.nada(hz(m), w, .55, [.34, .22, .07][i], "sawtooth", { bp: f, getar: 1, a: .04, tahan: 1 }); }); } }
  };

  /* iringan lembut untuk pernikahan */
  var LEMBUT = [[53, 60, 64, 69], [50, 57, 60, 65], [46, 53, 62, 65], [48, 55, 64, 70]];
  A.lembut = function (n, w) { var a = LEMBUT[Math.floor(n / 8) % 4], q = [0, 1, 2, 3, 2, 1, 3, 2][n % 8]; if (n % 8 === 0) { a.forEach(function (m) { A.nada(hz(m), w, 3.5, .022, "sawtooth", { lp: 700, a: .7 }); }); A.nada(hz(a[0] - 12), w, 3, .1, "sine", { a: .05 }); } A.nada(hz(a[q] + 12), w, 1.3, .05, "triangle"); };
  /* lagu diputar lewat jalur suara yang sama dengan efek tombol. Jam permainan mengikuti posisi lagunya,
     jadi ketukan tidak pernah bergeser. */
  var L = { buf: null, src: null, gagal: false, proses: false, atur: 0, nol: 0 };
  L.buka = function () {
    var id = S.acara ? S.acara.id : ""; if (L.id !== id) { L.henti(); L.id = id; L.buf = null; L.proses = L.gagal = false; }
    var data = id === "konser" ? window.LAGU_DATA : ((window.SUARA || {})[id] || {}).data; if (L.buf || L.proses || L.gagal || !A.ctx) return; if (!data) { if (document.readyState === "complete") L.gagal = true; return; }
    L.proses = true; try {
      var s = atob(data), n = s.length, u = new Uint8Array(n); while (n--) u[n] = s.charCodeAt(n);
      A.ctx.decodeAudioData(u.buffer, function (b) { if (L.id === id) { L.buf = b; L.proses = false; } }, function () { if (L.id === id) L.gagal = true; });
    } catch (e) { L.gagal = true; }
  };
  L.henti = function () { if (L.src) { try { L.src.stop(); } catch (e) { } L.src.disconnect(); L.src = null; } };
  L.volume = function () { if (L.gain) L.gain.gain.value = bersuara ? (L.id === "konser" ? .8 : 1) : 0; };
  L.main = function (t) {
    L.henti(); if (!L.gain) { L.gain = A.ctx.createGain(); L.gain.connect(A.ctx.destination); } L.volume();
    L.src = A.ctx.createBufferSource(); L.src.buffer = L.buf; L.src.connect(L.gain); L.src.start(0, t); L.nol = A.ctx.currentTime - t; L.atur = performance.now();
  };
  /* posisi lagu yang sedang terdengar, sudah dikurangi jeda pengeras suara */
  L.posisi = function () { return A.ctx.currentTime - L.nol - Math.min(.3, A.ctx.outputLatency || A.ctx.baseLatency || 0); };
  L.ikut = function (t) {
    if (L.gagal) return t; if (!L.buf) { L.buka(); return t; } if (t < 0 || t > L.buf.duration - .06) { L.henti(); return t; } if (A.ctx.state !== "running") return t;
    if (!L.src) { L.main(t); return t; } var d = L.posisi() - t; if (Math.abs(d) < .35) return t + d * .12;
    if (performance.now() - L.atur > 900) L.main(t); return t;
  };
  /* nomor ketukan (pecahan) pada detik t, dan sebaliknya */
  var KT = LAGU.ketukan, JK = (KT[KT.length - 1] - KT[0]) / (KT.length - 1);
  function ketukKe(t) { if (t <= KT[0]) return (t - KT[0]) / JK; var a = 0, b = KT.length - 1; if (t >= KT[b]) return b + (t - KT[b]) / JK; while (b - a > 1) { var m = (a + b) >> 1; if (KT[m] <= t) a = m; else b = m; } return a + (t - KT[a]) / (KT[b] - KT[a]); }
  function waktuKetuk(n) { var a = Math.floor(n); if (a >= KT.length - 1) return KT[KT.length - 1] + (n - KT.length + 1) * JK; return KT[a] + (n - a) * (KT[a + 1] - KT[a]); }

  /* ================= MENU ================= */
  $("nama").value = muat("nama", ""); $("kelas").value = muat("kelas", ""); $("timA").value = muat("timA", "Tim Merah"); $("timB").value = muat("timB", "Tim Hijau"); $("pro").checked = muat("pro", false);
  function modeMain(m) { S.mode = m; document.querySelectorAll("#mode button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.m === m)); }); $("isiSolo").hidden = m !== "solo"; $("isiTim").hidden = m !== "tim"; $("galat").textContent = ""; }
  document.querySelectorAll("#mode button").forEach(function (b) { b.onclick = function () { modeMain(b.dataset.m); }; });
  $("form").onsubmit = function (e) { e.preventDefault(); };
  var gambarKecil = {};
  function daftarAcara() {
    $("acara").innerHTML = ACARA.map(function (a, i) { var b = rekor[a.id + S.tk], d = a.adegan.reduce(function (n, x) { return n + x.d; }, 0); return '<button type="button" data-i="' + i + '">' + (gambarKecil[a.id] ? '<img alt="" src="' + gambarKecil[a.id] + '">' : '<i class="kosong"></i>') + "<b>" + esc(a.judul) + "</b><em>" + (b != null ? "Terbaik " + b : "") + "</em><span>" + esc(a.jenis) + ", " + Math.round(d) + " detik</span></button>"; }).join("");
    document.querySelectorAll("#acara button").forEach(function (b) { b.onclick = function () { pilih(+b.dataset.i); }; });
  }
  function pilihTingkat(n) { S.tk = n; simpan("tingkat", n); document.querySelectorAll("#tingkat button").forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === n)); }); $("ketTingkat").textContent = TINGKAT[n][1]; daftarAcara(); }
  document.querySelectorAll("#tingkat button").forEach(function (b, i) { b.onclick = function () { pilihTingkat(i); }; });
  function pilih(i) {
    var solo = S.mode === "solo", a = $(solo ? "nama" : "timA").value.trim(), b = $(solo ? "kelas" : "timB").value.trim();
    if (!a || !b) { $("galat").textContent = solo ? "Isi nama dan kelas dulu." : "Isi nama kedua tim dulu."; $(solo ? (a ? "kelas" : "nama") : (a ? "timB" : "timA")).focus(); return; }
    if (!solo && a.toLowerCase() === b.toLowerCase()) { $("galat").textContent = "Nama kedua tim harus berbeda."; return; }
    simpan(solo ? "nama" : "timA", a); simpan(solo ? "kelas" : "timB", b); S.pro = $("pro").checked; simpan("pro", S.pro);
    S.pemain = solo ? [a] : [a, b]; S.kelas = solo ? b : ""; S.giliran = 0; S.hasil = []; A.buka(); S.ke = i; bukaAcara();
  }
  function tampil(id) { ["mcr", "menu", "ruang", "hasil", "ulangan"].forEach(function (k) { $(k).hidden = k !== id; }); $("gl").style.visibility = id === "hasil" ? "hidden" : "visible"; Studio.bersih(); }

  /* ================= PERSIAPAN ================= */
  var TINGKAT = [["Mudah", "Hanya CUT. Pengarah acara menyebut nomor kamera, dan tombolnya menyala."], ["Sedang", "CUT, MIX, WIPE, dan DIP. Transisinya disebut, kameranya kamu yang pilih."], ["Sulit", "Semua transisi tanpa bantuan. Tentukan sendiri kamera dan transisinya dari aturan."]];
  function kol() { return [].slice.call(document.querySelectorAll(".kol")); }
  function pasangTombol(b, f) { b.addEventListener("pointerdown", function (e) { e.preventDefault(); b.classList.add("turun"); setTimeout(function () { b.classList.remove("turun"); }, 130); f(); }); b.addEventListener("click", function (e) { if (e.detail === 0) f(); }); }
  function bukaAcara() {
    var a = S.acara = ACARA[S.ke]; S.mulai = []; var n = 0; a.adegan.forEach(function (x) { S.mulai.push(n); n += x.d; }); S.total = n;
    Studio.pasang(a.id); S.fase = "brief"; S.pgm = 0; S.pvw = 0; S.i = -1; S.trans = null; S.tr = "cut"; Studio.adegan({}); for (var k = 0; k < 6; k++) Studio.ganggu(k);
    $("hAcara").textContent = a.judul; $("hPemain").textContent = S.pemain[S.giliran] + (S.kelas ? ", " + S.kelas : "") + ", " + TINGKAT[S.tk][0].toLowerCase(); $("lampu").textContent = "Siap"; $("lampu").className = "lampu"; $("skor").textContent = 0; rating(70);
    L.buka(); $("take").hidden = !S.pro; $("ruang").classList.toggle("pro", S.pro); $("ruang").classList.toggle("polos", !S.tk); $("ruang").classList.toggle("ruangbiasa", !S.pro); $("ruang").classList.add("persiapan"); $("trans").hidden = !S.tk; $("btnCg").hidden = !a.adegan.some(function (x) { return x.cg; }); $("btnCg").classList.remove("nyala"); $("jeda").disabled = true;
    $("bank").innerHTML = a.kamera.map(function (c, i) { var n = i + 1, nm = esc("Kamera " + n + ", " + c[0] + ", " + c[1]); return '<div class="kol" data-k="' + n + '"><div class="mon"><span class="ket"><b>' + esc(c[1]) + "</b><small>" + esc(c[0]) + '</small></span></div><button type="button" class="tut pk" aria-label="' + (S.pro ? "Program, " : "") + nm + '">' + n + "<small>" + (S.pro ? "Program" : esc(c[0])) + "</small></button>" + (S.pro ? '<button type="button" class="tut vk" aria-label="Preview, ' + nm + '">' + n + "<small>Preview</small></button>" : "") + "</div>"; }).join("");
    kol().forEach(function (d) { var k = +d.dataset.k; pasangTombol(d.querySelector(".pk"), function () { if (S.fase === "main") potong(k, S.pro ? "cut" : S.tr); }); if (S.pro) pasangTombol(d.querySelector(".vk"), function () { tekan(k); }); });
    var li = S.pro ? [["Hijau", "Tombol PREVIEW menyiapkan kamera.", "h"], ["TAKE", "Menayangkan PREVIEW ke penonton.", "m"]] : [["1 - 6", "Tekan tombol kamera untuk menayangkannya.", "m"]];
    if (S.tk) Object.keys(ATURAN).forEach(function (j) { li.push([ATURAN[j][0], ATURAN[j][1], "t"]); });
    if (!$("btnCg").hidden) li.push(["NAMA", "Tampilkan nama saat seseorang memperkenalkan diri.", "k"]);
    li.push(["Cek", "Hindari kamera yang kabur, bergerak, atau terhalang.", ""]);
    var peran = S.mode === "tim" ? "<p><b>Giliran " + esc(S.pemain[S.giliran]) + ".</b> Bagi peran: pembaca aba-aba, pemegang tombol kamera" + (S.tk ? ", pemegang tombol transisi" : "") + ($("btnCg").hidden ? "." : ", dan pemegang tombol NAMA.") + "</p>" : "";
    $("brief").innerHTML = "<h2>" + esc(a.judul) + "</h2><p>" + esc(a.ringkas) + " " + (S.tk ? (S.pro ? "Siapkan kamera, pilih transisi, lalu TAKE." : "<b>Pilih transisi dulu, lalu tekan kamera.</b>") : "Potong tepat saat situasinya berganti.") + " Lama siaran " + Math.round(n) + " detik.</p>" + peran + "<ul>" + li.map(function (l) { return '<li><b class="' + l[2] + '">' + l[0] + "</b><span>" + l[1] + "</span></li>"; }).join("") + '</ul><button type="button" class="utama" id="siarkan">Mulai siaran</button>';
    $("brief").hidden = false; $("siar").hidden = true; $("siarkan").onclick = mulai; $("lapisJeda").hidden = true; tampil("ruang"); $("ruang").scrollTop = 0; lampuKamera();
  }
  function mulai() {
    A.buka(); var a = S.acara; L.buka(); Object.assign(S, { fase: "main", t: -4.5, i: -1, pgm: 0, pvw: 0, trans: null, tr: "cut", skor: 0, combo: 0, nilai: 0, salah: 0, rate: 70, log: [], potongan: [], cgs: [], langkah: 0, abaKe: -1, hitung: 9, blip: 0, cgAkhir: -1 });
    S.log = a.adegan.map(function () { return { p: null }; }); $("brief").hidden = true; $("ruang").classList.remove("persiapan"); $("siar").hidden = false; $("bars").hidden = false; $("barsPvw").hidden = false; $("jeda").disabled = false; $("siapa").textContent = ""; $("ucapan").textContent = "Siaran segera dimulai."; $("abaTeks").textContent = S.tk === 2 && a.senyap ? "Ikuti rundown dan musiknya." : ""; $("cg").classList.remove("masuk");
    $("rundown").innerHTML = a.adegan.map(function (x) { return "<div><i></i><span>" + esc(x.r) + "</span></div>"; }).join(""); rundown(); lampuKamera(); $("ruang").scrollTop = 0; Studio.bersih();
  }

  /* ================= PENILAIAN ================= */
  function benar(i, k) { var x = S.acara.adegan[i]; return x.k.indexOf(k) >= 0 ? 2 : x.boleh && x.boleh.indexOf(k) >= 0 ? 1 : 0; }
  function rating(v) { S.rate = Math.max(0, Math.min(100, v)); $("rBar").style.width = S.rate + "%"; $("rNum").textContent = Math.round(S.rate); document.querySelector(".rating").classList.toggle("awas", S.rate < 40); }
  function vonis(t, k, b) { var v = $("vonis"); v.innerHTML = esc(t) + (k ? "<small>" + esc(k) + "</small>" : ""); v.className = "vonis"; void v.offsetWidth; v.className = "vonis main" + (b ? " buruk" : ""); }
  function catat(i, poin, teks, reaksi, k, tr) {
    var x = S.acara.adegan[i], l = S.log[i], ket = ""; l.trOk = !tr || !S.tk || tr === x.tr; l.tr = tr;
    if (!l.trOk) { poin = Math.max(20, poin - 40); teks = "Kamera tepat"; ket = "Transisinya seharusnya " + ATURAN[x.tr][0]; }
    l.p = poin; l.teks = teks; l.reaksi = reaksi; l.k = k; S.nilai += poin; S.combo = poin >= 70 ? S.combo + 1 : 0; S.skor += poin + (poin ? Math.min(S.combo, 10) * 5 : 0); $("skor").textContent = S.skor;
    rating(S.rate + (poin >= 100 ? 7 : poin >= 70 ? 4 : poin > 0 ? 1 : -9)); vonis(teks, ket || (S.combo > 2 ? S.combo + " berturut-turut" : ""), !poin); A.efek(poin >= 70 ? "tepat" : poin ? "potong" : "salah"); rundown();
  }
  function tekan(k) { if (S.fase !== "main") return; if (S.pro) { S.pvw = k; $("barsPvw").hidden = true; lampuKamera(); A.efek("potong"); } else potong(k, S.tr); }
  function pilihTr(j) { if (!S.tk) return; S.tr = j; lampuKamera(); A.efek("potong"); }
  function potong(k, tr) {
    if (S.fase !== "main" || !k || k === S.pgm) return; if (!S.tk) tr = "cut"; var i = Math.max(0, S.i), n = S.i + 1, t = S.t;
    S.trans = tr === "cut" ? null : { a: S.pgm, b: k, m: 0, j: tr }; S.pgm = k; S.potongan.push({ t: Math.max(0, t), k: k, tr: tr }); $("bars").hidden = true; A.efek("potong"); if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) { }
    var g = Studio.gangguan(k - 1); lampuKamera();
    if (g) { S.salah++; S.combo = 0; rating(S.rate - 9); vonis("Gangguan tayang!", NAMA_GANGGU[g], true); A.efek("salah"); return; }
    if (S.i < 0) { if (benar(0, k)) catat(0, 100, "Siap di posisi!", 0, k, tr); else salahShot(0, k); return; }
    var b = benar(S.i, k), r = t - S.mulai[S.i], kt = ketukKe(t), ketuk = S.acara.tempo && Math.abs(kt - Math.round(kt)) * JK < .09, lega = S.tk ? .4 : 0;
    if (b && S.log[S.i].p === null) { if (b === 1) catat(S.i, 80, "Boleh juga", r, k, tr); else if (r < .7 + lega) catat(S.i, 100, ketuk ? "Pas di ketukan!" : "Tepat!", r, k, tr); else if (r < 1.5 + lega) catat(S.i, 75, "Bagus", r, k, tr); else catat(S.i, 40, "Telat", r, k, tr); return; }
    if (n < S.log.length && S.log[n].p === null && S.mulai[n] - t < .9 && benar(n, k)) { catat(n, benar(n, k) === 2 ? 100 : 80, ketuk ? "Pas di ketukan!" : "Tepat!", t - S.mulai[n], k, tr); return; }
    if (!b) salahShot(S.i, k);
  }
  function salahShot(i, k) { S.salah++; S.combo = 0; if (!S.log[i].salah) S.log[i].salah = k; rating(S.rate - 6); var c = S.acara.adegan[i].k[0]; vonis("Bukan kamera itu", "Seharusnya Kamera " + c + ", " + S.acara.kamera[c - 1][1], true); A.efek("salah"); }
  function tekanCg() {
    if (S.fase !== "main" || $("btnCg").hidden) return; var i = S.log[S.i + 1] && S.log[S.i + 1].p ? S.i + 1 : S.i, x = S.acara.adegan[i];
    if (x && x.cg && !S.log[i].cg && benar(i, S.pgm)) { S.log[i].cg = true; S.nilai += 50; S.skor += 50; $("skor").textContent = S.skor; rating(S.rate + 4); $("cg").children[0].textContent = x.cg[0]; $("cg").children[1].textContent = x.cg[1]; $("cg").classList.add("masuk"); S.cgs.push({ t: S.t, i: i }); S.cgAkhir = S.t + 3.4; A.efek("nama"); $("btnCg").classList.remove("nyala"); }
    else { rating(S.rate - 2); info(x && x.cg && !S.log[i].cg ? "Tayangkan orangnya dulu, baru namanya." : "Belum ada nama yang perlu ditampilkan."); }
  }
  function take() { if (S.fase === "main" && S.pvw) { var l = S.pgm; potong(S.pvw, S.tr); S.pvw = l; $("barsPvw").hidden = !!l; lampuKamera(); } }
  pasangTombol($("btnCg"), tekanCg); pasangTombol($("take"), take); document.querySelectorAll("#trans button").forEach(function (b) { pasangTombol(b, function () { pilihTr(b.dataset.j); }); });
  function lampuKamera() {
    kol().forEach(function (d) { var k = +d.dataset.k; d.classList.toggle("on", k === S.pgm); d.classList.toggle("pv", S.pro && k === S.pvw && k !== S.pgm); d.querySelector(".pk").classList.toggle("merah", k === S.pgm); var v = d.querySelector(".vk"); if (v) v.classList.toggle("hijau", k === S.pvw); });
    document.querySelectorAll("#trans button").forEach(function (b) { var y = b.dataset.j === S.tr; b.classList.toggle("kuning", y); b.setAttribute("aria-pressed", String(y)); });
  }
  function rundown() { [].forEach.call($("rundown").children, function (d, i) { var l = S.log[i]; d.className = i === S.i ? "kini" : i === S.i + 1 ? "nanti" : i < S.i ? (l.p >= 70 ? "ok" : l.p ? "cukup" : "lepas") : ""; if (i !== S.i) d.children[0].style.width = 0; }); }
  function tandai(x) {
    kol().forEach(function (d) { d.classList.toggle("siap", !!x && !S.tk && x.k.indexOf(+d.dataset.k) >= 0); });
    document.querySelectorAll("#trans button").forEach(function (b) { b.classList.toggle("siap", !!x && S.tk === 1 && b.dataset.j === x.tr); });
  }

  /* ================= JALANNYA SIARAN ================= */
  /* gerak mulut mengikuti keras lemahnya rekaman suara, 20 angka per detik */
  function mulutPada(a, t) { var r = (window.SUARA || {})[a.id]; if (!r || L.gagal) return null; var f = t * 20, n = Math.floor(f), p = +r.mulut[n] || 0, q = +r.mulut[n + 1] || 0; return (p + (q - p) * (f - n)) / 9; }
  function bunyi(a, x, i, lama, t) {
    Studio.mulut(mulutPada(a, t)); if (!L.gagal) return; /* suara buatan di bawah ini hanya cadangan jika rekaman tidak terbaca */
    if (x.s && nada[x.s] && t > S.blip) { S.blip = t + .1 + Math.random() * .07; if (lama < x.d - .7 && Math.random() > .16) A.nada(nada[x.s] * (.9 + Math.random() * .3), A.kini(), .075, .055, "triangle", { lp: 1500 }); }
    if (x.aksi === "tawa" && t > S.blip) { S.blip = t + .15; [200, 300, 165].forEach(function (f, k) { A.nada(f * (1.2 - (lama % .9) * .3), A.kini() + k * .03, .09, .07, "triangle", { lp: 1600 }); }); }
    if (!(a.musik || a.tempo)) return;
    var saat = function (n) { return a.musik ? n * .44 : waktuKetuk(n / 2); }, w;
    while ((w = saat(S.langkah)) < t + .16 && w < S.total) { if (w >= t - .1) { if (a.musik) A.lembut(S.langkah, A.kini() + (w - t)); else { var j = 0; while (j + 1 < S.mulai.length && S.mulai[j + 1] <= w + .01) j++; A.langkah(S.langkah, a.adegan[j].lagu, Math.round((ketukKe(w) - ketukKe(S.mulai[j])) * 2), A.kini() + (w - t)); } } S.langkah++; }
  }
  /* gangguan kamera yang sedang berlangsung pada detik t */
  function gangguanAktif(a, t) { var aktif = {}; a.adegan.forEach(function (y, q) { if (!y.ganggu) return; var lalu = q && a.adegan[q - 1].k.concat(a.adegan[q - 1].boleh || []).indexOf(y.ganggu.k) >= 0, m = S.mulai[q] - (lalu ? 0 : 1.6); if (t >= m && t < S.mulai[q] + y.ganggu.d) aktif[y.ganggu.k - 1] = y.ganggu.j; }); return aktif; }
  function langkahMain(dt) {
    var a = S.acara, t = S.t + dt, i, x; t = L.ikut(t); S.t = t;
    if (S.trans) { S.trans.m += dt / (S.trans.j === "mix" ? .9 : .75); if (S.trans.m >= 1) S.trans = null; }
    if (t < 0) { var h = Math.ceil(-t); if (h !== S.hitung && h <= 3) { A.efek("hitung"); } S.hitung = h; $("hitung").hidden = h > 3; $("hitung").textContent = h; }
    else if (S.hitung) { S.hitung = 0; $("hitung").hidden = true; A.efek("mulai"); $("lampu").textContent = "ON AIR"; $("lampu").className = "lampu on"; }
    /* aba-aba untuk adegan berikutnya */
    var n = S.i + 1; if (n < a.adegan.length && S.abaKe !== n && S.mulai[n] - t < (S.tk ? 2.9 : 2.3)) {
      S.abaKe = n; x = a.adegan[n];
      if (!(S.tk === 2 && a.senyap)) { $("abaTeks").innerHTML = (S.tk === 0 ? "<b>Kamera " + x.k[0] + ".</b> " : S.tk === 1 ? "<b>" + ATURAN[x.tr][0] + ".</b> " : "") + esc(x.aba); $("aba").classList.add("baru"); setTimeout(function () { $("aba").classList.remove("baru"); }, 700); A.nada(980, A.kini(), .05, .07, "square", { lp: 1800 }); }
      tandai(x);
    }
    /* pindah adegan */
    if (t >= 0) {
      if (n < a.adegan.length && t >= S.mulai[n]) {
        S.i = n; x = a.adegan[n]; Studio.adegan(x); $("siapa").textContent = x.s ? siapa[x.s] : ""; $("ucapan").textContent = x.t;
        if (!x.s && !x.aksi && !a.tempo && !a.musik && L.gagal) A.jingle(a.id); $("btnCg").classList.toggle("nyala", !!x.cg && !S.log[n].cg && S.tk < 2); rundown();
      }
      i = S.i; x = a.adegan[i]; var lama = t - S.mulai[i], l = S.log[i], el = $("rundown").children[i]; if (el) el.children[0].style.width = Math.min(100, lama / x.d * 100) + "%";
      if (l.p === null && lama > Math.min(3.6, x.d - 1)) { if (benar(i, S.pgm) && !Studio.gangguan(S.pgm - 1)) catat(i, 70, "Bertahan", null, S.pgm); else catat(i, 0, "Terlewat", null, S.pgm); }
      if (S.abaKe <= i && l.p !== null) tandai(null);
      var baik = S.pgm && benar(i, S.pgm) && !Studio.gangguan(S.pgm - 1); if (lama > 1.5) rating(S.rate + (baik ? .7 : -2.6) * dt);
      if (x.cg && !l.cg && lama > x.d - .05) $("btnCg").classList.remove("nyala");
      if (S.cgAkhir > 0 && t > S.cgAkhir) { $("cg").classList.remove("masuk"); S.cgAkhir = -1; }
      bunyi(a, x, i, lama, t);
      if (t >= S.total) return selesai();
    }
    /* gangguan kamera */
    var aktif = gangguanAktif(a, t);
    kol().forEach(function (d, i) { if (Studio.gangguan(i) === (aktif[i] || null)) return; Studio.ganggu(i, aktif[i], S.jam); d.classList.toggle("rusak", !!aktif[i] && S.tk < 2); d.querySelector(".mon").classList.toggle("kabur", aktif[i] === "fokus"); });
    $("pgm").classList.toggle("kabur", !!S.pgm && Studio.gangguan(S.pgm - 1) === "fokus"); $("pvwMon").classList.toggle("kabur", !!S.pvw && Studio.gangguan(S.pvw - 1) === "fokus");
  }
  function jeda(y) { if (y && S.fase === "main") { S.fase = "jeda"; $("lapisJeda").hidden = false; $("lanjut").focus(); L.henti(); if (A.ctx) A.ctx.suspend(); } else if (!y && S.fase === "jeda") { S.fase = "main"; $("lapisJeda").hidden = true; A.buka(); } }
  $("jeda").onclick = function () { jeda(true); }; $("lanjut").onclick = function () { jeda(false); }; $("ulangJeda").onclick = function () { L.henti(); A.buka(); $("lapisJeda").hidden = true; bersihGangguan(); bukaAcara(); };
  [$("suara"), $("uSuara")].forEach(function (b, i, s) { b.setAttribute("aria-pressed", String(bersuara)); b.onclick = function () { bersuara = !bersuara; simpan("suara", bersuara); s.forEach(function (c) { c.setAttribute("aria-pressed", String(bersuara)); }); if (A.out) A.out.gain.value = bersuara ? .55 : 0; L.volume(); }; });
  $("keluar").onclick = keMenu; document.addEventListener("visibilitychange", function () { if (document.hidden) { jeda(true); if (S.fase === "ulang") uMain(false); } });
  function bersihGangguan() { Studio.mulut(null); $("pgm").classList.remove("kabur"); $("pvwMon").classList.remove("kabur"); for (var i = 0; i < 6; i++) Studio.ganggu(i); }
  function keMenu() { bersihGangguan(); L.henti(); if (A.ctx) A.ctx.suspend(); S.fase = "menu"; Studio.pasang("berita"); Studio.adegan({ layar: "judul" }); daftarAcara(); tampil("menu"); }
  function keMcr() { bersihGangguan(); S.fase = "mcr"; MCR.masuk(); tampil("mcr"); }
  $("masuk").onclick = function () { A.buka(); keMenu(); }; $("keMcr").onclick = keMcr;
  document.addEventListener("keydown", function (e) {
    if (S.fase === "mcr") { var tj = { " ": "cut", a: "auto", m: "jenis0", w: "jenis1", d: "jenis2", j: "judul", f: "hitam" }[e.key.toLowerCase()]; if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key === " " && e.target.tagName === "BUTTON")) return; if (/^[1-8]$/.test(e.key)) tj = "pvw" + (e.key - 1); if (tj) { e.preventDefault(); A.buka(); MCR.tekan(tj); } return; }
    if (/INPUT/.test(e.target.tagName)) return; if (S.fase === "main") { var hj = { c: "cut", m: "mix", w: "wipe", d: "dip" }[e.key.toLowerCase()]; if (/^[1-6]$/.test(e.key) && !e.repeat) tekan(+e.key); else if (hj) pilihTr(hj); else if (e.key.toLowerCase() === "n") tekanCg(); else if ((e.key === " " || e.key === "Enter") && S.pro && !/^(jeda|keluar|suara)$/.test(e.target.id)) { e.preventDefault(); take(); } else if (e.key.toLowerCase() === "p") jeda(true); } else if (S.fase === "jeda" && e.key.toLowerCase() === "p") jeda(false); else if (S.fase === "ulang" && e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); uMain(!U.jalan); }
  });

  /* ================= HASIL ================= */
  function selesai() {
    S.fase = "hasil"; bersihGangguan(); L.henti(); var a = S.acara, maks = a.adegan.length * 100 + a.adegan.filter(function (x) { return x.cg; }).length * 50, n = Math.max(0, Math.min(100, Math.round(S.nilai / maks * 100 - S.salah * 2)));
    var re = S.log.filter(function (l) { return l.p && l.reaksi != null; }), rata = re.length ? re.reduce(function (s, l) { return s + Math.abs(l.reaksi); }, 0) / re.length : null;
    S.hasil.push({ pemain: S.pemain[S.giliran], nilai: n, skor: S.skor, rate: Math.round(S.rate), log: S.log, potongan: S.potongan, cgs: S.cgs, salah: S.salah, rata: rata, waktu: new Date() });
    if (S.mode === "solo" && (rekor[a.id + S.tk] == null || n > rekor[a.id + S.tk])) { rekor[a.id + S.tk] = n; simpan("rekor", rekor); }
    tampilHasil();
  }
  function detik(v) { return v == null ? "-" : v.toFixed(1).replace(".", ",") + " dtk"; }
  function huruf(tr) { return S.tk && tr !== "cut" ? "<small>" + tr[0].toUpperCase() + "</small>" : ""; }
  function blok(t, d, k, c) { return '<i class="' + (c || "") + '" style="left:' + t / S.total * 100 + "%;width:" + d / S.total * 100 + '%">' + k + "</i>"; }
  /* tiap potongan dibelah per adegan: hijau tepat, kuning transisinya keliru, merah kameranya keliru */
  function lajur(pot) {
    return pot.map(function (p, n) {
      var e = n + 1 < pot.length ? pot[n + 1].t : S.total, label = p.k + huruf(p.tr);
      return S.acara.adegan.map(function (x, j) {
        var a = Math.max(p.t, S.mulai[j]), b = Math.min(e, S.mulai[j] + x.d); if (b <= a) return "";
        var pas = x.k.concat(x.boleh || []).indexOf(p.k) >= 0, y = S.acara.adegan[j + 1], dini = b - a < .95 && y && b < e && y.k.concat(y.boleh || []).indexOf(p.k) >= 0, mulaiSini = p.t >= S.mulai[j] - .95, h = b - a > 1.2 ? label : ""; if (h) label = "";
        return blok(a, b - a, h, !pas && !dini ? "no" : S.tk && (dini ? p.tr !== y.tr : mulaiSini && p.tr !== x.tr) ? "tr" : "ok");
      }).join("");
    }).join("");
  }
  function jejak(h) {
    var ideal = S.acara.adegan.map(function (x, i) { return blok(S.mulai[i], x.d, x.k[0] + huruf(x.tr)); }).join(""), kamu = lajur(h.potongan);
    return '<section class="jejak"><h2>Jejak potongan kamera</h2><div class="lajur"><span>Seharusnya</span><div>' + ideal + '</div></div><div class="lajur"><span>' + esc(h.pemain) + "</span><div>" + kamu + "</div></div>" + (S.tk ? "<p>M = MIX, W = WIPE, D = DIP. Tanpa huruf berarti CUT. Kuning berarti kameranya tepat tetapi transisinya keliru.</p>" : "") + "</section>";
  }
  function ulasan(h) {
    var u = S.acara.adegan.map(function (x, i) { return { x: x, l: h.log[i], i: i }; }), perlu = u.filter(function (o) { return !(o.l.p >= 70) || (o.x.cg && !o.l.cg) || o.l.salah; }), baik = u.filter(function (o) { return perlu.indexOf(o) < 0; });
    var kartu = function (o) { var l = o.l, s = []; if (!l.p) s.push("Terlewat"); else s.push(l.teks.replace("!", "") + (l.reaksi != null ? ", selisih " + detik(Math.abs(l.reaksi)) : "")); if (S.tk && l.p && l.trOk === false) s.push("memakai " + ATURAN[l.tr][0]); if (l.salah) s.push("sempat memilih Kamera " + l.salah); if (o.x.cg && !l.cg) s.push("nama belum ditampilkan"); return "<article><b>" + esc(o.x.r) + ": " + (S.tk ? ATURAN[o.x.tr][0] + " ke " : "") + "Kamera " + o.x.k[0] + '</b><small class="' + (perlu.indexOf(o) < 0 ? "ok" : "no") + '">' + esc(s.join("; ")) + "</small><div>" + esc(o.x.sebab) + "</div></article>"; };
    return (perlu.length ? '<section class="ulas"><h2>Yang perlu dilatih lagi</h2>' + perlu.map(kartu).join("") + "</section>" : "") + (baik.length ? '<section class="ulas"><h2>Yang sudah tepat</h2>' + baik.map(kartu).join("") + "</section>" : "");
  }
  function tampilHasil() {
    var h = S.hasil[S.hasil.length - 1], n = h.nilai, akhir = S.giliran === S.pemain.length - 1, el = $("hasil"), isi, tombol = "";
    var kata = n >= 85 ? ["Siaran mulus!", "Potonganmu tepat waktu dan gambarnya selalu sesuai cerita."] : n >= 70 ? ["Siaran berhasil", "Sebagian besar potongan sudah tepat. Rapikan beberapa momen di bawah."] : n >= 45 ? ["Siaran selamat", "Penonton masih bertahan. Pelajari alasannya, lalu coba lagi."] : ["Siaran tersendat", "Wajar untuk percobaan pertama. Baca alasan tiap shot, lalu ulangi."];
    if (S.mode === "tim" && akhir) {
      var A1 = S.hasil[0], B1 = S.hasil[1], beda = A1.nilai - B1.nilai || A1.skor - B1.skor, m = beda > 0 ? A1 : beda < 0 ? B1 : null;
      isi = '<div class="atas"><div><h1>' + (m ? esc(m.pemain) + " menang!" : "Seri!") + "</h1><p>" + esc(S.acara.judul) + ". Bandingkan jejak potongan kedua tim di bawah.</p></div></div><div class=\"duel\">" + S.hasil.map(function (x) { return '<section class="' + (x === m ? "menang" : "") + '"><h2>' + esc(x.pemain) + "</h2><b>" + x.nilai + "</b><div>Skor " + x.skor + ", rating " + x.rate + ", salah " + x.salah + " kali</div></section>"; }).join("") + "</div>" + jejak(A1) + jejak(B1);
    } else isi = '<div class="atas"><div><h1>' + kata[0] + "</h1><p>" + esc(h.pemain) + ", " + esc(S.acara.judul) + ", tingkat " + TINGKAT[S.tk][0].toLowerCase() + ". " + kata[1] + '</p></div><div class="nilai"><div class="besar"><b>' + n + "</b>Nilai</div><div><b>" + h.rate + "</b>Rating akhir</div><div><b>" + detik(h.rata) + "</b>Rata-rata selisih</div><div><b>" + h.salah + "</b>Salah tayang</div></div></div>" + jejak(h);
    var putar = '<button type="button" class="putar" data-a="putar">Putar ulang siaran</button>'; if (!akhir) tombol = '<button type="button" class="utama" data-a="giliran">Giliran ' + esc(S.pemain[S.giliran + 1]) + "</button>" + putar;
    else tombol = (S.ke < ACARA.length - 1 ? '<button type="button" class="utama" data-a="lanjut">Acara berikutnya</button>' : "") + putar + '<button type="button" data-a="ulang">Main lagi</button><button type="button" data-a="pdf">Unduh laporan PDF</button><button type="button" data-a="menu">Menu utama</button>';
    el.innerHTML = '<div class="dalam">' + isi + '<div class="aksi">' + tombol + "</div>" + (akhir ? (S.mode === "tim" ? S.hasil.map(function (x) { return '<section class="ulas"><h2>Catatan untuk ' + esc(x.pemain) + "</h2></section>" + ulasan(x); }).join("") : ulasan(h)) : "") + "</div>";
    var aksi = { giliran: function () { S.giliran++; bukaAcara(); }, lanjut: function () { S.ke++; S.giliran = 0; S.hasil = []; bukaAcara(); }, ulang: function () { S.giliran = 0; S.hasil = []; bukaAcara(); }, menu: keMenu, pdf: pdf, putar: bukaUlangan };
    el.querySelectorAll("[data-a]").forEach(function (b) { b.onclick = function () { A.buka(); aksi[b.dataset.a](b); }; }); tampil("hasil"); el.scrollTop = 0;
  }

  /* ================= PUTAR ULANG ================= */
  var U = { t: 0, jalan: false, h: null, versi: 0, i: -1, daftar: [] };
  function versiUlangan() { return S.hasil.map(function (h) { return { nama: S.mode === "tim" ? h.pemain : "Siaranmu", h: h, p: h.potongan, cg: h.cgs }; }).concat([{ nama: "Contoh benar", h: null, p: S.acara.adegan.map(function (x, i) { return { t: S.mulai[i], k: x.k[0], tr: S.tk ? x.tr : "cut" }; }), cg: S.acara.adegan.reduce(function (s, x, i) { if (x.cg) s.push({ t: S.mulai[i] + .8, i: i }); return s; }, []) }]); }
  function bukaUlangan() {
    S.fase = "ulang"; U.daftar = versiUlangan(); A.buka(); L.buka(); $("uJudul").textContent = S.acara.judul; $("uPemain").textContent = S.pemain.join(" dan ") + (S.kelas ? ", " + S.kelas : "");
    $("uVersi").innerHTML = U.daftar.map(function (v) { return '<button type="button">' + esc(v.nama) + "</button>"; }).join(""); $("uVersi").style.gridTemplateColumns = "repeat(" + U.daftar.length + ",1fr)";
    [].forEach.call($("uVersi").children, function (b, i) { b.onclick = function () { pilihVersi(i); }; }); $("uGeser").max = S.total; tampil("ulangan"); pilihVersi(S.giliran); uKe(0); uMain(true); $("uMain").focus();
  }
  function pilihVersi(n) { U.versi = n; U.i = -1; [].forEach.call($("uVersi").children, function (b, i) { b.setAttribute("aria-pressed", String(i === n)); }); var v = U.daftar[n]; $("uLajur").innerHTML = lajur(v.p) + '<u id="uJarum"></u>'; uTampil(); }
  function uKe(t) { U.t = Math.max(0, Math.min(S.total, t)); S.blip = 0; S.langkah = 0; U.i = -1; L.henti(); uTampil(); }
  function uMain(y) { if (y && U.t >= S.total - .05) uKe(0); U.jalan = y; $("uMain").textContent = y ? "Jeda" : "Putar"; if (y) A.buka(); else { L.henti(); if (A.ctx) A.ctx.suspend(); } }
  function uTutup() { U.jalan = false; L.henti(); if (A.ctx) A.ctx.suspend(); bersihGangguan(); $("uMon").classList.remove("kabur"); S.fase = "hasil"; tampil("hasil"); }
  function jam(t) { t = Math.floor(t + .001); return Math.floor(t / 60) + "." + ("0" + t % 60).slice(-2); }
  /* gambar yang tayang pada detik U.t dihitung ulang dari catatan potongan, jadi bisa digeser ke mana saja */
  function uTampil() {
    var v = U.daftar[U.versi], a = S.acara, t = U.t, i = 0, c = null, c0 = 0; while (i + 1 < S.mulai.length && S.mulai[i + 1] <= t) i++;
    v.p.forEach(function (p) { if (p.t <= t) { c0 = c ? c.k : 0; c = p; } }); U.k = c ? c.k : 0; U.trans = null; if (c && c.tr !== "cut" && c.t > 0) { var m = (t - c.t) / (c.tr === "mix" ? .9 : .75); if (m < 1) U.trans = { a: c0, b: c.k, m: m, j: c.tr }; }
    var x = a.adegan[i], g = gangguanAktif(a, t); for (var q = 0; q < 6; q++) if (Studio.gangguan(q) !== (g[q] || null)) Studio.ganggu(q, g[q], S.jam);
    $("uMon").classList.toggle("kabur", !!U.k && g[U.k - 1] === "fokus"); $("uBars").hidden = !!U.k;
    var n = null; v.cg.forEach(function (o) { if (t >= o.t && t < o.t + 3.4) n = a.adegan[o.i].cg; }); if (n) { $("uCg").children[0].textContent = n[0]; $("uCg").children[1].textContent = n[1]; } $("uCg").classList.toggle("masuk", !!n);
    if (i !== U.i) {
      U.i = i; Studio.adegan(x); var l = v.h && v.h.log[i], ok = !l || (l.p >= 70 && l.trOk !== false), st = !l ? "Kamera " + x.k[0] + (S.tk ? ", " + ATURAN[x.tr][0] : "") : !l.p ? "Terlewat" : l.teks.replace("!", "") + (S.tk && l.trOk === false ? ", memakai " + ATURAN[l.tr][0] : "");
      $("uKet").innerHTML = "<h2>" + esc(x.r) + '</h2><b class="' + (ok ? "ok" : "no") + '">' + esc(st) + "</b>" + (l && !ok ? "<p>Seharusnya Kamera " + x.k[0] + ", " + esc(a.kamera[x.k[0] - 1][1]) + (S.tk ? ", dengan " + ATURAN[x.tr][0] : "") + ".</p>" : "") + "<p>" + esc(x.sebab) + '</p><p class="kata">' + (x.s ? "<b>" + esc(siapa[x.s]) + "</b> " : "") + esc(x.t) + "</p>";
      if (U.jalan && !x.s && !x.aksi && !a.tempo && !a.musik && L.gagal) A.jingle(a.id);
    }
    $("uGeser").value = t; $("uGeser").setAttribute("aria-valuetext", jam(t) + " dari " + jam(S.total)); $("uJam").textContent = jam(t) + " / " + jam(S.total); var ja = $("uJarum"); if (ja) ja.style.left = t / S.total * 100 + "%";
  }
  function langkahUlang(dt) { if (!U.jalan) return; var t = U.t + dt; t = L.ikut(t); U.t = Math.min(S.total, t); uTampil(); bunyi(S.acara, S.acara.adegan[U.i], U.i, U.t - S.mulai[U.i], U.t); if (U.t >= S.total) uMain(false); }
  $("uMain").onclick = function () { uMain(!U.jalan); }; $("uTutup").onclick = uTutup; $("uGeser").oninput = function () { uKe(+this.value); };
  $("uMundur").onclick = function () { uKe(U.t - 5); }; $("uMaju").onclick = function () { uKe(U.t + 5); };

  /* ================= PDF ================= */
  var unduhan = (window.claude && window.claude.use) ? window.claude.use("downloads").catch(function () { return null; }) : Promise.resolve(null), LOGO = null;
  (function () { var im = new Image(); im.onload = function () { try { var c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, 0, 0); LOGO = c.toDataURL("image/png"); } catch (e) { } }; im.src = "img/logo-smkn7.png"; })();
  function pdf(btn) {
    var J = window.jspdf && window.jspdf.jsPDF; if (!J) return info("Pembuat PDF belum termuat. Periksa internet lalu muat ulang halaman."); var d = new J(), y, a = S.acara;
    S.hasil.forEach(function (h, q) {
      if (q) d.addPage(); d.setFontSize(8.5); d.setTextColor(77, 85, 83); d.text("Pengembang: Noves Hendiansa, S.Sn.", 15, 291); if (LOGO) d.addImage(LOGO, "PNG", 15, 11, 18, 17.7); var x = LOGO ? 38 : 15; d.setTextColor(27, 32, 33); d.setFont("helvetica", "bold"); d.setFontSize(17); d.text("Laporan Ruang Kendali Siaran", x, 18); d.setFont("helvetica", "normal"); d.setFontSize(10); d.text("SMK Negeri 7 Surakarta - Broadcasting dan Perfilman", x, 25); d.setDrawColor(211, 34, 42); d.setLineWidth(.8); d.line(15, 32, 195, 32);
      d.setFontSize(11); [["Nama" + (S.mode === "tim" ? " tim" : ""), h.pemain], ["Kelas", S.kelas || "-"], ["Acara", a.judul + ", tingkat " + TINGKAT[S.tk][0]], ["Waktu", h.waktu.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })]].forEach(function (r, i) { d.text(r[0], 15, 41 + i * 6.5); d.text(": " + r[1], 40, 41 + i * 6.5); });
      d.setFont("helvetica", "bold"); d.setFontSize(38); d.setTextColor(211, 34, 42); d.text(String(h.nilai), 195, 53, { align: "right" }); d.setFontSize(10); d.setTextColor(27, 32, 33); d.text("Nilai dari 100", 195, 60, { align: "right" }); d.setFont("helvetica", "normal"); d.text("Rating akhir " + h.rate + "   |   Rata-rata selisih " + detik(h.rata) + "   |   Salah tayang " + h.salah + " kali", 15, 71); y = 78;
      function kepala() { d.setFillColor(27, 32, 33); d.rect(15, y, 180, 7, "F"); d.setTextColor(255); d.setFont("helvetica", "bold"); d.setFontSize(9); d.text("Adegan", 17, y + 4.8); d.text("Kamera", 55, y + 4.8); d.text("Hasil", 73, y + 4.8); d.text("Alasan pilihan kamera", 105, y + 4.8); y += 7; d.setTextColor(27, 32, 33); d.setFont("helvetica", "normal"); } kepala();
      a.adegan.forEach(function (v, i) { var l = h.log[i], c = d.splitTextToSize((l.p ? l.teks.replace("!", "") : "Terlewat") + (S.tk && l.p && l.trOk === false ? ", memakai " + ATURAN[l.tr][0] : "") + (v.cg ? (l.cg ? ", nama tampil" : ", nama terlewat") : ""), 30), s = d.splitTextToSize(v.sebab, 88), t = Math.max(c.length, s.length) * 4.1 + 3.4; if (y + t > 282) { d.addPage(); y = 15; kepala(); } if (i % 2) { d.setFillColor(240, 241, 237); d.rect(15, y, 180, t, "F"); } d.text(v.r, 17, y + 4.6); d.text(v.k[0] + (S.tk ? " " + ATURAN[v.tr][0] : ""), 55, y + 4.6); d.text(c, 73, y + 4.6); d.text(s, 105, y + 4.6); y += t; });
    });
    var nama = ("Siaran-" + a.judul + "-" + S.pemain.join("-vs-")).replace(/[^\w\-]+/g, "_") + ".pdf", blob = d.output("blob"); btn.disabled = true;
    unduhan.then(function (u) {
      if (u) return u.save({ filename: nama, data: blob }).then(function () { info("Laporan tersimpan."); }, function (e) { info(e && e.code === "declined" ? "Unduhan dibatalkan." : "Laporan belum bisa disimpan di tampilan ini."); });
      var l = document.createElement("a"); l.href = URL.createObjectURL(blob); l.download = nama; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(l.href); }, 5000); info("Laporan diunduh.");
    }).then(function () { btn.disabled = false; });
  }

  /* ================= PUTARAN GAMBAR ================= */
  var kotakLama = "", lalu = performance.now(), lambat = 0, hangat = 0;
  function putaran(kini) {
    requestAnimationFrame(putaran); var dt = Math.min((kini - lalu) / 1000, .25); lalu = kini; if (document.hidden || S.fase === "hasil") return;
    if (S.fase !== "jeda") { S.jam += Math.min(dt, .1); if (S.fase === "main") langkahMain(dt); if (S.fase === "hasil") return; if (S.fase === "ulang") langkahUlang(dt); var ir = S.acara && S.acara.tempo && (S.fase === "main" || S.fase === "ulang"); Studio.gerak(ir ? (ketukKe(S.fase === "main" ? S.t : U.t) + 200) * JK : S.jam, S.fase === "ulang" && !U.jalan ? .001 : Math.min(dt, .1)); }
    if (S.fase === "mcr") { var rm = $("mcr3d").getBoundingClientRect(), km = [rm.left, rm.top, rm.width, rm.height].map(Math.round).join(); if (km !== kotakLama) { kotakLama = km; Studio.bersih(); } MCR.gambar(rm, S.jam, Math.min(dt, .1), Studio.hemat()); ukurLaju(dt); return; }
    var d = [], el = S.fase === "menu" ? [$("hero")] : S.fase === "ulang" ? [U.k ? $("uMon") : null] : [S.fase === "brief" || !S.pgm ? null : $("pgm")].concat(kol().map(function (c) { return c.firstChild; }), S.pro && S.pvw && S.fase !== "brief" ? [$("pvwMon")] : []);
    el.forEach(function (e, i) { if (!e) return d.push(null); var r = e.getBoundingClientRect(); d.push({ x: r.left, y: r.top, w: r.width, h: r.height, k: i > 6 ? S.pvw - 1 : i ? i - 1 : (S.fase === "ulang" ? U.k : S.pgm) - 1, hero: S.fase === "menu", trans: S.fase === "ulang" ? U.trans : !i && S.fase !== "menu" && S.trans }); });
    var kunci = d.map(function (r) { return r ? [r.x, r.y, r.w, r.h].map(Math.round).join() : "-"; }).join("|"), ubah = kunci !== kotakLama; if (ubah) { kotakLama = kunci; Studio.bersih(); lubang(d); } Studio.gambar(d, S.jam, ubah);
    ukurLaju(dt);
  }
  /* badan meja dilubangi di posisi monitor supaya gambar 3D terlihat */
  function lubang(d) { if ($("ruang").hidden) return; var b = $("dasar").getBoundingClientRect(), p = "M0 0H" + b.width + "V" + b.height + "H0Z"; d.slice(1, 7).forEach(function (m) { if (m) p += "M" + (m.x - b.left) + " " + (m.y - b.top) + "h" + m.w + "v" + m.h + "h" + -m.w + "z"; }); $("dasar").style.clipPath = 'path(evenodd, "' + p + '")'; }
  function ukurLaju(dt) {
    if (++hangat > 90 && lambat >= 0) { lambat = lambat * .97 + dt * .03; if (lambat > .031 && hangat > 200) { hangat = 60; lambat = Studio.ringan() ? .02 : -1; } }
  }
  window.addEventListener("resize", function () { Studio.ukuran(); kotakLama = ""; });

  function siapkan() {
    if (!window.THREE) { $("petunjuk").textContent = $("galat").textContent = "Mesin 3D belum termuat. Periksa koneksi internet, lalu muat ulang halaman."; daftarAcara(); return; }
    try { Studio.mulai($("gl")); Studio.ketuk(JK); } catch (e) { $("petunjuk").textContent = $("galat").textContent = "Perangkat ini tidak mendukung grafis 3D (WebGL). Coba browser atau perangkat lain."; daftarAcara(); return; }
    /* foto kecil tiap acara, diambil dari set 3D-nya */
    var kecil = document.createElement("canvas"); kecil.width = 320; kecil.height = 180;
    ["konser", "nikah", "kopi", "berita"].forEach(function (id) { Studio.pasang(id); Studio.gerak(1, .016); Studio.bersih(); var w = Math.min(320, window.innerWidth), h = w * 9 / 16; Studio.gambar([{ x: 0, y: 0, w: w, h: h, k: 0 }], 1, true); try { var g = $("gl"), s = g.width / window.innerWidth; kecil.getContext("2d").drawImage(g, 0, 0, w * s, h * s, 0, 0, 320, 180); gambarKecil[id] = kecil.toDataURL("image/jpeg", .8); } catch (e) { } });
    pilihTingkat(Math.max(0, Math.min(2, +muat("tingkat", 0) || 0))); MCR.mulai($("mcr3d"), function (t) { $("petunjuk").textContent = t; }, function () { A.buka(); A.efek("potong"); }); if (S.fase === "mcr") MCR.masuk(); Studio.bersih(); requestAnimationFrame(putaran);
  }
  window.RKS = { S: S, tekan: tekan, transisi: pilihTr, take: take, nama: tekanCg, benar: benar, L: L, U: U, uKe: uKe };
  (document.fonts && document.fonts.load ? Promise.race([document.fonts.load("800 40px 'Barlow Condensed'"), new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve()).catch(function () { }).then(siapkan);
})();
