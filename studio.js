/* Studio 3D: tiga set, para pemain, dan empat kamera. Satu kanvas dipakai untuk semua monitor. */
var Studio = (function () {
  var T = THREE, renderer, scene, cams = [], heroCam, orang = {}, gerak = [], faults = {}, layarTV = null;
  var kru, boom, setNow = null, putar = 0, kini = {}, ketuk = .3516, mulut = null, hemat = 0, batas = 1.9e6, V = function (x, y, z) { return new T.Vector3(x, y, z); };

  /* ---------- alat bantu ---------- */
  function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .72, metalness: 0 }, o || {})); }
  function mesh(g, m, x, y, z, p) { var k = new T.Mesh(g, m); k.position.set(x || 0, y || 0, z || 0); k.castShadow = k.receiveShadow = true; (p || scene).add(k); return k; }
  function box(w, h, d, m, x, y, z, p) { return mesh(new T.BoxGeometry(w, h, d), m, x, y, z, p); }
  function cyl(a, b, h, m, x, y, z, p, s) { return mesh(new T.CylinderGeometry(a, b, h, s || 32), m, x, y, z, p); }
  function bola(r, m, x, y, z, p, s) { var k = mesh(new T.SphereGeometry(r, 28, 20), m, x, y, z, p); if (s) k.scale.set(s[0], s[1], s[2]); return k; }
  function kapsul(r, l, m, x, y, z, p) { return mesh(new T.CapsuleGeometry(r, l, 6, 16), m, x, y, z, p); }
  function kanvas(w, h, gambar) {
    var c = document.createElement("canvas"); c.width = w; c.height = h; gambar(c.getContext("2d"), w, h);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function batang(a, b, r, m, p) {
    var d = b.clone().sub(a), k = mesh(new T.CylinderGeometry(r, r, d.length(), 10), m, 0, 0, 0, p);
    k.position.copy(a).addScaledVector(d, .5); k.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return k;
  }

  /* ---------- kain dan pakaian ---------- */
  function kawung(g, w, h, dasar, motif, s) {
    g.fillStyle = dasar; g.fillRect(0, 0, w, h);
    for (var y = 0; y <= h + s; y += s) for (var x = 0; x <= w + s; x += s) {
      for (var i = 0; i < 4; i++) {
        g.save(); g.translate(x, y); g.rotate(Math.PI / 4 + i * Math.PI / 2);
        g.fillStyle = motif; g.beginPath(); g.ellipse(0, -s * .34, s * .17, s * .3, 0, 0, 7); g.fill();
        g.fillStyle = dasar; g.beginPath(); g.ellipse(0, -s * .34, s * .045, s * .16, 0, 0, 7); g.fill(); g.restore();
      }
      g.fillStyle = motif; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * .06, 0, 7); g.fill();
    }
  }
  function baju(o) {
    return kanvas(1024, 512, function (g, w, h) {
      var c = w / 2;
      if (o.pakai === "batik") {
        kawung(g, w, h, o.baju, o.motif, 46);
        g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(c - 2, 0, 4, h);
        g.fillStyle = o.motif; for (var i = 0; i < 5; i++) { g.beginPath(); g.arc(c + 9, 150 + i * 75, 5, 0, 7); g.fill(); }
        g.fillStyle = o.kulitCss; g.beginPath(); g.moveTo(c - 90, 0); g.lineTo(c, 120); g.lineTo(c + 90, 0); g.fill();
      } else if (o.pakai === "jas") {
        g.fillStyle = o.baju; g.fillRect(0, 0, w, h);
        g.fillStyle = o.dalam || "#f3f1ea"; g.beginPath(); g.moveTo(c - 150, 0); g.lineTo(c, 400); g.lineTo(c + 150, 0); g.fill();
        if (o.dasi) { g.fillStyle = o.dasi; g.beginPath(); g.moveTo(c - 26, 40); g.lineTo(c + 26, 40); g.lineTo(c + 14, 90); g.lineTo(c + 30, 330); g.lineTo(c, 385); g.lineTo(c - 30, 330); g.lineTo(c - 14, 90); g.fill(); }
        g.fillStyle = "rgba(0,0,0,.24)";
        [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(c + s * 150, 0); g.lineTo(c, 400); g.lineTo(c + s * 120, 230); g.lineTo(c + s * 168, 200); g.lineTo(c + s * 215, 0); g.fill(); });
        g.fillStyle = "#1b1b1b"; g.beginPath(); g.arc(c + 8, 425, 9, 0, 7); g.fill();
      } else if (o.pakai === "osis") {
        g.fillStyle = "#f7f8f8"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(80,90,100,.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(c, 0); g.lineTo(c, h); g.stroke();
        g.fillStyle = o.kulitCss; g.beginPath(); g.moveTo(c - 70, 0); g.lineTo(c, 86); g.lineTo(c + 70, 0); g.fill();
        g.fillStyle = "#e9ecee"; [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(c + s * 70, 0); g.lineTo(c, 92); g.lineTo(c + s * 62, 128); g.lineTo(c + s * 140, 0); g.fill(); g.stroke(); });
        g.fillStyle = "#7e868d"; g.beginPath(); g.moveTo(c - 20, 80); g.lineTo(c + 20, 80); g.lineTo(c + 12, 120); g.lineTo(c + 26, 390); g.lineTo(c, 440); g.lineTo(c - 26, 390); g.lineTo(c - 12, 120); g.fill();
        g.strokeStyle = "rgba(80,90,100,.55)"; g.strokeRect(c + 62, 205, 82, 100); g.beginPath(); g.moveTo(c + 62, 228); g.lineTo(c + 144, 228); g.stroke();
        g.fillStyle = "#7a2b22"; g.beginPath(); g.moveTo(c + 82, 236); g.lineTo(c + 124, 236); g.lineTo(c + 124, 272); g.lineTo(c + 103, 294); g.lineTo(c + 82, 272); g.fill(); g.fillStyle = "#f2c230"; g.beginPath(); g.arc(c + 103, 259, 10, 0, 7); g.fill();
        g.fillStyle = "#20262c"; g.fillRect(c - 146, 196, 86, 26); g.fillStyle = "#fff"; g.fillRect(c - 136, 205, 66, 8);
        g.fillStyle = "#17191b"; g.fillRect(0, h - 22, w, 22); g.fillStyle = "#c9ccd0"; g.fillRect(c - 20, h - 22, 40, 22);
      } else if (o.pakai === "kebaya") {
        g.fillStyle = o.baju; g.fillRect(0, 0, w, h); g.fillStyle = o.motif; for (var ky = 0; ky < h; ky += 34) for (var kx = 0; kx < w; kx += 34) { g.globalAlpha = .55; g.beginPath(); g.arc(kx + (ky / 34 % 2) * 17, ky, 5, 0, 7); g.fill(); for (var kd = 0; kd < 4; kd++) { g.beginPath(); g.arc(kx + (ky / 34 % 2) * 17 + Math.cos(kd * 1.57) * 9, ky + Math.sin(kd * 1.57) * 9, 2.4, 0, 7); g.fill(); } } g.globalAlpha = 1;
        g.fillStyle = o.kulitCss; g.beginPath(); g.moveTo(c - 110, 0); g.lineTo(c, 150); g.lineTo(c + 110, 0); g.fill(); g.strokeStyle = o.motif; g.lineWidth = 13; g.beginPath(); g.moveTo(c - 114, 0); g.lineTo(c, 154); g.lineTo(c + 114, 0); g.moveTo(c, 154); g.lineTo(c, h); g.stroke();
      } else if (o.pakai === "beskap") {
        g.fillStyle = o.baju; g.fillRect(0, 0, w, h); g.fillStyle = o.motif; g.fillRect(0, 0, w, 40); g.fillRect(c - 20, 0, 40, h); g.fillStyle = o.baju; for (var bi = 0; bi < 12; bi++) { g.beginPath(); g.arc(c, 58 + bi * 40, 9, 0, 7); g.fill(); }
        g.strokeStyle = o.motif; g.lineWidth = 6; [-1, 1].forEach(function (s) { for (var q = 0; q < 4; q++) { g.beginPath(); g.arc(c + s * (62 + q * 5), 110 + q * 92, 30, 0, 5); g.stroke(); } });
      } else {
        g.fillStyle = o.baju; g.fillRect(0, 0, w, h);
        if (o.motif) { g.fillStyle = o.motif; for (var y = 110; y < h; y += 90) g.fillRect(0, y, w, 34); }
        if (o.pakai === "jaket") {
          g.fillStyle = o.dalam; g.beginPath(); g.moveTo(c - 120, 0); g.lineTo(c - 60, h); g.lineTo(c + 60, h); g.lineTo(c + 120, 0); g.fill();
          g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 5; g.beginPath(); g.moveTo(c - 126, 0); g.lineTo(c - 66, h); g.moveTo(c + 126, 0); g.lineTo(c + 66, h); g.stroke();
        }
      }
    });
  }

  /* ---------- pemain ---------- */
  function pemain(o) {
    o.kulitCss = "#" + new T.Color(o.kulit).getHexString();
    var g = new T.Group(), kulit = mat(o.kulit, { roughness: .58 }), rambut = mat(o.rambut || 0x17110e, { roughness: .5 });
    var titik = [[0, 0], [.17, 0], [.176, .1], [.172, .24], [.196, .39], [.2, .46], [.172, .525], [.095, .57], [.055, .595]].map(function (p) { return new T.Vector2(p[0], p[1]); });
    var kain = new T.MeshStandardMaterial({ map: baju(o), roughness: .85 }), badan = new T.Group(); g.add(badan);
    var torso = mesh(new T.LatheGeometry(titik, 44, Math.PI), kain, 0, 0, 0, badan); torso.scale.z = .66;
    var lengan = mat(o.lengan || o.baju, { roughness: .85 });
    cyl(.05, .056, .14, kulit, 0, .62, 0, badan);
    var kepala = new T.Group(); kepala.position.set(0, .67, .01); badan.add(kepala);
    bola(.13, kulit, 0, .135, 0, kepala, [.93, 1.12, .98]); bola(.098, kulit, 0, .06, .02, kepala, [1.02, .86, .92]);
    [-1, 1].forEach(function (s) { if (o.gaya !== "hijab") bola(.03, kulit, s * .12, .125, -.005, kepala, [.5, 1, .8]); });
    var mata = [-1, 1].map(function (s) {
      var m = new T.Group(); m.position.set(s * .046, .147, .109); kepala.add(m);
      bola(.0215, mat(0xfaf8f2, { roughness: .3 }), 0, 0, 0, m, [1.12, 1, .55]).castShadow = false;
      var iris = bola(.0128, mat(0x24140c, { roughness: .15 }), 0, 0, .0078, m, [1, 1, .5]); iris.castShadow = false;
      mesh(new T.SphereGeometry(.0036, 8, 8), new T.MeshBasicMaterial({ color: 0xffffff }), .004, .005, .0142, m).castShadow = false;
      var alis = kapsul(.0052, .034, rambut, s * .047, .187, .115, kepala); alis.rotation.set(0, s * .3, Math.PI / 2 - s * .12); m.alis = alis; return m;
    });
    bola(.0185, kulit, 0, .108, .13, kepala, [.92, 1.1, .95]);
    var bibir = mat(o.bibir || 0x9a4a40, { roughness: .5 }), mulut = new T.Group(); mulut.position.set(0, .063, .1155); mulut.rotation.x = .12; kepala.add(mulut);
    mesh(new T.TorusGeometry(.029, .0048, 8, 20, Math.PI), bibir, 0, .008, 0, mulut).rotation.z = Math.PI;
    var buka = mesh(new T.CircleGeometry(.029, 20, Math.PI, Math.PI), new T.MeshBasicMaterial({ color: 0x3d1211 }), 0, .008, .002, mulut);
    var gigi = mesh(new T.PlaneGeometry(.042, .008), new T.MeshBasicMaterial({ color: 0xf4efe6 }), 0, .004, .0035, mulut);

    /* rambut, kerudung, atau blangkon */
    function tudung(m, r) { var k = mesh(new T.SphereGeometry(r, 36, 20, 0, Math.PI * 2, 0, 1.42), m, 0, .142, -.012, kepala); k.scale.set(.96, 1.13, 1.03); k.rotation.x = -.3; return k; }
    if (o.gaya === "hijab") {
      var h = mat(o.kerudung, { roughness: .8, side: T.DoubleSide }), gk = new T.SphereGeometry(.156, 40, 24, 0, Math.PI * 2, .8, Math.PI - .8); gk.rotateX(Math.PI / 2);
      var k1 = mesh(gk, h, 0, .125, -.012, kepala); k1.scale.set(.97, 1.13, 1.02);
      var jt = mesh(new T.LatheGeometry([[.235, -.23], [.225, -.17], [.165, -.09], [.128, -.02], [.118, .05]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 40, Math.PI), h, 0, 0, 0, kepala); jt.scale.z = .84;
      mesh(new T.TorusGeometry(.108, .009, 8, 40), mat(new T.Color(o.kerudung).multiplyScalar(.7)), 0, .132, .098, kepala).scale.y = 1.13;
      bola(.011, mat(0xf0c75e, { metalness: .6, roughness: .3 }), .07, -.02, .115, kepala);
    } else if (o.gaya === "blangkon") {
      var bl = new T.MeshStandardMaterial({ map: kanvas(512, 256, function (c, w, h2) { kawung(c, w, h2, "#3a2216", "#d9a441", 42); }), roughness: .8 });
      tudung(bl, .146); bola(.034, bl, 0, .09, -.142, kepala);
      mesh(new T.TorusGeometry(.128, .012, 8, 40), mat(0x2a170f), 0, .19, -.012, kepala).rotation.x = Math.PI / 2 - .16;
    } else {
      tudung(rambut, .141);
      for (var i = -2; i <= 2; i++) { var j = bola(.036, rambut, i * .036 + .012, .247 - Math.abs(i) * .009, .078 - Math.abs(i) * .012, kepala, [1.1, .72, .9]); j.rotation.z = -.4 - i * .12; }
      if (o.gaya === "panjang") { bola(.12, rambut, 0, .03, -.065, kepala, [1.12, 1.75, .62]); [-1, 1].forEach(function (s) { bola(.045, rambut, s * .118, .03, -.005, kepala, [.7, 2.9, 1]); }); }
      if (o.gaya === "peci") { var pc = cyl(.128, .134, .1, mat(0x141416, { roughness: .95 }), 0, .262, -.012, kepala, 40); pc.scale.z = 1.12; pc.rotation.x = -.1; }
      if (o.gaya === "sanggul") {
        bola(.095, rambut, 0, .15, -.15, kepala, [1.25, 1, .8]); var ms = mat(0xf0c75e, { metalness: .75, roughness: .25 }), pt = mat(0xfffdf4, { roughness: .9 });
        for (var u = -2; u <= 2; u++) { batang(V(u * .025, .24, -.06), V(u * .062, .4 - Math.abs(u) * .022, -.05), .003, ms, kepala); bola(.017, ms, u * .062, .405 - Math.abs(u) * .022, -.05, kepala, [1, 1.3, .6]); }
        for (u = 0; u < 13; u++) { var au = (u / 12 - .5) * 2.5; bola(.0125, u % 3 === 1 ? ms : pt, Math.sin(au) * .125, .2 + Math.cos(au) * .075, .05 - Math.abs(au) * .03, kepala); }
        for (u = 0; u < 11; u++) bola(.0115, pt, .118 + Math.sin(u) * .004, .13 - u * .021, .012, kepala); [-1, 1].forEach(function (s) { bola(.012, ms, s * .127, .085, .01, kepala); });
      }
      if (o.gaya === "belah") [[-.07, .255, .085, .05], [-.02, .272, .092, .055], [.04, .27, .088, .052], [.088, .25, .07, .042]].forEach(function (q) { bola(q[3], rambut, q[0], q[1], q[2], kepala, [1.15, .55, .8]); });
      if (o.gaya === "jambul") bola(.055, rambut, .01, .29, .05, kepala, [1.5, .75, 1]);
    }
    if (o.kacamata) {
      var fr = mat(0x1d1d20, { roughness: .3 });
      [-1, 1].forEach(function (s) { mesh(new T.TorusGeometry(.034, .0034, 8, 28), fr, s * .047, .145, .131, kepala); batang(V(s * .08, .148, .125), V(s * .124, .145, .0), .003, fr, kepala); });
      batang(V(-.014, .149, .134), V(.014, .149, .134), .003, fr, kepala);
    }
    if (o.jenggot) { var jg = bola(.1, rambut, 0, .043, .008, kepala, [1.03, .72, .93]); jg.position.y = .03; }

    var tangan = [-1, 1].map(function (s) {
      var b = new T.Group(), e = new T.Group(); b.position.set(s * .2, .47, 0); badan.add(b);
      bola(.058, lengan, 0, -.005, 0, b); kapsul(.047, .19, lengan, 0, -.125, 0, b);
      e.position.y = -.25; b.add(e); bola(.045, lengan, 0, 0, 0, e);
      kapsul(o.pendek ? .034 : .041, .15, o.pendek ? kulit : lengan, 0, -.11, 0, e);
      bola(.042, kulit, 0, -.232, .006, e, [.82, 1.15, .62]); kapsul(.0115, .03, kulit, -s * .03, -.225, .02, e).rotation.z = -s * .5;
      return { b: b, e: e, s: s };
    });
    var celana = mat(o.celana || 0x23262d, { roughness: .9 }), sepatu = mat(o.sepatu || 0x151515, { roughness: .4 });
    [-1, 1].forEach(function (s) {
      if (o.duduk) {
        var p = kapsul(.074, .3, celana, s * .1, .0, .2, g); p.rotation.x = Math.PI / 2;
        kapsul(.056, .3, celana, s * .1, -.22, .4, g); var sp = bola(.06, sepatu, s * .1, -.43, .45, g, [.85, .62, 1.6]); sp.castShadow = true;
      } else { kapsul(.077, .66, celana, s * .09, -.4, 0, g); bola(.062, sepatu, s * .09, -.86, .05, g, [.85, .7, 1.7]); }
    });
    bola(.17, celana, 0, .01, 0, g, [1, .5, .72]);

    var st = { g: g, badan: badan, kepala: kepala, tangan: tangan, bicara: false, tawa: false, lambai: false, toleh: 0, fase: Math.random() * 9, kedip: 2 + Math.random() * 3 };
    st.pose = function (k, bx, bz, ex, ez) { var a = tangan[k]; a.b.rotation.set(bx, 0, a.s * bz); a.e.rotation.set(ex, 0, a.s * ez); a.dasar = [bx, bz, ex, ez]; };
    st.pose(0, 0, .1, -.2, 0); st.pose(1, 0, .1, -.2, 0);
    st.update = function (t, dt) {
      var f = t + st.fase, v = st.bicara ? mulut !== null ? mulut : Math.min(1, Math.abs(Math.sin(f * 10.5) * .65 + Math.sin(f * 16.3) * .45)) : st.tawa ? .75 + Math.sin(f * 14) * .2 : 0;
      buka.scale.y = Math.max(.001, v * .85); gigi.visible = v > .3;
      kepala.rotation.y += (st.toleh - kepala.rotation.y) * Math.min(1, dt * 5);
      kepala.rotation.x = Math.sin(f * 1.1) * .02 + (st.bicara ? Math.sin(f * 4.3) * .045 : 0) + (st.angguk ? Math.sin(f * 7) * .1 : 0) - (st.tawa ? .12 : 0);
      kepala.rotation.z = Math.sin(f * .8) * .025 + (st.bicara ? Math.sin(f * 2.6) * .035 : 0);
      badan.scale.y = 1 + Math.sin(f * 1.7) * .006; if (st.tawa) badan.rotation.x = Math.sin(f * 14) * .015; else badan.rotation.x *= .9;
      st.kedip -= dt; if (st.kedip < 0) st.kedip = 2 + Math.random() * 3.5;
      var tutup = st.kedip < .12 ? .12 : st.tawa ? .45 : 1; mata.forEach(function (m) { m.scale.y = tutup; m.alis.position.y = .187 + (st.bicara ? Math.max(0, Math.sin(f * 2.1)) * .008 : 0); });
      tangan.forEach(function (a, i) {
        var d = a.dasar, x = d[0], z = d[1], ex = d[2], ez = d[3];
        if (st.lambai && i === 1) { x = -.4; z = 2.4; ex = -.2; ez = .35 + Math.sin(f * 9) * .4; }
        else if (st.bicara && !st.alat && i === 1) { x += -.16 + Math.sin(f * 2.4) * .12; ex += -.3 + Math.sin(f * 3.1) * .2; }
        if (st.alat) { var q = st.alat(i, t, d); if (q) { x = q[0]; z = q[1]; ex = q[2]; ez = q[3]; } }
        var l = Math.min(1, dt * (st.alat ? 22 : 8));
        a.b.rotation.x += (x - a.b.rotation.x) * l; a.b.rotation.z += (a.s * z - a.b.rotation.z) * l; a.e.rotation.x += (ex - a.e.rotation.x) * l; a.e.rotation.z += (a.s * ez - a.e.rotation.z) * l;
      });
      if (st.extra) st.extra(t, dt);
    };
    scene.add(g); return st;
  }
  function taruh(id, o, x, y, z, yaw) { var p = pemain(o); p.g.position.set(x, y, z); p.g.rotation.y = yaw || 0; orang[id] = p; return p; }

  /* ---------- cahaya ---------- */
  function cahaya(langit, tanah, h, warnaKunci, kunci, warnaTepi, tepi) {
    scene.add(new T.HemisphereLight(langit, tanah, h));
    var k = new T.DirectionalLight(warnaKunci, kunci); k.position.set(-2.6, 4.6, 4.2); k.target.position.set(0, .8, -.3); k.castShadow = true;
    k.shadow.mapSize.set(1024, 1024); var s = k.shadow.camera; s.left = -3.2; s.right = 3.2; s.top = 3; s.bottom = -2.4; s.near = 1; s.far = 13; k.shadow.bias = -.0006; k.shadow.normalBias = .018; k.shadow.radius = 4;
    scene.add(k, k.target);
    var f = new T.DirectionalLight(0xffffff, kunci * .28); f.position.set(3.4, 2.4, 4); scene.add(f);
    var r = new T.DirectionalLight(warnaTepi, tepi); r.position.set(1.6, 3.6, -4.2); scene.add(r); return k;
  }

  /* ---------- layar grafis set berita ---------- */
  function gambarLayar(j) {
    var g = layarTV.c.getContext("2d"), w = 1024, h = 576, F = function (s, b) { return (b || 800) + " " + s + "px 'Barlow Condensed',sans-serif"; };
    var gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#0b6f7d"); gr.addColorStop(1, "#073a4c"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.textBaseline = "alphabetic"; g.textAlign = "left";
    g.fillStyle = "rgba(255,255,255,.05)"; for (var i = 0; i < 9; i++) { g.save(); g.translate(120 * i, 0); g.transform(1, 0, -.4, 1, 0, 0); g.fillRect(0, 0, 50, h); g.restore(); }
    if (j === "grafik") {
      g.fillStyle = "#fff"; g.font = F(62); g.fillText("Karya film pelajar yang masuk", 60, 95);
      [["Tahun lalu", 48, "#8fd0d6"], ["Tahun ini", 96, "#ff7a59"]].forEach(function (d, i) {
        var x = 200 + i * 350, t = d[1] * 3.1; g.fillStyle = d[2]; g.fillRect(x, 470 - t, 220, t); g.fillStyle = "#fff"; g.font = F(84); g.textAlign = "center"; g.fillText(d[1], x + 110, 455 - t); g.font = F(42, 600); g.fillText(d[0], x + 110, 525); g.textAlign = "left";
      });
    } else if (j === "cuaca") {
      var n = g.createLinearGradient(0, 0, 0, h); n.addColorStop(0, "#101f4d"); n.addColorStop(1, "#38528f"); g.fillStyle = n; g.fillRect(0, 0, w, h);
      for (i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255," + (.3 + (i % 5) * .13) + ")"; g.fillRect((i * 173) % w, (i * 97) % 380, 4, 4); }
      g.fillStyle = "#fdf3cf"; g.beginPath(); g.arc(270, 250, 110, 0, 7); g.fill(); g.fillStyle = "#17285a"; g.beginPath(); g.arc(318, 218, 96, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.font = F(210); g.fillText("24°", 500, 320); g.font = F(62, 600); g.fillText("Solo, cerah berawan", 500, 400);
      kota(g, w, h, "#0b1533");
    } else if (j === "olahraga") {
      g.fillStyle = "#ff7a59"; g.fillRect(0, 0, 420, h); g.fillStyle = "#fff"; g.beginPath(); g.arc(235, 288, 150, 0, 7); g.fill(); g.strokeStyle = "#0b6f7d"; g.lineWidth = 11; for (i = 0; i < 3; i++) { g.save(); g.translate(235, 288); g.rotate(i * 2.09); g.beginPath(); g.arc(-95, -60, 150, .05, 1.25); g.stroke(); g.beginPath(); g.arc(-125, -70, 150, .1, 1.1); g.stroke(); g.restore(); }
      g.fillStyle = "#fff"; g.font = F(118); g.fillText("Final Voli", 470, 265); g.fillText("Antar-SMK", 470, 375); g.font = F(46, 600); g.fillText("Sore ini, pukul 16.00", 474, 440);
    } else if (j === "festival") {
      g.fillStyle = "#ff7a59"; g.beginPath(); g.arc(270, 288, 165, 0, 7); g.fill(); g.fillStyle = "#073a4c";
      for (i = 0; i < 5; i++) { var a = i * Math.PI * 2 / 5 - Math.PI / 2; g.beginPath(); g.arc(270 + Math.cos(a) * 95, 288 + Math.sin(a) * 95, 42, 0, 7); g.fill(); } g.beginPath(); g.arc(270, 288, 20, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.font = F(112); g.fillText("Festival", 490, 255); g.fillText("Film Pelajar", 490, 360); g.font = F(46, 600); g.fillText("Dibuka hari ini", 494, 425);
    } else {
      kota(g, w, h, "rgba(3,32,43,.75)"); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = F(170); g.fillText("SOLO HARI INI", w / 2, 285);
      g.fillStyle = "#ff7a59"; g.fillRect(w / 2 - 170, 315, 340, 14);
    }
    layarTV.t.needsUpdate = true;
  }
  function kota(g, w, h, warna) {
    g.fillStyle = warna; for (var i = 0; i < 26; i++) { var t = 45 + (i * 61) % 85; g.fillRect(i * 42, h - t, 38, t); }
    g.beginPath(); g.moveTo(400, h); g.lineTo(400, h - 95); g.lineTo(365, h - 95); g.lineTo(512, h - 190); g.lineTo(660, h - 95); g.lineTo(625, h - 95); g.lineTo(625, h); g.fill();
  }
  function tanda(teks, warna, w, h, ukuran) {
    return kanvas(1024, Math.round(1024 * h / w), function (g, a, b) { g.clearRect(0, 0, a, b); g.font = "800 " + ukuran + "px 'Barlow Condensed',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = warna; g.fillText(teks, a / 2, b / 2); });
  }

  /* ---------- set 1: berita ---------- */
  function setBerita() {
    scene.background = new T.Color(0x0a3440); cahaya(0xcfeef2, 0x20444c, 1.05, 0xfff1df, 2.5, 0x7fe3ee, 2.2);
    var lantai = mesh(new T.CircleGeometry(7, 64), mat(0x0d4150, { roughness: .32, metalness: .15 }), 0, 0, 0); lantai.rotation.x = -Math.PI / 2;
    mesh(new T.RingGeometry(2.35, 2.42, 80), new T.MeshBasicMaterial({ color: 0xff7a59 }), 0, .004, -.3).rotation.x = -Math.PI / 2;
    mesh(new T.CylinderGeometry(4.6, 4.6, 5, 64, 1, true, Math.PI * .42, Math.PI * 1.16), mat(0x0e4f60, { side: T.DoubleSide, roughness: .9 }), 0, 2.5, 1);
    for (var i = -5; i <= 5; i++) { if (Math.abs(i) < 2) continue; var a = i * .15, x = Math.sin(a) * 4.45, z = 1 - Math.cos(a) * 4.45; var s = box(.09, 4.2, .05, new T.MeshBasicMaterial({ color: i % 2 ? 0x3cc3cf : 0xff8f70 }), x, 2.2, z); s.rotation.y = -a; s.castShadow = false; }
    layarTV = { c: document.createElement("canvas") }; layarTV.c.width = 1024; layarTV.c.height = 576; layarTV.t = new T.CanvasTexture(layarTV.c); layarTV.t.colorSpace = T.SRGBColorSpace; layarTV.t.anisotropy = 8;
    box(3.66, 2.12, .1, mat(0x062630), 0, 2.2, -2.68); var l = mesh(new T.PlaneGeometry(3.5, 1.97), new T.MeshBasicMaterial({ map: layarTV.t, toneMapped: false }), 0, 2.2, -2.62); l.castShadow = false; gambarLayar("judul");
    var atas = cyl(1, 1, .055, mat(0xf4f1ea, { roughness: .28 }), 0, .79, 0, null, 72); atas.scale.set(1.72, 1, .58);
    var bd = cyl(1, .9, .74, mat(0x0b5a6b, { roughness: .4 }), 0, .39, 0, null, 72); bd.scale.set(1.56, 1, .46);
    var gl = mesh(new T.TorusGeometry(1, .014, 8, 90), new T.MeshBasicMaterial({ color: 0xff7a59 }), 0, .745, 0); gl.rotation.x = Math.PI / 2; gl.scale.set(1.62, .5, 1);
    mesh(new T.PlaneGeometry(1.35, .26), new T.MeshBasicMaterial({ map: tanda("SOLO HARI INI", "#ffffff", 1.35, .26, 170), transparent: true }), 0, .45, .475).castShadow = false;
    [-1, 1].forEach(function (s) { var kt = box(.22, .006, .3, mat(0xffffff), s * .6, .822, -.12); kt.rotation.y = s * .2; cyl(.036, .03, .09, mat(s < 0 ? 0xff7a59 : 0x3cc3cf), s * .98, .862, -.06); box(.46, .62, .07, mat(0x062630), s * .62, .95, -1.02); });
    var r = taruh("rara", { kulit: 0xd9a27a, pakai: "jas", baju: "#b8392e", dalam: "#f7efe4", gaya: "hijab", kerudung: 0xf0dcc0, bibir: 0xb04a48, duduk: true }, -.62, .5, -.7, .14);
    var b = taruh("bima", { kulit: 0xb97f58, pakai: "batik", baju: "#253a5e", motif: "#e0b565", gaya: "pendek", duduk: true }, .62, .5, -.7, -.14);
    [r, b].forEach(function (p) { p.pose(0, -.62, .1, -1.0, -.55); p.pose(1, -.62, .1, -1.0, -.55); });
    lapangan();
    aturKamera([[0, 1.7, 4.7, 0, 1.36, -.8, 34], [-.36, 1.33, 1.95, -.61, 1.2, -.7, 20], [.36, 1.33, 1.95, .61, 1.2, -.7, 20], [0, 2.25, 1.7, 0, 2.2, -2.62, 26], [0, 1.42, 3.1, 0, 1.2, -.7, 24], [30.1, 1.58, 3, 30, 1.47, 0, 25]]);
  }

  /* lokasi reporter, dibangun jauh dari studio (x = 30) */
  function lapangan() {
    mesh(new T.PlaneGeometry(9, 5), new T.MeshBasicMaterial({ map: kanvas(1280, 711, function (g, w, h) {
      var s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#2b2a5e"); s.addColorStop(.55, "#a8527a"); s.addColorStop(.8, "#f0a067"); g.fillStyle = s; g.fillRect(0, 0, w, h);
      g.fillStyle = "#3b2a4e"; g.fillRect(250, 330, 780, 300); g.beginPath(); g.moveTo(200, 340); g.lineTo(420, 250); g.lineTo(500, 250); g.lineTo(640, 150); g.lineTo(780, 250); g.lineTo(860, 250); g.lineTo(1080, 340); g.fill();
      for (var i = 0; i < 7; i++) { g.fillStyle = "#ffd27a"; g.fillRect(300 + i * 102, 430, 58, 130); g.fillStyle = "#3b2a4e"; g.fillRect(327 + i * 102, 430, 5, 130); }
      g.fillStyle = "#d3452f"; g.fillRect(330, 345, 620, 62); g.fillStyle = "#fff"; g.font = "800 46px 'Barlow Condensed',sans-serif"; g.textAlign = "center"; g.fillText("FESTIVAL FILM PELAJAR", 640, 393); g.fillStyle = "#2a1f3a"; g.fillRect(0, 610, w, 110);
    }) }), 30, 2.1, -3.4).castShadow = false;
    mesh(new T.PlaneGeometry(10, 8), mat(0x4a3b52, { roughness: .8 }), 30, 0, 0).rotation.x = -Math.PI / 2;
    for (var i = 0; i < 15; i++) { var x = 26.9 + i * .44, y = 2.52 - Math.pow((i - 7) / 7, 2) * -.32; mesh(new T.SphereGeometry(.045, 12, 10), new T.MeshBasicMaterial({ color: i % 2 ? 0xffe2a0 : 0xff9d7a }), x, y, -1.5).castShadow = false; }
    var w = [0x7a3f5a, 0x3e4f7a, 0x6a5a3a, 0x3a6a60, 0x80502f]; for (i = 0; i < 9; i++) { x = 27.7 + i * .57; if (Math.abs(x - 30) < .4) continue; var z = -2 - (i % 3) * .3; bola(.13, mat([0xb97f58, 0xd9a27a, 0x8f5f40][i % 3]), x, 1.5 - (i % 2) * .08, z); bola(.142, mat(0x1d1512), x, 1.525 - (i % 2) * .08, z + .025); kapsul(.17, .62, mat(w[i % 5]), x, 1.0 - (i % 2) * .08, z); }
    var n = taruh("nadia", { kulit: 0xcf9670, pakai: "jaket", baju: "#1f6f78", dalam: "#f4efe4", gaya: "hijab", kerudung: 0xe4785c, bibir: 0xb04a48, celana: 0x2b2b33 }, 30, .92, 0, .03);
    n.pose(0, 0, .12, -.25, 0); n.pose(1, -.62, .02, -1.86, -.42); n.alat = function (k, t, d) { return k === 1 ? d : n.bicara ? [-.35 + Math.sin(t * 2.3) * .15, .2, -1.0 + Math.sin(t * 3) * .2, -.1] : null; };
    var e = n.tangan[1].e; mesh(new T.CylinderGeometry(.016, .02, .17, 12), mat(0x1b1b1e), 0, -.25, .07, e).rotation.x = Math.PI / 2 + .3; bola(.036, mat(0xd3452f, { roughness: 1 }), 0, -.283, .165, e);
  }

  /* ---------- set 2: gelar wicara ---------- */
  function setKopi() {
    scene.background = new T.Color(0x5b3a28); cahaya(0xffe3c4, 0x5a3a28, 1.1, 0xffe0b8, 2.4, 0xffb36b, 1.9);
    var kayu = kanvas(1024, 1024, function (g, w, h) { for (var i = 0; i < 12; i++) { g.fillStyle = ["#8a5a38", "#7d5031", "#946341", "#83553a"][i % 4]; g.fillRect(i * w / 12, 0, w / 12, h); g.fillStyle = "rgba(40,20,8,.35)"; g.fillRect(i * w / 12, 0, 4, h); for (var j = 0; j < 7; j++) { g.fillStyle = "rgba(50,25,10,.1)"; g.fillRect(i * w / 12 + 10 + j * 10, 0, 3, h); } } });
    kayu.wrapS = kayu.wrapT = T.RepeatWrapping; kayu.repeat.set(2, 2); mesh(new T.PlaneGeometry(10, 9), mat(0xffffff, { map: kayu, roughness: .55 }), 0, 0, 1).rotation.x = -Math.PI / 2;
    var bata = kanvas(1024, 512, function (g, w, h) { g.fillStyle = "#c9b39b"; g.fillRect(0, 0, w, h); for (var y = 0; y < 16; y++) for (var x = -1; x < 14; x++) { g.fillStyle = ["#b0573a", "#a34c33", "#bd6646", "#9b4630"][(x * 7 + y * 5 + 40) % 4]; g.fillRect(x * 78 + (y % 2) * 39 + 3, y * 32 + 3, 72, 26); } });
    mesh(new T.PlaneGeometry(9, 4.2), mat(0xffffff, { map: bata, roughness: .95 }), 0, 2.1, -1.7);
    mesh(new T.CircleGeometry(1.35, 64), mat(0x3b6b54, { roughness: .8, side: T.DoubleSide }), 1.0, .015, .2).rotation.x = -Math.PI / 2;
    mesh(new T.CircleGeometry(1.0, 48), mat(0xe8c27a, { roughness: .9 }), -1.2, .012, .3).rotation.x = -Math.PI / 2;
    mesh(new T.PlaneGeometry(2.1, .62), new T.MeshBasicMaterial({ map: tanda("Kopi Sore", "#ffe9b8", 2.1, .62, 270), transparent: true, toneMapped: false }), -.15, 2.35, -1.6).castShadow = false;
    /* jendela dan rak */
    box(1.5, 1.7, .06, mat(0x4a2c1b), 2.4, 1.75, -1.66); mesh(new T.PlaneGeometry(1.32, 1.52), new T.MeshBasicMaterial({ map: kanvas(256, 300, function (g, w, h) { var s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#ffcf8a"); s.addColorStop(1, "#f48b5a"); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = "#fff3cf"; g.beginPath(); g.arc(80, 190, 34, 0, 7); g.fill(); g.fillStyle = "#8a4a3f"; for (var i = 0; i < 8; i++) g.fillRect(i * 34, h - 50 - (i * 37) % 45, 30, 120); }) }), 2.4, 1.75, -1.62).castShadow = false;
    box(.05, 1.6, .05, mat(0x4a2c1b), 2.4, 1.75, -1.6); box(1.4, .05, .05, mat(0x4a2c1b), 2.4, 1.75, -1.6);
    [1.35, 1.9, 2.45].forEach(function (y, k) { box(1.35, .05, .24, mat(0x4a2c1b), -2.5, y, -1.56); for (var i = 0; i < 8; i++) { var w = [0x3b6b54, 0xe8c27a, 0xd4593b, 0xf0e3cd, 0x2f4d63][(i + k * 2) % 5]; if ((i + k) % 3) box(.07 + (i % 3) * .02, .26 + (i % 4) * .035, .16, mat(w), -3.05 + i * .15, y + .17, -1.55); else cyl(.05, .04, .11, mat(w), -3.05 + i * .15, y + .08, -1.53); } });
    [-1.25, .1, 1.45].forEach(function (x) { batang(V(x, 4, -.3), V(x, 2.62, -.3), .008, mat(0x222222)); var lp = mesh(new T.ConeGeometry(.2, .2, 32, 1, true), mat(0xd4593b, { side: T.DoubleSide }), x, 2.55, -.3); lp.castShadow = false; mesh(new T.SphereGeometry(.06, 16, 12), new T.MeshBasicMaterial({ color: 0xfff0c4 }), x, 2.48, -.3).castShadow = false; });
    /* sofa, kursi, meja */
    var so = mat(0x2f6b63, { roughness: .95 }); box(1.9, .3, .72, so, .85, .28, -.12); [.4, 1.3].forEach(function (x) { mesh(new T.BoxGeometry(.86, .13, .62), mat(0x3a7c73, { roughness: .95 }), x, .46, -.06); }); box(1.95, .62, .2, so, .85, .66, -.48); [-.12, 1.82].forEach(function (x) { var c = kapsul(.12, .56, so, x, .56, -.1); c.rotation.x = Math.PI / 2; });
    var ku = new T.Group(); ku.position.set(-1.28, 0, -.05); ku.rotation.y = .5; scene.add(ku); var ks = mat(0xd99a3d, { roughness: .95 }); box(.74, .3, .68, ks, 0, .29, 0, ku); box(.76, .72, .18, ks, 0, .68, -.36, ku); [-1, 1].forEach(function (s) { var c = kapsul(.08, .48, ks, s * .39, .56, 0, ku); c.rotation.x = Math.PI / 2; });
    cyl(.42, .42, .045, mat(0x6b412a, { roughness: .4 }), -.2, .42, .85, null, 48); cyl(.05, .07, .4, mat(0x222222), -.2, .2, .85);
    [[-.35, .8], [-.05, .95], [-.12, .7]].forEach(function (p) { cyl(.075, .075, .012, mat(0xffffff), p[0], .45, p[1]); cyl(.044, .034, .07, mat(0xffffff, { roughness: .3 }), p[0], .49, p[1]); cyl(.038, .038, .004, mat(0x3a1d0e), p[0], .525, p[1]); });
    [[-2.35, -.7], [2.45, -.5]].forEach(function (p) { cyl(.2, .15, .36, mat(0xe9dcc6), p[0], .18, p[1]); for (var i = 0; i < 11; i++) { var d = bola(.15, mat(i % 2 ? 0x3f7d4c : 0x2f6640), p[0] + Math.sin(i * 2.4) * .19, .62 + (i % 5) * .15, p[1] + Math.cos(i * 2.4) * .17, null, [.45, 1.6, .16]); d.rotation.set(Math.cos(i) * .5, i * 2.4, Math.sin(i) * .6); } });
    var d = taruh("dimas", { kulit: 0xc08a62, pakai: "batik", baju: "#6b2f22", motif: "#f0c98a", gaya: "blangkon", duduk: true, celana: 0x2a2320 }, -1.28, .5, 0, .5);
    var s = taruh("sari", { kulit: 0xe0ad86, pakai: "jas", baju: "#e8b93f", dalam: "#2d4f58", gaya: "panjang", kacamata: true, bibir: 0xb5453f, duduk: true, celana: 0x2d4f58 }, .42, .55, 0, -.32);
    var a = taruh("arga", { kulit: 0xa9714c, pakai: "jaket", baju: "#3f5f8a", dalam: "#f1ede2", gaya: "jambul", jenggot: true, duduk: true, celana: 0x3b3b40, sepatu: 0xe9e4d8 }, 1.28, .55, 0, -.36);
    [d, s, a].forEach(function (p) { p.pose(0, -.42, .12, -1.0, -.4); p.pose(1, -.42, .12, -1.0, -.4); });
    aturKamera([[0, 1.62, 5.1, .02, 1.02, 0, 35], [-.36, 1.3, 2.25, -1.26, 1.2, .02, 20], [.1, 1.36, 3.35, .85, 1.05, 0, 27], [-.32, 1.33, 2.6, .42, 1.33, 0, 13.5], [.45, 1.33, 2.65, 1.26, 1.33, 0, 13.5], [-.02, 1.12, 1.95, -.18, .46, .83, 24]]);
  }

  /* ---------- set 3: konser ---------- */
  function setKonser() {
    scene.background = new T.Color(0x24103a); var kc = cahaya(0xd6a6ff, 0x2a1450, .75, 0xffd9ea, 1.55, 0x54d6ff, 2.4);
    mesh(new T.PlaneGeometry(14, 12), mat(0x1a0c2b, { roughness: .6 }), 0, -.62, 2).rotation.x = -Math.PI / 2;
    box(7, .6, 4.4, mat(0x34184f, { roughness: .35 }), 0, -.3, -.6); box(7, .05, .05, new T.MeshBasicMaterial({ color: 0xff5fa2 }), 0, -.05, 1.62); box(1.9, .3, 1.5, mat(0x4a2270), 1.2, .15, -1.5);
    var bar = []; for (var i = 0; i < 17; i++) { var m = new T.MeshBasicMaterial({ color: 0xff5fa2 }); var b = box(.2, 3.1, .06, m, -3.4 + i * .425, 1.75, -2.7); b.castShadow = false; bar.push(m); }
    var rg = mat(0x8d8a99, { metalness: .7, roughness: .35 });[-3.4, 3.4].forEach(function (x) { batang(V(x, -.6, .9), V(x, 3.7, .9), .05, rg); }); batang(V(-3.4, 3.6, .9), V(3.4, 3.6, .9), .045, rg); batang(V(-3.4, 3.85, .9), V(3.4, 3.85, .9), .045, rg); for (i = 0; i < 16; i++) batang(V(-3.4 + i * .425, i % 2 ? 3.6 : 3.85, .9), V(-3.4 + (i + 1) * .425, i % 2 ? 3.85 : 3.6, .9), .018, rg);
    var sorot = [-2.4, -.8, .8, 2.4].map(function (x, k) {
      cyl(.09, .12, .2, mat(0x17121f), x, 3.48, .9); var w = [0xff5fa2, 0x54d6ff, 0xffc94d, 0x9b7bff][k];
      var ge = new T.ConeGeometry(.62, 4, 32, 1, true); ge.translate(0, -2, 0);
      var c = new T.Mesh(ge, new T.MeshBasicMaterial({ color: w, transparent: true, opacity: .13, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); c.position.set(x, 3.45, .9); scene.add(c); return c;
    });
    [-2.9, 2.9].forEach(function (x) { box(.8, 1.2, .6, mat(0x141018), x, .6, .5); [.32, .85].forEach(function (y) { cyl(.24, .24, .03, mat(0x2d2636), x, y, .81).rotation.x = Math.PI / 2; cyl(.1, .1, .04, mat(0x55495f), x, y, .82).rotation.x = Math.PI / 2; }); });
    var os = { pakai: "osis", baju: "#f7f8f8", lengan: "#f4f5f5", pendek: true, celana: 0x7e868d, sepatu: 0x141414 }, siswa = function (x) { return Object.assign({}, os, x); };
    var v = taruh("vokalis", siswa({ kulit: 0xc08560, gaya: "belah" }), 0, .92, .55, .08);
    var gt = taruh("gitaris", siswa({ kulit: 0xb27a53, gaya: "pendek", kacamata: true }), -1.55, .92, .25, .22);
    var dr = taruh("drumer", siswa({ kulit: 0xcf9870, gaya: "pendek", duduk: true }), 1.2, .8, -1.75, -.1);
    /* mikrofon */
    batang(V(0, 0, .98), V(0, 1.44, .98), .012, rg); batang(V(0, 1.44, .98), V(0, 1.55, .87), .015, mat(0x222222)); bola(.034, mat(0x9a98a5, { metalness: .6, roughness: .4 }), 0, 1.575, .845); cyl(.15, .17, .03, mat(0x222222), 0, .015, .98);
    v.extra = function (t) { v.badan.rotation.x = -Math.abs(Math.sin(t * Math.PI / ketuk)) * .05; v.g.rotation.z = Math.sin(t * Math.PI / ketuk / 2) * .03; v.g.position.y = .92 + Math.abs(Math.sin(t * Math.PI / ketuk)) * .018; };
    /* gitar */
    function gitar(p, warna) {
    var gi = new T.Group(); gi.position.set(.02, .1, .185); gi.rotation.z = .32; p.badan.add(gi); var gb = mat(warna, { roughness: .22 });
    [[-.09, -.02, .115], [-.2, -.01, .14]].forEach(function (p) { var c = cyl(p[2], p[2], .05, gb, p[0], p[1], 0, gi, 40); c.rotation.x = Math.PI / 2; });
    var pg = cyl(.075, .075, .054, mat(0xf6efe0), -.13, -.01, .002, gi); pg.rotation.x = Math.PI / 2; box(.52, .042, .028, mat(0x5b351f), .22, 0, .025, gi); box(.11, .07, .024, gb, .52, .005, .025, gi);
    for (var i = 0; i < 4; i++) box(.7, .0022, .002, new T.MeshBasicMaterial({ color: 0xf2f2f2 }), .13, -.013 + i * .009, .043, gi).castShadow = false;
    }
    gitar(gt, 0xe2543c); gitar(v, 0x2f6fb5);
    [v, gt].forEach(function (p) { p.pose(0, -.35, .1, -1.2, -.75); p.pose(1, -.52, .46, -.92, -.02); });
    v.alat = function (i, t, d) { return i === 0 ? [d[0], d[1], d[2] + Math.sin(t * Math.PI * 2 / ketuk) * .11, d[3]] : [d[0], d[1] + Math.sin(t * 1.7) * .03, d[2], d[3]]; };
    gt.alat = function (i, t, d) { var c = gt.solo ? 1 : .4; return i === 0 ? [d[0], d[1], d[2] + Math.sin(t * Math.PI * 2 / ketuk) * .13 * c, d[3]] : [d[0], d[1] + Math.sin(t * 2.1) * .05 * c, d[2], d[3]]; };
    gt.extra = function (t) { gt.badan.rotation.x = gt.solo ? -.1 + Math.sin(t * 5.2) * .05 : 0; gt.g.position.y = .92 + Math.abs(Math.sin(t * Math.PI / ketuk)) * (gt.solo ? .05 : .02); };
    /* drum */
    var kl = mat(0xffc94d, { metalness: .75, roughness: .28 }), dm = mat(0xc2264a, { roughness: .25 }), kp = mat(0xf5f1e8);
    function tong(r, h, x, y, z, rx) { var k = new T.Group(); k.position.set(x, y, z); k.rotation.x = rx || 0; scene.add(k); cyl(r, r, h, dm, 0, 0, 0, k); cyl(r * .97, r * .97, h + .012, kp, 0, 0, 0, k);[-1, 1].forEach(function (s) { mesh(new T.TorusGeometry(r, .009, 8, 36), rg, 0, s * h / 2, 0, k).rotation.x = Math.PI / 2; }); return k; }
    tong(.3, .36, 1.2, .6, -1.02, Math.PI / 2); tong(.15, .17, 1.02, 1.0, -1.18, .3); tong(.16, .18, 1.38, 1.0, -1.18, .3); tong(.17, .13, .82, .88, -1.42, .1); tong(.2, .32, 1.68, .72, -1.4, 0);
    var sb = [[.62, 1.18, -1.32], [.8, 1.48, -1.12], [1.72, 1.46, -1.2]].map(function (p, k) { batang(V(p[0], .3, p[2]), V(p[0], p[1], p[2]), .009, rg); var c = cyl(k ? .23 : .17, k ? .23 : .17, .008, kl, p[0], p[1], p[2]); c.rotation.x = .18; return c; });
    dr.pose(0, -.75, .15, -.95, .1); dr.pose(1, -.75, .15, -.95, .1);
    dr.tangan.forEach(function (a) { batang(V(0, -.23, .02), V(-a.s * .03, -.3, .36), .008, mat(0xe8cfa0), a.e); });
    dr.alat = function (i, t, d) { var c = dr.solo ? 1 : .5, f = dr.solo ? ketuk : ketuk * 2; return [d[0] - Math.max(0, Math.sin((t + i * f / 2) * Math.PI * 2 / f)) * .55 * c, d[1] + (dr.solo ? Math.sin(t * 3 + i) * .4 : 0), d[2] + Math.max(0, Math.sin((t + i * f / 2) * Math.PI * 2 / f)) * .3 * c, d[3]]; };
    dr.extra = function (t) { sb.forEach(function (c, i) { c.rotation.z = Math.sin(t * 9 + i) * (dr.solo ? .09 : .025); }); };
    /* penonton */
    var gelap = mat(0x1c0f2c, { roughness: 1 }), pn = []; for (i = 0; i < 13; i++) { var p = new T.Group(), x = -3.1 + i * .52; p.position.set(x + (i % 2) * .1, -.15 - (i % 3) * .06, 3.1 + (i % 2) * .5); scene.add(p); bola(.14, gelap, 0, .42, 0, p); kapsul(.17, .4, gelap, 0, .02, 0, p); if (i % 3 !== 1) { [-1, 1].forEach(function (s) { var h = kapsul(.04, .42, gelap, s * .2, .55, 0, p); h.rotation.z = -s * .25; }); } pn.push(p); }
    gerak.push(function (t) {
      var k = Math.floor(t / ketuk / 2), kc2 = [0xff5fa2, 0x54d6ff, 0xffc94d, 0x9b7bff];
      bar.forEach(function (m, i) { m.color.setHex(kc2[(k + Math.abs(i - 8)) % 4]).multiplyScalar(.28 + .55 * Math.pow(1 - (t / ketuk / 2 % 1), 2)); });
      sorot.forEach(function (c, i) { c.rotation.z = Math.sin(t * .9 + i * 1.4) * .42; c.rotation.x = -.16 + Math.sin(t * .7 + i) * .22; });
      pn.forEach(function (p, i) { p.position.y = -.15 - (i % 3) * .06 + Math.abs(Math.sin(t * Math.PI / ketuk / 2 + i * .3)) * .07; });
    });
    aturKamera([[0, 1.85, 7.1, 0, 1.45, -.3, 37], [.62, 1.62, 3.1, .02, 1.6, .55, 17], [-.95, 1.5, 3.2, -1.5, 1.3, .25, 25], [.42, 2.0, 1.5, 1.2, 1.2, -1.5, 31], [-1.05, 1.32, 1.75, -1.42, 1.14, .42, 20], [0, 3.25, 5.4, 0, 1.0, -.5, 42]]);
  }

  /* ---------- set 4: pernikahan ---------- */
  function setNikah() {
    scene.background = new T.Color(0x4a2a1c); cahaya(0xfff0dc, 0x6a4430, 1.25, 0xfff0d6, 2.3, 0xffc98a, 2.0);
    mesh(new T.PlaneGeometry(14, 13), mat(0xb98a63, { roughness: .4 }), 0, 0, 2.5).rotation.x = -Math.PI / 2;
    box(1.5, .012, 7, mat(0x9c1f2e, { roughness: .95 }), 0, .006, 4.3); box(6.6, .25, 2.6, mat(0x7a1c28, { roughness: .8 }), 0, .125, -.7); box(6.64, .05, 2.64, mat(0xd9a441, { metalness: .5, roughness: .35 }), 0, .235, -.7);
    /* gebyok, sekat kayu ukir */
    var ukir = kanvas(1400, 780, function (g, w, h) {
      g.fillStyle = "#5a2f18"; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 5; i++) { var x = 14 + i * 277, t = i === 2 ? 60 : 130; g.fillStyle = "#3f1e0e"; g.fillRect(x, t, 264, h - t - 20); g.save(); g.beginPath(); g.rect(x + 16, t + 16, 232, h - t - 52); g.clip(); g.translate(x + 16, t + 16); kawung(g, 232, h, "#7a4322", "#e0b054", i === 2 ? 58 : 46); g.restore(); g.strokeStyle = "#e0b054"; g.lineWidth = 7; g.strokeRect(x + 10, t + 10, 244, h - t - 42); }
      g.fillStyle = "#e0b054"; for (i = 0; i < 47; i++) { g.beginPath(); g.arc(15 + i * 30, 40, 13, 0, 7); g.fill(); }
    });
    mesh(new T.PlaneGeometry(6.4, 3.4), mat(0xffffff, { map: ukir, roughness: .6 }), 0, 1.95, -1.95);
    [-3.2, -1.3, 1.3, 3.2].forEach(function (x) { box(.16, 3.5, .16, mat(0x3f1e0e), x, 2.0, -1.86); bola(.12, mat(0xd9a441, { metalness: .6, roughness: .3 }), x, 3.8, -1.86); });
    var bw = [0xffffff, 0xf6d3d8, 0xe88a9a, 0xfaf0dc, 0xd84f68], bm = bw.map(function (c) { return mat(c, { roughness: .9 }); }), dm = mat(0x4d7a45, { roughness: .9 }), ge = new T.IcosahedronGeometry(1, 1);
    function bunga(x, y, z, r, n) { for (var i = 0; i < n; i++) { var a = i * 2.4, q = Math.sqrt(i / n) * r, k = mesh(ge, i % 5 === 4 ? dm : bm[(i * 3 + n) % 5], x + Math.cos(a) * q, y + Math.sin(a) * q * .8, z + (1 - q / r) * .14 + (i % 3) * .02); k.scale.setScalar(.055 + (i % 4) * .013); k.castShadow = false; } }
    for (var i = 0; i < 11; i++) bunga(-2.6 + i * .52, 3.52 + Math.sin(i / 10 * Math.PI) * .2, -1.72, .24, 15);
    [-1, 1].forEach(function (s) { bunga(s * 1.25, 2.9, -1.7, .3, 22); bunga(s * 1.3, 2.35, -1.72, .2, 14); cyl(.13, .09, .9, mat(0xf6efe2), s * 2.75, .7, .1); bunga(s * 2.75, 1.42, .06, .4, 34); bunga(s * 1.1, .42, .52, .25, 20); });
    /* kursi pelaminan */
    var em = mat(0xd9a441, { metalness: .55, roughness: .32 }), bl = mat(0xf4e6d4, { roughness: .9 }); box(1.5, .1, .66, em, 0, .56, -.75); box(1.42, .16, .6, bl, 0, .66, -.72); box(1.5, .85, .12, em, 0, 1.12, -1.1); box(1.36, .7, .1, bl, 0, 1.12, -1.05); [-1, 1].forEach(function (s) { box(.09, .4, .6, em, s * .76, .8, -.75); bola(.07, em, s * .72, 1.6, -1.1); [-.98, -.5].forEach(function (z) { cyl(.035, .03, .28, em, s * .68, .39, z); }); });
    /* meja kecil dengan cincin */
    cyl(.16, .2, .72, mat(0xf6efe2), 0, .61, -.02); cyl(.21, .21, .03, em, 0, .98, -.02); box(.24, .05, .18, mat(0x9c1f2e, { roughness: 1 }), 0, 1.02, -.02); [-1, 1].forEach(function (s) { var c = mesh(new T.TorusGeometry(.03, .0065, 12, 36), mat(0xffd25e, { metalness: .85, roughness: .18 }), s * .038, 1.072, 0); c.rotation.x = -.35; for (var i = 0; i < 6; i++) { var k = mesh(ge, bm[i % 5], s * (.13 + (i % 2) * .035), 1.02 + (i % 3) * .015, -.08 + i * .025); k.scale.setScalar(.026); } });
    /* tamu, dilihat dari belakang */
    var bj = [0x8a3b52, 0x3b6b7a, 0xc98a3a, 0x5a5f8a, 0x4d7a5a, 0xa8553f];
    for (i = 0; i < 14; i++) { var s = i % 2 ? 1 : -1, x = s * (1.15 + (i >> 1) % 3 * .62), z = 2.35 + Math.floor(i / 6) * .85, m = mat(bj[(i * 5) % 6]); box(.42, .5, .06, bl, x, .72, z + .2); kapsul(.17, .32, m, x, .78, z); if (i % 3) { bola(.13, mat(0x1d1512), x, 1.22, z); } else { bola(.145, m, x, 1.22, z, null, [1, 1.08, 1]); } }
    [-1.4, 0, 1.4].forEach(function (x) { batang(V(x, 5, .6), V(x, 3.75, .6), .01, em); for (var j = 0; j < 8; j++) { var a = j * Math.PI / 4; mesh(new T.SphereGeometry(.045, 12, 10), new T.MeshBasicMaterial({ color: 0xfff0c4 }), x + Math.cos(a) * .22, 3.72, .6 + Math.sin(a) * .22).castShadow = false; } });
    var melati = mat(0xfffdf4, { roughness: .9 });
    function kalung(p) { for (var i = 0; i < 26; i++) { var a = (i / 25 - .5) * 2.7, y = .5 - Math.cos(a) * .22; var k = mesh(ge, melati, Math.sin(a) * .13, y, .118 + Math.cos(a) * .022, p.badan); k.scale.setScalar(.0135); } }
    var l = taruh("laras", { kulit: 0xe2b189, pakai: "kebaya", baju: "#f5e9d6", motif: "#d9a441", gaya: "sanggul", bibir: 0xc23a48, duduk: true, celana: 0x6b3a22, sepatu: 0xd9a441 }, -.33, .8, -.62, .1);
    var b = taruh("bagas", { kulit: 0xbd8560, pakai: "beskap", baju: "#2a1a16", motif: "#e0b054", gaya: "blangkon", duduk: true, celana: 0x6b3a22, sepatu: 0x15110f }, .33, .8, -.62, -.1);
    var ib = taruh("ibu", { kulit: 0xcf9a72, pakai: "kebaya", baju: "#8f2f49", motif: "#f0c98a", gaya: "hijab", kerudung: 0xd98aa0, bibir: 0xa84450, celana: 0x5a2c1c }, 1.55, 1.17, -.5, -.28);
    taruh("bapak", { kulit: 0xa9714c, pakai: "batik", baju: "#5a2b1a", motif: "#e6bd77", gaya: "peci", celana: 0x1d1d20 }, 2.12, 1.17, -.55, -.34);
    kalung(l); kalung(b);
    [l, b].forEach(function (p) { p.pose(0, -.5, .1, -1.0, -.5); p.pose(1, -.5, .1, -1.0, -.5); }); ib.pose(0, -.45, .05, -1.3, -.55); ib.pose(1, -.45, .05, -1.3, -.55);
    l.alat = function (i, t, d) { return kini.aksi === "cincin" && i === 1 ? [-1.05, .12 + Math.sin(t * 1.3) * .03, -.42, -.12] : null; };
    b.alat = function (i, t, d) { return kini.aksi === "cincin" && i === 0 ? [-1.08, .1 + Math.sin(t * 1.1) * .03, -.36, -.12] : null; };
    /* tabur bunga */
    var hujan = []; for (i = 0; i < 90; i++) { var k = mesh(new T.PlaneGeometry(.05, .036), new T.MeshStandardMaterial({ color: bw[i % 5], side: T.DoubleSide, roughness: .9 }), 0, 0, 0); k.castShadow = false; k.visible = false; hujan.push(k); }
    gerak.push(function (t) { hujan.forEach(function (k, i) { k.visible = !!kini.bunga; if (!k.visible) return; var f = (t * (.23 + i % 5 * .02) + i * .137) % 1; k.position.set(Math.sin(i * 7.3) * 2.3 + Math.sin(t * 1.4 + i) * .12, 3.7 - f * 3.4, -.9 + (i * .61) % 2.3); k.rotation.set(t * 2 + i, t * 1.6 + i * 2, i); }); });
    aturKamera([[0, 2.05, 6.5, 0, 1.6, -.7, 37], [.2, 1.62, 1.95, -.33, 1.6, -.6, 14.5], [-.2, 1.62, 1.95, .33, 1.6, -.6, 14.5], [0, 1.62, 2.55, 0, 1.42, -.62, 23], [.12, 1.42, .95, 0, 1.09, -.06, 25], [1.35, 1.95, 2.7, 1.84, 1.82, -.5, 22]]);
  }

  /* ---------- kamera ---------- */
  function aturKamera(a) { a.forEach(function (p, i) { var c = cams[i]; c.dasar = p.slice(); c.fov = p[6]; c.kini = p.slice(0, 6); c.updateProjectionMatrix(); }); }
  function kameraKe(c, i, t) {
    var k = c.kini, geserX = setNow === "konser" && i === 5 ? Math.sin(t * .33) * 2.3 : 0; c.position.set(k[0] + geserX + Math.sin(t * .5 + i * 2) * .006, k[1] + Math.sin(t * .7 + i) * .005, k[2]); c.lookAt(k[3], k[4], k[5]);
    var f = faults[i]; if (f && f.j === "geser") { c.rotateY(Math.sin((t - f.t) * 2.3) * c.fov * .011); c.rotateX(Math.sin((t - f.t) * 3.7) * c.fov * .003); } c.updateMatrixWorld();
  }
  function hapus() {
    scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.shadow && o.shadow.map) o.shadow.map.dispose(); });
    scene.clear(); orang = {}; gerak = []; faults = {}; layarTV = null; 
  }
  function pengganggu() {
    kru = new T.Group(); var h = new T.MeshBasicMaterial({ color: 0x17181b }), r = new T.MeshBasicMaterial({ color: 0x33363c });
    function b(g, m, x, y, z, s) { var k = new T.Mesh(g, m); k.position.set(x, y, z); if (s) k.scale.set(s[0], s[1], s[2]); kru.add(k); }
    b(new T.SphereGeometry(.17, 24, 18), h, 0, .16, 0, [.92, 1.12, 1]); b(new T.CapsuleGeometry(.26, .4, 6, 20), h, 0, -.32, 0); b(new T.TorusGeometry(.19, .024, 8, 28, Math.PI), r, 0, .17, .02); b(new T.SphereGeometry(.06, 14, 10), r, .18, .15, .03, [.6, 1, 1]);
    boom = new T.Group(); var a = new T.Mesh(new T.CapsuleGeometry(.075, .3, 8, 20), new T.MeshBasicMaterial({ color: 0x5d6068 })); a.rotation.z = 1.25; boom.add(a); var p = new T.Mesh(new T.CylinderGeometry(.014, .014, 1.4, 8), new T.MeshBasicMaterial({ color: 0x202226 })); p.position.set(.28, .68, 0); p.rotation.z = -.35; boom.add(p);
    kru.visible = boom.visible = false;
  }

  function halangi(c, f, t) {
    kru.visible = !!f && f.j === "kru"; boom.visible = !!f && f.j === "boom";
    if (kru.visible || boom.visible) {
      var o = kru.visible ? kru : boom, d = 1, tg = 2 * d * Math.tan(c.fov * Math.PI / 360), l = V(0, 0, -d), s = tg * (kru.visible ? 1.05 : 1.15);
      if (kru.visible) { l.x = Math.sin((t - f.t) * .9) * tg * .5; l.y = -tg * .12 + Math.abs(Math.sin(t * 5)) * tg * .02; } else { l.x = tg * .12 + Math.sin(t * 1.3) * tg * .06; l.y = tg * .3 + Math.sin(t * 2.1) * tg * .05; }
      o.position.copy(c.localToWorld(l)); o.quaternion.copy(c.quaternion); o.scale.setScalar(s);
    }
  }
  /* transisi MIX, WIPE, DIP antara dua kamera di monitor PROGRAM */
  var adon = null;
  function campur(m, t) {
    if (!adon) {
      adon = { a: new T.WebGLRenderTarget(960, 540, { type: T.HalfFloatType, samples: 2 }), b: new T.WebGLRenderTarget(960, 540, { type: T.HalfFloatType, samples: 2 }), s: new T.Scene(), c: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
      adon.m = new T.ShaderMaterial({ uniforms: { a: { value: adon.a.texture }, b: { value: adon.b.texture }, m: { value: 0 }, j: { value: 0 }, g: { value: 0 } }, depthTest: false, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader: "uniform sampler2D a,b;uniform float m,j,g;varying vec2 u;void main(){vec3 A=texture2D(a,u).rgb*(1.-g),B=texture2D(b,u).rgb,c;if(j<.5)c=mix(A,B,m);else if(j<1.5){float x=u.x+(u.y-.5)*.25,e=m*1.27-.13;c=x<e?B:A;if(abs(x-e)<.012)c=vec3(1.4,.12,.1);}else c=m<.5?A*(1.-2.*m):B*(2.*m-1.);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" });
      adon.s.add(new T.Mesh(new T.PlaneGeometry(2, 2), adon.m));
    }
    var q = m.trans, u = adon.m.uniforms; if (q.a) api.keTarget(q.a - 1, adon.a, t); api.keTarget(q.b - 1, adon.b, t); u.g.value = q.a ? 0 : 1; u.m.value = q.m; u.j.value = { mix: 0, wipe: 1, dip: 2 }[q.j];
    var y = window.innerHeight - m.y - m.h; renderer.setViewport(m.x, y, m.w, m.h); renderer.setScissor(m.x, y, m.w, m.h); renderer.render(adon.s, adon.c);
  }

  var api = {
    mulai: function (cv) {
      renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.setScissorTest(true);
      scene = new T.Scene(); for (var i = 0; i < 6; i++) cams.push(new T.PerspectiveCamera(30, 16 / 9, .1, 40)); heroCam = new T.PerspectiveCamera(34, 1.6, .1, 40); pengganggu(); api.ukuran();
    },
    ukuran: function () { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(batas / (window.innerWidth * window.innerHeight)))); renderer.setSize(window.innerWidth, window.innerHeight, false); api.bersih(); },
    bersih: function () { renderer.setScissorTest(false); renderer.setClearColor(0, 0); renderer.clear(); renderer.setScissorTest(true); putar = -1; },
    /* perangkat lambat: bertahap kurangi giliran monitor, ketajaman, lalu bayangan */
    ringan: function () { hemat++; if (hemat === 2) batas = 1.1e6; if (hemat === 3) batas = 6e5; if (hemat === 4) renderer.shadowMap.enabled = false; if (hemat === 4) scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; }); if (hemat > 1 && hemat < 4) api.ukuran(); return hemat < 4; },
    pasang: function (id) { if (setNow === id) { faults = {}; return; } hapus(); ({ berita: setBerita, kopi: setKopi, konser: setKonser, nikah: setNikah })[id](); scene.add(kru, boom); setNow = id; },
    /* keadaan pemain mengikuti naskah */
    ketuk: function (d) { ketuk = d; },
    adegan: function (a) {
      kini = a;
      Object.keys(orang).forEach(function (k) {
        var p = orang[k]; p.bicara = a.s === k; p.tawa = (a.aksi === "tawa"); p.lambai = (a.aksi === "lambai"); p.angguk = a.angguk === k; p.solo = a.solo === k; p.toleh = 0;
        if (setNow === "kopi") { var x = { dimas: 0, sari: 1, arga: 2 }, me = x[k], ke = a.s && a.s !== k ? x[a.s] : (a.ke ? x[a.ke] : null); if (ke != null) p.toleh = me === 0 ? .42 : ke === 0 ? -.42 : me === 1 ? .75 : -.75; else p.toleh = me === 0 ? -.4 : .25; }
        if (setNow === "nikah") { if (a.tatap) p.toleh = { laras: .7, bagas: -.7 }[k] || 0; else if (k === "laras" || k === "bagas") p.toleh = a.s === "ibu" ? .65 : a.s === "laras" && k === "bagas" ? -.6 : a.s === "laras" ? .55 : 0; else p.toleh = -.3; }
        if (setNow === "berita" && a.ke && a.ke !== k) p.toleh = k === "rara" ? .85 : -.85;
      });
      if (a.layar && layarTV) gambarLayar(a.layar);
    },
    renderer: function () { return renderer; }, hemat: function () { return hemat; },
    /* gambar kamera k ke tekstur, dipakai dinding monitor MCR */
    keTarget: function (k, tujuan, t, bayangan) { kameraKe(cams[k], k, t); halangi(cams[k], faults[k], t); if (bayangan) renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(tujuan); renderer.render(scene, cams[k]); renderer.setRenderTarget(null); },
    ganggu: function (i, j, t) { if (j) faults[i] = { j: j, t: t }; else delete faults[i]; },
    mulut: function (v) { mulut = v; }, /* 0 sampai 1 dari rekaman suara, null = gerak bebas */
    gangguan: function (i) { return faults[i] ? faults[i].j : null; },
    gerak: function (t, dt) {
      Object.keys(orang).forEach(function (k) { orang[k].update(t, dt); }); gerak.forEach(function (f) { f(t); });
    },
    /* daftar: [{x,y,w,h,k}], butir pertama digambar setiap bingkai, sisanya bergiliran */
    gambar: function (daftar, t, semua) {
      putar++; if (semua || putar % (hemat ? 6 : 3) === 0) renderer.shadowMap.needsUpdate = true;
      daftar.forEach(function (m, n) {
        if (!m || m.w < 4) return; if (n && !semua && putar > 1 && (n + putar) % (hemat ? 6 : 3)) return;
        var c = cams[m.k], f = faults[m.k]; if (m.hero) { c = heroCam; var a = Math.sin(t * .16) * .55; c.aspect = m.w / m.h; c.fov = c.aspect < 1.4 ? 38 : 34; c.updateProjectionMatrix(); c.position.set(a * 2.6, 1.6, 4.3); c.lookAt(0, .92, -.5); f = null; } else kameraKe(c, m.k, t);
        halangi(c, f, t); if (m.trans) return campur(m, t);
        var y = window.innerHeight - m.y - m.h; renderer.setViewport(m.x, y, m.w, m.h); renderer.setScissor(m.x, y, m.w, m.h); renderer.render(scene, c);
      });
    }
  };
  return api;
})();
