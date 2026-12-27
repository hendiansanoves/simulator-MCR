/* Halaman utama MCR: meja switcher 3D yang bisa dimainkan.
   Sumber gambarnya adalah empat kamera dari studio.js. */
var MCR = (function () {
  var T = THREE, R, scene, cam, panel, tombol = [], tuas, bidang, target = [], sumber = [], layar = [], bingkai = [], led = [], pgmMat, pvwMat, onAir, putar = 0, V = function (x, y, z) { return new T.Vector3(x, y, z); };
  var NAMA = ["Kamera 1", "Kamera 2", "Kamera 3", "Kamera 4", "Kamera 5", "Kamera 6", "Color bar", "Hitam"], SETNYA = ["berita", "kopi", "konser"];
  var S = { pgm: 0, pvw: 1, m: 0, p: 0, balik: false, auto: 0, jenis: 0, judul: 0, judulKe: 0, hitam: 0, hitamKe: 0, set: 0, adegan: 0, ganti: 0, seret: null }, kabar = function () { }, bunyi = function () { };

  function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o || {})); }
  function basic(c) { return new T.MeshBasicMaterial({ color: c }); }
  function mesh(g, m, x, y, z, p) { var k = new T.Mesh(g, m); k.position.set(x, y, z); (p || scene).add(k); return k; }
  function box(w, h, d, m, x, y, z, p) { return mesh(new T.BoxGeometry(w, h, d), m, x, y, z, p); }
  function teks(t, w, h, uk, warna, latar) {
    var c = document.createElement("canvas"); c.width = w; c.height = h; var g = c.getContext("2d"); if (latar) { g.fillStyle = latar; g.fillRect(0, 0, w, h); }
    g.fillStyle = warna || "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; uk = Math.min(uk, h * .98); do { g.font = "800 " + uk + "px 'Barlow Condensed','Arial Narrow',sans-serif"; uk -= 4; } while (g.measureText(t).width > w * .9 && uk > 10); g.fillText(t, w / 2, h / 2 + uk * .04);
    var x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x;
  }
  function tutup(w, d, h, r) {
    var b = .012, s = new T.Shape(), a = w / 2 - b, e = d / 2 - b; s.moveTo(-a + r, -e); s.lineTo(a - r, -e); s.quadraticCurveTo(a, -e, a, -e + r); s.lineTo(a, e - r); s.quadraticCurveTo(a, e, a - r, e); s.lineTo(-a + r, e); s.quadraticCurveTo(-a, e, -a, e - r); s.lineTo(-a, -e + r); s.quadraticCurveTo(-a, -e, -a + r, -e);
    var g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 5 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g;
  }
  function kunci(id, label, x, z, w, d, warna) {
    var g = new T.Group(); g.position.set(x, .062, z); panel.add(g); mesh(tutup(w + .036, d + .036, .03, .04), mat(0x0e1113), 0, -.012, 0, g);
    var m = mat(0xd5d8cf, { roughness: .42 }), k = new T.Group(); g.add(k); mesh(tutup(w, d, .085, .035), m, 0, .012, 0, k);
    var lm = new T.MeshBasicMaterial({ map: teks(label, 256, Math.round(256 * d / w), label.length < 2 ? 190 : 104), transparent: true, color: 0x1b2021 }), l = mesh(new T.PlaneGeometry(w * .94, d * .94), lm, 0, .0985, 0, k); l.rotation.x = -Math.PI / 2;
    tombol.push({ id: id, x: x, z: z, w: w, d: d, k: k, m: m, l: lm, warna: warna, tekan: 0 });
  }
  function papan(t, x, z, w, warna) { var l = mesh(new T.PlaneGeometry(w, .085), new T.MeshBasicMaterial({ map: teks(t, 1024, Math.round(1024 * .085 / w), 200, warna || "#c9cec4"), transparent: true }), x, .066, z, panel); l.rotation.x = -Math.PI / 2; }

  function bangun() {
    scene = new T.Scene(); scene.background = new T.Color(0x1a2224); cam = new T.PerspectiveCamera(38, 1.6, .1, 40);
    scene.add(new T.HemisphereLight(0xe6f2f2, 0x57463c, 2.1)); var k = new T.DirectionalLight(0xfff0dc, 2.1); k.position.set(-1.6, 4, 2.6); scene.add(k); var c = new T.DirectionalLight(0x8fd8e6, 1.3); c.position.set(.6, 1.8, -3); scene.add(c);
    /* sumber gambar */
    for (var i = 0; i < 6; i++) { var t = new T.WebGLRenderTarget(640, 360, { type: T.HalfFloatType, samples: 2 }); target.push(t); sumber.push(t.texture); }
    var cb = document.createElement("canvas"); cb.width = 700; cb.height = 394; var g = cb.getContext("2d");["#c9c9c9", "#c5c21d", "#1fb8b8", "#21b036", "#b92fb7", "#c02a26", "#2531bd"].forEach(function (w, n) { g.fillStyle = w; g.fillRect(n * 100, 0, 100, 290); }); for (i = 0; i < 10; i++) { g.fillStyle = "hsl(0,0%," + i * 11 + "%)"; g.fillRect(i * 70, 290, 70, 104); }
    var bt = new T.CanvasTexture(cb); bt.colorSpace = T.SRGBColorSpace; sumber.push(bt, new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)); sumber[7].needsUpdate = true;
    /* ruangan */
    box(9, 5, .1, mat(0x46605f, { roughness: .95 }), 0, 1.6, -1.75); box(9, .1, 8, mat(0x20282a), 0, -.05, 1.5); box(4.35, 2.02, .1, mat(0x12181a), 0, 1.97, -1.62);
    [-1.45, 0, 1.45].forEach(function (x) { box(1.15, .03, .07, basic(0xfff3df), x, 3.32, -1.45); });
    [-1, 1].forEach(function (s) {
      box(.86, 2.7, .5, mat(0x262d30, { roughness: .6 }), s * 2.78, 1.35, -1.35);
      for (var y = 0; y < 13; y++) { box(.74, .15, .02, mat(y % 3 ? 0x4a5659 : 0x5d6b6e, { metalness: .4 }), s * 2.78, .28 + y * .19, -1.09); for (var x = 0; x < 6; x++) { var m = basic([0x35d07a, 0x35d07a, 0xf2c230, 0x54c8e8][(x + y) % 4]); box(.028, .018, .01, m, s * 2.78 - .29 + x * .055, .29 + y * .19, -1.075); led.push({ m: m, w: m.color.clone(), f: (x * 7 + y * 13) % 11 }); } }
    });
    /* dinding monitor */
    function monitor(w, x, y, m, label) {
      var h = w * 9 / 16, b = basic(0x07090a); box(w + .05, h + .05, .05, b, x, y, -1.55); bingkai.push(b); mesh(new T.PlaneGeometry(w, h), m, x, y, -1.522);
      var l = mesh(new T.PlaneGeometry(w * .62, .085), new T.MeshBasicMaterial({ map: teks(label, 512, Math.round(512 * .085 / (w * .62)), 90, "#fff", "#0b0e0f") }), x, y - h / 2 - .062, -1.518); return l;
    }
    for (i = 0; i < 6; i++) { var mm = new T.MeshBasicMaterial({ map: sumber[i] }); layar.push(mm); monitor(.62, -1.75 + i * .7, 2.6, mm, "KAMERA " + (i + 1)); }
    pvwMat = new T.MeshBasicMaterial({ map: sumber[1] });
    pgmMat = new T.ShaderMaterial({
      uniforms: { a: { value: sumber[0] }, b: { value: sumber[1] }, g: { value: null }, m: { value: 0 }, jenis: { value: 0 }, judul: { value: 0 }, hitam: { value: 0 } },
      vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform sampler2D a,b,g;uniform float m,jenis,judul,hitam;varying vec2 u;void main(){vec3 A=texture2D(a,u).rgb,B=texture2D(b,u).rgb,c;if(jenis<.5)c=mix(A,B,m);else if(jenis<1.5){c=u.x<m?B:A;if(m>.002&&m<.998&&abs(u.x-m)<.006)c=vec3(1.);}else c=m<.5?A*(1.-2.*m):B*(2.*m-1.);float s=1.-pow(1.-judul,3.);vec4 t=texture2D(g,u+vec2((1.-s)*.7,0.));c=mix(c,t.rgb,t.a*step(.001,judul));c*=1.-hitam;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"
    });
    var jt = document.createElement("canvas"); jt.width = 1024; jt.height = 576; g = jt.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(56, 410, 520, 108); g.fillStyle = "#d3222a"; g.fillRect(56, 410, 20, 108); g.fillStyle = "#1b2021"; g.font = "800 58px 'Barlow Condensed',sans-serif"; g.fillText("SMK Negeri 7 Surakarta", 98, 466); g.font = "600 32px 'Barlow Condensed',sans-serif"; g.fillText("Broadcasting dan Perfilman", 98, 503);
    var jx = new T.CanvasTexture(jt); jx.colorSpace = T.SRGBColorSpace; pgmMat.uniforms.g.value = jx;
    monitor(1.84, -.98, 1.72, pvwMat, "PREVIEW"); monitor(1.84, .98, 1.72, pgmMat, "PROGRAM");
    onAir = new T.MeshBasicMaterial({ map: teks("ON AIR", 512, 150, 130, "#fff", "#e0262d") }); box(.62, .2, .08, mat(0x101415), 0, 3.05, -1.62); mesh(new T.PlaneGeometry(.56, .15), onAir, 0, 3.05, -1.575);

    /* meja dan badan switcher */
    box(5.4, .1, 2.1, mat(0x6b4a35, { roughness: .5 }), 0, .62, .72); box(5.2, .62, 1.7, mat(0x1b2123), 0, .29, .6);
    panel = new T.Group(); panel.position.set(0, .86, .62); panel.rotation.x = .2; scene.add(panel);
    mesh(tutup(3.36, 1.52, .2, .07), mat(0x343b3e, { metalness: .25, roughness: .5 }), 0, -.14, 0, panel);[-1, 1].forEach(function (s) { mesh(tutup(.1, 1.58, .26, .03), mat(0xb8332b, { roughness: .45 }), s * 1.72, -.16, 0, panel); });
    bidang = box(3.36, .001, 1.52, new T.MeshBasicMaterial({ visible: false }), 0, .14, 0, panel);
    ["1", "2", "3", "4", "5", "6", "BAR", "BLK"].forEach(function (l, n) { kunci("pgm" + n, l, -1.47 + n * .243, .06, .2, .25, "merah"); kunci("pvw" + n, l, -1.47 + n * .243, .53, .2, .25, "hijau"); });
    papan("PROGRAM", -.7, -.255, .5, "#ff8f88"); papan("PREVIEW", -.7, .225, .5, "#7fe6a4");
    ["BERITA", "KOPI", "KONSER"].forEach(function (l, n) { kunci("set" + n, l, -1.45 + n * .3, -.43, .245, .17, "kuning"); }); papan("STUDIO", -1.15, -.69, .5);
    ["MIX", "WIPE", "DIP"].forEach(function (l, n) { kunci("jenis" + n, l, -.46 + n * .3, -.43, .245, .17, "kuning"); }); papan("TRANSISI", -.16, -.69, .5);
    kunci("judul", "JUDUL", .52, -.43, .245, .17, "merah"); kunci("hitam", "FTB", .82, -.43, .245, .17, "merah");
    kunci("cut", "CUT", .7, .53, .4, .25, "merah"); kunci("auto", "AUTO", .7, .06, .4, .25, "kuning");
    /* tuas transisi */
    box(.4, .012, .98, mat(0x15191b), 1.28, .068, .06, panel);[-.1, .1].forEach(function (x) { box(.022, .014, .84, basic(0x050607), 1.28 + x, .072, .06, panel); }); for (var q = 0; q < 9; q++) box(q % 4 ? .035 : .06, .003, .006, basic(0xc9cec4), 1.52, .067, -.32 + q * .095, panel);
    tuas = new T.Group(); tuas.position.set(1.28, -.12, .06); panel.add(tuas); var lg = mat(0xb9bdbd, { metalness: .85, roughness: .25 });[-.1, .1].forEach(function (x) { mesh(new T.CylinderGeometry(.014, .014, .52, 12), lg, x, .27, 0, tuas); });
    var pg = mesh(new T.CapsuleGeometry(.052, .3, 8, 24), mat(0x111416, { roughness: .35 }), 0, .54, 0, tuas); pg.rotation.z = Math.PI / 2;[-.2, .2].forEach(function (x) { var c2 = mesh(new T.CylinderGeometry(.054, .054, .018, 24), mat(0xb8332b), x * .74, .54, 0, tuas); c2.rotation.z = Math.PI / 2; });
    /* kenop dan bola kendali, hiasan */
    [[1.12, -.59], [1.28, -.59], [1.44, -.59]].forEach(function (p) { mesh(new T.CylinderGeometry(.045, .052, .07, 24), mat(0x191d1f), p[0], .1, p[1], panel); box(.008, .004, .04, basic(0xffffff), p[0], .137, p[1] - .02, panel); });
    /* mikrofon interkom dan cangkir */
    var lk = new T.CatmullRomCurve3([V(-2.05, .67, .25), V(-2.05, 1.0, .22), V(-1.93, 1.17, .34), V(-1.82, 1.2, .5)]); mesh(new T.TubeGeometry(lk, 24, .013, 10), mat(0x111416), 0, 0, 0); mesh(new T.CylinderGeometry(.12, .13, .04, 32), mat(0x111416), -2.05, .69, .25); mesh(new T.CapsuleGeometry(.036, .07, 8, 16), mat(0x2a2f31, { roughness: 1 }), -1.79, 1.195, .54).rotation.x = 1.2; mesh(new T.TorusGeometry(.024, .006, 8, 24), basic(0xe0262d), -1.83, 1.2, .485).rotation.y = -.5;
    mesh(new T.CylinderGeometry(.085, .07, .17, 32), mat(0xf0ede4, { roughness: .3 }), 2.12, .755, .5); mesh(new T.CylinderGeometry(.074, .074, .01, 32), mat(0x3a1d0e), 2.12, .836, .5); mesh(new T.TorusGeometry(.05, .013, 10, 24), mat(0xf0ede4, { roughness: .3 }), 2.215, .755, .5);
  }

  /* ---------- kerja switcher ---------- */
  function tukar() { var a = S.pgm; S.pgm = S.pvw; S.pvw = a; }
  function selesaiTransisi() { tukar(); S.m = 0; S.balik = !S.balik; S.auto = 0; }
  function tekan(id) {
    var b = tombol.filter(function (x) { return x.id === id; })[0]; if (!b) return; b.tekan = 1; bunyi(); var n = +id.slice(-1);
    if (/^pvw/.test(id)) { S.pvw = n; kabar(NAMA[n] + " siap di PREVIEW. Tayangkan dengan CUT, AUTO, atau tuas."); }
    else if (/^pgm/.test(id)) { S.pgm = n; S.auto = 0; kabar("Baris PROGRAM langsung menayangkan " + NAMA[n] + "."); }
    else if (id === "cut") { tukar(); S.auto = 0; kabar("CUT: gambar berganti seketika ke " + NAMA[S.pgm] + "."); }
    else if (id === "auto") { if (!S.auto) S.auto = 1; kabar("AUTO: perpindahan " + ["MIX", "WIPE", "DIP"][S.jenis] + " berjalan sendiri selama 1 detik."); }
    else if (/^jenis/.test(id)) { S.jenis = n; kabar(["MIX: gambar lama melebur ke gambar baru.", "WIPE: gambar baru menyapu gambar lama.", "DIP: gambar meredup ke hitam, lalu muncul gambar baru."][n] + " Coba tarik tuasnya."); }
    else if (/^set/.test(id)) { S.set = n; pasangSet(); kabar("Sumber gambar pindah ke studio " + ["berita", "gelar wicara", "konser"][n] + "."); }
    else if (id === "judul") { S.judulKe = S.judulKe ? 0 : 1; kabar(S.judulKe ? "JUDUL: tulisan muncul di atas gambar PROGRAM." : "JUDUL dimatikan."); }
    else if (id === "hitam") { S.hitamKe = S.hitamKe ? 0 : 1; kabar(S.hitamKe ? "FTB, fade to black: siaran diredupkan ke hitam. Tekan lagi untuk kembali." : "Siaran kembali tampil."); }
  }
  function pasangSet() { Studio.pasang(SETNYA[S.set]); S.adegan = 0; S.ganti = 0; }
  function keP(p) { p = Math.max(0, Math.min(1, p)); S.p = p; S.m = S.balik ? 1 - p : p; if (S.m > .985) { S.p = S.balik ? 0 : 1; selesaiTransisi(); bunyi(); kabar("Tuas sampai ujung: " + NAMA[S.pgm] + " tayang penuh."); } }

  /* ---------- sentuhan ---------- */
  var ray = new T.Raycaster(), kotak = null;
  function kena(e, x) { ray.setFromCamera(new T.Vector2((e.clientX - kotak.left) / kotak.width * 2 - 1, 1 - (e.clientY - kotak.top) / kotak.height * 2), cam); var h = ray.intersectObject(x, true)[0]; return h; }
  function cari(e) {
    if (!kotak) return null; if (kena(e, tuas)) return { tuas: 1 }; var h = kena(e, bidang); if (!h) return null; var p = panel.worldToLocal(h.point.clone()), t = null, j = .035;
    if (Math.abs(p.x - 1.28) < .24 && Math.abs(p.z - .06) < .52) return { tuas: 1 };
    tombol.forEach(function (b) { var d = Math.max(Math.abs(p.x - b.x) - b.w / 2, Math.abs(p.z - b.z) - b.d / 2); if (d < j) { j = d; t = b; } }); return t && { id: t.id };
  }

  return {
    mulai: function (el, k, b) {
      R = Studio.renderer(); kabar = k; bunyi = b; bangun();
      el.addEventListener("pointerdown", function (e) { kotak = el.getBoundingClientRect(); var h = cari(e); if (!h) return; e.preventDefault(); if (h.tuas) { S.seret = { id: e.pointerId, y: e.clientY, p: S.p }; S.auto = 0; try { el.setPointerCapture(e.pointerId); } catch (x) { } kabar("Tuas transisi: kamu mengatur sendiri cepat lambatnya."); } else tekan(h.id); });
      el.addEventListener("pointermove", function (e) { if (S.seret && S.seret.id === e.pointerId) keP(S.seret.p + (S.seret.y - e.clientY) / (kotak.height * .2)); else if (e.pointerType === "mouse") { kotak = el.getBoundingClientRect(); var h = cari(e); el.style.cursor = h ? h.tuas ? "ns-resize" : "pointer" : ""; } });
      ["pointerup", "pointercancel"].forEach(function (n) { el.addEventListener(n, function (e) { if (S.seret && S.seret.id === e.pointerId) S.seret = null; }); });
    },
    tekan: tekan, tuas: keP, keadaan: S, masuk: pasangSet,
    /* titik tombol di layar, untuk pengujian */
    titik: function (id, r) { var b = tombol.filter(function (x) { return x.id === id; })[0], v = id === "tuas" ? tuas.localToWorld(V(0, .54, 0)) : panel.localToWorld(V(b.x, .16, b.z)); v.project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
    gambar: function (r, t, dt, hemat) {
      /* naskah acara dipakai supaya para pemain di monitor terus bergerak */
      S.ganti -= dt; if (S.ganti <= 0) { var a = ACARA[S.set].adegan; S.adegan = (S.adegan + 1) % a.length; var x = a[S.adegan]; S.ganti = x.d; Studio.adegan(x); }
      if (S.auto) { S.m = Math.min(1, S.m + dt); S.p = S.balik ? 1 - S.m : S.m; if (S.m >= 1) selesaiTransisi(); }
      S.judul += (S.judulKe - S.judul) * Math.min(1, dt * 7); if (Math.abs(S.judulKe - S.judul) < .004) S.judul = S.judulKe; S.hitam += Math.sign(S.hitamKe - S.hitam) * Math.min(Math.abs(S.hitamKe - S.hitam), dt * 1.4);
      var trans = S.m > .002, nyala = { cut: 0, auto: S.auto, judul: S.judulKe, hitam: S.hitamKe }; nyala["pgm" + S.pgm] = nyala["pvw" + S.pvw] = nyala["jenis" + S.jenis] = nyala["set" + S.set] = 1; if (trans) nyala["pgm" + S.pvw] = 1;
      tombol.forEach(function (b) {
        b.tekan = Math.max(0, b.tekan - dt * 5); b.k.position.y = -.03 * Math.sin(Math.min(1, b.tekan) * Math.PI / 2); var on = nyala[b.id] || (b.id === "cut" && b.tekan > .1), w = b.warna, c = on ? { merah: 0xe0262d, hijau: 0x1faa52, kuning: 0xf2c230 }[w] : 0xd5d8cf;
        b.m.color.setHex(c); b.m.emissive.setHex(on ? c : 0); b.m.emissiveIntensity = on ? .55 : 0; b.l.color.setHex(on && w !== "kuning" ? 0xffffff : 0x1b2021);
      });
      tuas.rotation.x = .62 - S.p * 1.24; var u = pgmMat.uniforms; u.a.value = sumber[S.pgm]; u.b.value = sumber[S.pvw]; u.m.value = S.m; u.jenis.value = S.jenis; u.judul.value = S.judul; u.hitam.value = S.hitam; pvwMat.map = sumber[S.pvw];
      bingkai.forEach(function (b, i) { var pg = i === 7 || i < 6 && (i === S.pgm || trans && i === S.pvw), pv = i === 6 || i < 6 && i === S.pvw; b.color.setHex(pg ? 0xe0262d : pv ? 0x1faa52 : 0x07090a); }); onAir.color.setScalar(S.hitam > .5 ? .18 : 1);
      led.forEach(function (l) { l.m.color.copy(l.w).multiplyScalar(Math.sin(t * (1.5 + l.f * .4) + l.f) > -.3 ? 1 : .15); });
      putar++; for (var i = 0; i < 6; i++) if (putar < 3 || (i + putar) % (hemat ? 6 : 3) === 0) Studio.keTarget(i, target[i], t, putar % 6 === 0 || putar < 3);
      var as = r.width / r.height, j = Math.max(1, 1.5 / as), lihat = V(0, as < 1 ? 1.5 : 1.42, -.35), pos = V(Math.sin(t * .22) * .07, 2.72 + Math.sin(t * .31) * .02, 4.12); pos.sub(lihat).multiplyScalar(j).add(lihat); cam.aspect = as; cam.fov = 37; cam.position.copy(pos); cam.lookAt(lihat); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      var y = window.innerHeight - r.top - r.height; R.setRenderTarget(null); R.setViewport(r.left, y, r.width, r.height); R.setScissor(r.left, y, r.width, r.height); R.render(scene, cam);
    }
  };
})();
