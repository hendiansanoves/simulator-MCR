/* NASKAH ACARA - boleh diubah guru.
   d      lama adegan (detik)
   r      nama singkat di rundown
   k      nomor kamera yang benar (1 sampai 6)
   boleh  kamera lain yang masih diterima
   tr     transisi yang benar: cut, mix, wipe, atau dip (dinilai di tingkat Sedang dan Sulit)
   s, t   siapa yang bicara dan ucapannya
   aba    situasi yang disebut pengarah acara, muncul sekitar 2 detik sebelumnya.
          Nomor kamera (tingkat Mudah) dan nama transisi (tingkat Sedang) ditambahkan otomatis.
   sebab  alasan pilihan kamera dan transisi, muncul di evaluasi
   cg     nama dan jabatan yang harus ditampilkan dengan tombol NAMA
   ganggu gangguan kamera: k nomor kamera, j jenis (kru, boom, fokus, geser), d lama
   Setiap acara berdurasi 90 detik. Jumlah d dalam satu acara sebaiknya tetap 90.
   Suara acara berita, kopi, dan nikah adalah satu rekaman utuh 90 detik (musik/suara-....js). Kalau ucapan (t) atau
   lama adegan (d) di ketiga acara itu diubah, rekamannya tidak ikut berubah dan harus dibuat ulang. */

/* LAGU PENTAS MUSIK
   berkas   lagu aslinya. Yang diputar permainan adalah salinannya di musik/lagu-mars.js
   ketukan  waktu setiap ketukan drum (detik), diukur langsung dari lagu ini. Kalau lagunya diganti, ketukan dan
            lama adegan (d) pada acara konser harus diukur ulang. */
var LAGU = { berkas: "musik/mars-smkn7-poppunk.mp3", judul: "Mars SMK Negeri 7 Surakarta, versi pop punk", ketukan: [0.13,0.53,0.88,1.23,1.58,1.94,2.28,2.64,3.0,3.36,3.72,4.07,4.42,4.76,5.1,5.45,5.8,6.16,6.53,6.88,7.24,7.61,7.97,8.33,8.69,9.04,9.4,9.76,10.1,10.44,10.8,11.14,11.49,11.85,12.21,12.56,12.93,13.28,13.63,14.0,14.35,14.7,15.08,15.41,15.76,16.13,16.48,16.83,17.18,17.53,17.89,18.27,18.61,18.96,19.33,19.67,20.01,20.37,20.73,21.09,21.47,21.82,22.16,22.53,22.87,23.22,23.58,23.93,24.27,24.64,25.0,25.36,25.71,26.05,26.39,26.75,27.1,27.45,27.81,28.16,28.51,28.86,29.21,29.56,29.93,30.29,30.64,31.0,31.35,31.7,32.07,32.41,32.75,33.09,33.44,33.79,34.13,34.49,34.85,35.21,35.56,35.91,36.26,36.61,36.97,37.32,37.66,38.02,38.38,38.73,39.08,39.44,39.8,40.16,40.53,40.87,41.21,41.58,41.91,42.26,42.63,42.98,43.33,43.68,44.03,44.37,44.73,45.07,45.42,45.77,46.12,46.46,46.82,47.17,47.52,47.87,48.22,48.57,48.92,49.28,49.64,50.01,50.37,50.71,51.06,51.4,51.74,52.09,52.44,52.8,53.17,53.52,53.86,54.22,54.57,54.92,55.27,55.61,55.95,56.3,56.65,57.0,57.37,57.72,58.07,58.44,58.82,59.16,59.49,59.84,60.19,60.54,60.89,61.24,61.59,61.95,62.3,62.65,63.0,63.35,63.7,64.04,64.39,64.74,65.08,65.43,65.79,66.14,66.49,66.84,67.19,67.55,67.9,68.24,68.59,68.94,69.29,69.64,69.99,70.32,70.66,71.01,71.36,71.71,72.06,72.41,72.75,73.1,73.45,73.8,74.15,74.51,74.86,75.22,75.58,75.94,76.3,76.65,77.0,77.34,77.69,78.04,78.39,78.74,79.09,79.44,79.81,80.16,80.52,80.87,81.22,81.56,81.91,82.27,82.62,82.97,83.34,83.7,84.06,84.41,84.77,85.14,85.51,85.86,86.23,86.59,86.95,87.31,87.68] };

var ATURAN = {
  cut: ["CUT", "Orang yang bicara berganti, reaksi, atau solo."],
  mix: ["MIX", "Suasana lembut, atau gambar pendukung saat suara tetap berlanjut."],
  wipe: ["WIPE", "Pindah berita, lokasi, atau bagian baru, termasuk refrain."],
  dip: ["DIP", "Membuka dan menutup acara."]
};
var ACARA = [
  {
    id: "berita", judul: "Solo Hari Ini", jenis: "Berita",
    ringkas: "Ikuti pembaca berita, data, dan laporan langsung dari lapangan.",
    kamera: [["Long shot", "Studio"], ["Medium close up", "Rara"], ["Medium close up", "Bima"], ["Grafis", "Layar data"], ["Two shot", "Rara dan Bima"], ["Medium shot", "Reporter"]],
    adegan: [
      { d: 5.5, r: "Pembuka", k: [1], tr: "dip", layar: "judul", t: "Musik pembuka", aba: "Buka acara, perlihatkan studio.", sebab: "Long shot memperkenalkan studio. DIP dari hitam menandai acara dimulai." },
      { d: 6.5, r: "Rara menyapa", k: [2], tr: "cut", s: "rara", t: "Selamat malam, pemirsa. Saya Rara Ayuningtyas.", aba: "Rara menyapa.", cg: ["Rara Ayuningtyas", "Pembaca berita"], sebab: "Orang yang menyapa ditampilkan medium close up supaya terasa dekat. Ganti orang memakai CUT." },
      { d: 6, r: "Bima menyapa", k: [3], tr: "cut", s: "bima", t: "Dan saya Bima Prakosa. Inilah Solo Hari Ini.", aba: "Bima menyapa.", cg: ["Bima Prakosa", "Pembaca berita"], sebab: "Gambar mengikuti orang yang bicara, jadi cukup CUT." },
      { d: 6, r: "Berita festival", k: [4], tr: "wipe", s: "rara", layar: "festival", t: "Berita pertama. Festival film pelajar dibuka hari ini.", aba: "Masuk berita pertama, tampilkan grafis.", sebab: "WIPE memberi tanda bahwa berita baru dimulai." },
      { d: 7, r: "Laporan Nadia", k: [6], tr: "wipe", s: "nadia", t: "Saya Nadia. Penonton sudah memenuhi halaman gedung.", aba: "Nadia siap melapor dari lokasi.", cg: ["Nadia Kusuma", "Reporter lapangan"], sebab: "Pindah dari studio ke lokasi memakai WIPE supaya penonton sadar tempatnya berubah." },
      { d: 6.5, r: "Data karya", k: [4], tr: "mix", s: "nadia", layar: "grafik", t: "Jumlah karya yang masuk naik dua kali lipat.", aba: "Nadia menyebut angka, tampilkan datanya.", ganggu: { k: 3, j: "boom", d: 5 }, sebab: "Suara Nadia berlanjut, grafis hanya gambar pendukung. MIX menggantinya dengan halus." },
      { d: 5.5, r: "Nadia melanjutkan", k: [6], tr: "mix", s: "nadia", t: "Festival berlangsung sampai hari Minggu.", aba: "Suara Nadia berlanjut, tampilkan lagi orangnya.", sebab: "Laporannya belum selesai. MIX mengembalikan gambar dari grafis ke Nadia dengan halus." },
      { d: 6, r: "Kembali ke studio", k: [2], tr: "wipe", s: "rara", t: "Terima kasih, Nadia, untuk laporannya.", aba: "Kembali ke Rara di studio.", sebab: "Lokasi berpindah lagi ke studio, jadi memakai WIPE." },
      { d: 6, r: "Berita olahraga", k: [4], tr: "wipe", s: "bima", layar: "olahraga", t: "Berita olahraga. Final voli antar-SMK digelar sore ini.", aba: "Berita baru, olahraga.", sebab: "Topiknya berganti, jadi memakai WIPE ke grafis olahraga." },
      { d: 5.5, r: "Komentar Bima", k: [3], tr: "cut", s: "bima", t: "Kedua tim sama-sama belum pernah kalah.", aba: "Bima memberi komentar.", sebab: "Kembali ke orang yang bicara cukup dengan CUT." },
      { d: 5.5, r: "Tanggapan Rara", k: [2], tr: "cut", s: "rara", ke: "bima", t: "Kita tunggu hasilnya, Bima.", aba: "Rara menanggapi.", sebab: "Orang yang bicara berganti, jadi CUT ke Rara." },
      { d: 6, r: "Cuaca", k: [4], tr: "wipe", s: "bima", layar: "cuaca", t: "Sekarang cuaca. Malam ini Solo cerah berawan.", aba: "Berita berikutnya, cuaca.", sebab: "Cuaca adalah bagian baru, jadi memakai WIPE." },
      { d: 6, r: "Obrolan", k: [5], boleh: [1], tr: "cut", s: "bima", ke: "rara", t: "Cocok untuk menonton festival, ya, Rara?", aba: "Bima mengobrol dengan Rara.", ganggu: { k: 3, j: "fokus", d: 7 }, sebab: "Two shot memperlihatkan keduanya saling menoleh. Kamera 3 sedang kabur." },
      { d: 5.5, r: "Jawaban Rara", k: [2], tr: "cut", s: "rara", ke: "bima", t: "Tentu, Bima. Jangan lupa bawa jaket.", aba: "Rara menjawab.", sebab: "Percakapan paling jelas dengan CUT ke orang yang menjawab." },
      { d: 6.5, r: "Penutup", k: [1], tr: "dip", aksi: "lambai", t: "Terima kasih. Sampai jumpa besok malam.", aba: "Tutup acara.", sebab: "Long shot dengan DIP menutup acara, sama seperti saat membukanya." }
    ]
  },
  {
    id: "kopi", judul: "Kopi Sore", jenis: "Gelar wicara",
    ringkas: "Obrolan bertiga. Perhatikan siapa yang bicara dan siapa yang bereaksi.",
    kamera: [["Long shot", "Semua orang"], ["Medium close up", "Dimas"], ["Two shot", "Sari dan Arga"], ["Close up", "Sari"], ["Close up", "Arga"], ["Insert", "Meja kopi"]],
    adegan: [
      { d: 6, r: "Pembuka", k: [1], tr: "dip", t: "Musik pembuka", aba: "Buka acara dari suasana kafe.", sebab: "Long shot memperkenalkan tempat dan posisi duduk. DIP menandai acara dimulai." },
      { d: 6, r: "Dimas membuka", k: [2], tr: "cut", s: "dimas", t: "Selamat sore! Saya Dimas. Selamat datang di Kopi Sore.", aba: "Dimas menyapa penonton.", cg: ["Dimas Wicaksono", "Pemandu acara"], sebab: "Pemandu menyapa penonton, jadi CUT ke medium close up Dimas." },
      { d: 5.5, r: "Dua tamu", k: [3], tr: "cut", s: "dimas", t: "Tamu kita dua orang di balik film Hujan Terakhir.", aba: "Dimas memperkenalkan dua tamu.", sebab: "Saat dua tamu disebut, two shot memperlihatkan keduanya." },
      { d: 6, r: "Sari menyapa", k: [4], boleh: [3], tr: "cut", s: "sari", t: "Halo! Saya Sari, sutradaranya.", aba: "Sari menyapa.", cg: ["Sari Larasati", "Sutradara"], sebab: "Close up cocok saat satu tamu bicara sendiri. Two shot masih boleh." },
      { d: 6, r: "Dimas bertanya", k: [2], tr: "cut", s: "dimas", ke: "arga", t: "Mas Arga, momen apa yang paling sulit di lokasi?", aba: "Dimas punya pertanyaan.", sebab: "Penonton perlu melihat siapa yang bertanya." },
      { d: 5.5, r: "Arga mulai", k: [3], tr: "cut", s: "arga", t: "Hujan sungguhan turun saat kami merekam.", aba: "Arga menjawab. Awas, kamera close up-nya masih bergerak!", ganggu: { k: 5, j: "geser", d: 5.2 }, sebab: "Kamera 5 belum stabil. Pakai two shot dulu, jangan tayangkan gambar yang belum siap." },
      { d: 6.5, r: "Cerita Arga", k: [5], tr: "cut", s: "arga", t: "Kameranya selamat. Sepatu saya yang tidak.", aba: "Close up Arga sudah stabil.", cg: ["Arga Nugraha", "Penata kamera"], sebab: "Kamera 5 sudah siap, jadi CUT ke close up untuk ekspresi Arga." },
      { d: 6, r: "Jeda kopi", k: [6], tr: "mix", t: "(Musik lembut, kopi dihidangkan)", aba: "Suasana santai, perlihatkan kopinya.", sebab: "Insert meja kopi memberi jeda. MIX cocok untuk suasana yang lembut." },
      { d: 6, r: "Segmen tips", k: [1], tr: "wipe", s: "dimas", t: "Sekarang kita masuk ke segmen tips.", aba: "Masuk segmen baru, mulai dari semua orang.", sebab: "WIPE menandai segmen baru, dan long shot mengingatkan lagi posisi semua orang." },
      { d: 6.5, r: "Pertanyaan tips", k: [2], tr: "cut", s: "dimas", ke: "sari", t: "Mbak Sari, apa pesan untuk siswa yang baru mulai?", aba: "Dimas bertanya lagi.", ganggu: { k: 1, j: "kru", d: 6 }, sebab: "Kembali ke pemandu saat ia bertanya. Kamera 1 terhalang kru." },
      { d: 6.5, r: "Pesan Sari", k: [4], tr: "cut", s: "sari", t: "Mulai dari cerita kecil yang benar-benar kamu kenal.", aba: "Bagian penting, Sari menjawab.", sebab: "Kalimat penting paling kuat dengan close up." },
      { d: 5.5, r: "Reaksi Arga", k: [5], boleh: [3], tr: "cut", s: "sari", angguk: "arga", t: "Alat bisa dipinjam. Cerita harus punyamu.", aba: "Lihat, Arga mengangguk setuju.", sebab: "Ini reaction shot: gambar pendengar, sementara suara Sari berlanjut. Reaksi memakai CUT." },
      { d: 6, r: "Semua tertawa", k: [1], boleh: [3], tr: "cut", aksi: "tawa", t: "(Semua tertawa)", aba: "Sebentar lagi pecah tawa.", sebab: "Tawa bersama lebih terasa jika semua orang terlihat. Reaksi memakai CUT." },
      { d: 6, r: "Dimas menutup", k: [2], tr: "cut", s: "dimas", t: "Terima kasih sudah menemani sore ini.", aba: "Dimas berpamitan.", sebab: "Pemandu berpamitan langsung kepada penonton." },
      { d: 6, r: "Lambaian", k: [1], tr: "dip", aksi: "lambai", t: "(Semua melambaikan tangan)", aba: "Tutup acara, semua melambai.", sebab: "Long shot dengan DIP menutup acara." }
    ]
  },
  {
    id: "nikah", judul: "Hari Bahagia Laras dan Bagas", jenis: "Dokumentasi pernikahan", musik: "lembut",
    ringkas: "Momen pernikahan tidak bisa diulang. Tangkap ekspresi, reaksi, dan detailnya.",
    kamera: [["Long shot", "Pelaminan"], ["Close up", "Laras"], ["Close up", "Bagas"], ["Two shot", "Kedua mempelai"], ["Detail", "Cincin"], ["Medium shot", "Orang tua"]],
    adegan: [
      { d: 5.5, r: "Pelaminan", k: [1], tr: "dip", t: "(Musik lembut mengalun)", aba: "Buka video, perlihatkan pelaminan.", sebab: "Long shot memperkenalkan tempat dan tamu. DIP membuka video dokumentasi." },
      { d: 5.5, r: "Kedua mempelai", k: [4], tr: "mix", tatap: 1, s: "pembawa", t: "Inilah hari bahagia Laras dan Bagas.", aba: "Suasana lembut, perlihatkan keduanya.", cg: ["Laras dan Bagas", "Pernikahan di Solo"], sebab: "Two shot memperlihatkan pasangan. MIX cocok untuk suasana lembut." },
      { d: 5.5, r: "Wajah Laras", k: [2], tr: "mix", t: "(Laras tersenyum haru)", aba: "Tetap lembut, dekati wajah Laras.", sebab: "Close up menangkap haru di wajah mempelai. Suasananya masih lembut, jadi MIX." },
      { d: 5.5, r: "Reaksi ibu", k: [6], tr: "cut", angguk: "ibu", t: "(Ibu menahan haru)", aba: "Lihat reaksi ibu.", sebab: "Reaksi orang tua muncul sebentar. CUT membuatnya tidak terlewat." },
      { d: 6, r: "Ijab kabul", k: [3], tr: "wipe", s: "bagas", t: "(Bagas mengucapkan ijab kabul)", aba: "Bagian baru, Bagas mengucapkan ijab kabul.", sebab: "Ijab kabul adalah bagian baru, ditandai WIPE. Wajah Bagas jadi pusat perhatian." },
      { d: 5.5, r: "Reaksi Laras", k: [2], tr: "cut", t: "(Laras menunduk dan tersenyum)", angguk: "laras", aba: "Reaksi Laras.", sebab: "Ini reaction shot. Reaksi selalu memakai CUT." },
      { d: 5.5, r: "Sah!", k: [6], tr: "cut", s: "bapak", t: "Sah!", aba: "Saksi dan orang tua akan menjawab.", ganggu: { k: 1, j: "kru", d: 5 }, sebab: "Gambar mengikuti orang yang menjawab. Kamera 1 terhalang kru." },
      { d: 5.5, r: "Mempelai lega", k: [4], tr: "cut", tatap: 1, aksi: "tawa", t: "(Keduanya tertawa lega)", aba: "Keduanya lega, tangkap reaksinya.", sebab: "Kelegaan dirasakan berdua, jadi two shot. Reaksi memakai CUT." },
      { d: 6, r: "Tukar cincin", k: [5], tr: "wipe", aksi: "cincin", s: "pembawa", t: "Kini saatnya bertukar cincin.", aba: "Bagian baru, tukar cincin.", ganggu: { k: 3, j: "boom", d: 5 }, sebab: "Tukar cincin adalah bagian baru. Detail tangan dan cincin menceritakan momennya." },
      { d: 5.5, r: "Tatapan Bagas", k: [3], tr: "mix", tatap: 1, aksi: "cincin", t: "(Bagas menatap Laras)", aba: "Lembut, wajah Bagas.", sebab: "Suasananya lembut, jadi MIX dari cincin ke wajah Bagas." },
      { d: 5.5, r: "Detail cincin", k: [5], tr: "mix", aksi: "cincin", s: "pembawa", t: "Cincin ini menjadi tanda janji mereka.", aba: "Suara berlanjut, tampilkan cincinnya.", sebab: "Cincin adalah gambar pendukung saat suara pembawa acara berlanjut, jadi MIX." },
      { d: 6, r: "Ucapan Laras", k: [2], tr: "cut", s: "laras", t: "Terima kasih, Ibu dan Bapak.", aba: "Laras bicara kepada orang tua.", sebab: "Orang yang bicara berganti, jadi CUT ke Laras." },
      { d: 5.5, r: "Jawaban ibu", k: [6], tr: "cut", s: "ibu", t: "Bahagia selalu, Nak.", aba: "Ibu menjawab.", sebab: "Percakapan memakai CUT ke orang yang menjawab." },
      { d: 6, r: "Tabur bunga", k: [1], tr: "wipe", bunga: 1, t: "(Bunga ditaburkan ke pelaminan)", aba: "Bagian puncak, tabur bunga.", ganggu: { k: 4, j: "fokus", d: 4 }, sebab: "Tabur bunga adalah bagian baru dan perlu long shot supaya bunganya terlihat." },
      { d: 5.5, r: "Tawa mempelai", k: [2], boleh: [3], tr: "cut", bunga: 1, aksi: "tawa", t: "(Laras tertawa terkena bunga)", aba: "Tangkap tawanya dari dekat.", sebab: "Tawa adalah reaksi, jadi CUT ke close up. Kamera 4 baru saja kabur." },
      { d: 5.5, r: "Penutup", k: [1], tr: "dip", bunga: 1, aksi: "lambai", t: "(Semua melambaikan tangan)", aba: "Tutup video.", sebab: "Long shot dengan DIP menutup video dokumentasi." }
    ]
  },
  {
    id: "konser", judul: "Pentas Mars SMK N 7", jenis: "Konser pop punk", tempo: true, senyap: true,
    ringkas: "Tiga pelajar membawakan Mars SMK Negeri 7 Surakarta versi pop punk. Dengarkan lagunya dan potong tepat di ketukan.",
    kamera: [["Long shot", "Panggung"], ["Close up", "Vokalis"], ["Medium shot", "Gitaris"], ["Medium shot", "Drumer"], ["Detail", "Jari gitar"], ["Crane", "Dari atas"]],
    /* setiap d di sini jatuh tepat di ketukan drum lagunya */
    adegan: [
      { d: 4.42, r: "Intro", k: [1], boleh: [6], tr: "dip", lagu: "intro", t: "Drum dan gitar masuk", aba: "Buka pentas, seluruh panggung.", sebab: "Long shot memperlihatkan band dan penonton. DIP membuka pentas." },
      { d: 6.02, r: "Riff gitar", k: [3], tr: "cut", solo: "gitaris", lagu: "gitar", t: "Riff gitar", aba: "Gitar akan menonjol.", sebab: "Instrumen yang menonjol ditampilkan dengan CUT di ketukan." },
      { d: 5.69, r: "Vokal masuk", k: [2], tr: "cut", s: "vokalis", lagu: "vokal", t: "Vokal bait pertama", aba: "Vokal akan masuk.", sebab: "Saat vokal masuk, penonton ingin melihat penyanyinya. Lagu cepat memakai CUT." },
      { d: 5.34, r: "Detail jari", k: [5], boleh: [3], tr: "cut", solo: "gitaris", lagu: "vokal", t: "Petikan gitar cepat", aba: "Petikannya cepat, cari detailnya.", ganggu: { k: 4, j: "fokus", d: 7 }, sebab: "Detail jari memberi variasi dan memperlihatkan keterampilan gitaris." },
      { d: 4.24, r: "Vokal", k: [2], tr: "cut", s: "vokalis", lagu: "vokal", t: "Vokal berlanjut", aba: "Kembali ke vokal.", sebab: "Baris lagu berikutnya dimulai, jadi CUT ke vokalis." },
      { d: 5.29, r: "Pukulan drum", k: [4], tr: "cut", solo: "drumer", lagu: "drum", t: "Pukulan drum", aba: "Perlihatkan drumernya.", sebab: "Drum adalah tenaga lagu pop punk. Pukulannya tegas, jadi CUT." },
      { d: 3.85, r: "Vokal", k: [2], tr: "cut", s: "vokalis", lagu: "vokal", t: "Vokal berlanjut", aba: "Vokal lagi.", sebab: "Kembali ke penyanyi supaya penonton tetap mengikuti lagunya." },
      { d: 4.23, r: "Gitaris", k: [3], tr: "cut", solo: "gitaris", lagu: "gitar", t: "Gitar mengiringi", aba: "Lihat gitarisnya.", ganggu: { k: 1, j: "kru", d: 4 }, sebab: "Bergantian menampilkan pemain membuat gambar tidak membosankan. Tetap CUT di ketukan." },
      { d: 5.65, r: "Vokal", k: [2], tr: "cut", s: "vokalis", lagu: "vokal", t: "Vokal makin kuat", aba: "Vokal makin kuat.", sebab: "Close up memperlihatkan semangat penyanyinya." },
      { d: 6.33, r: "Bagian khidmat", k: [5], tr: "mix", solo: "gitaris", lagu: "pelan", t: "Bagian yang lebih khidmat", aba: "Lebih khidmat, lembut ke jari gitar.", sebab: "Suasananya lebih khidmat, jadi MIX. Detail jari menjadi gambar pendukung saat vokal berlanjut." },
      { d: 4.21, r: "Refrain", k: [6], boleh: [1], tr: "wipe", s: "vokalis", lagu: "chorus", t: "Refrain, semua instrumen", aba: "Refrain, bagian baru, dari atas.", sebab: "Refrain adalah bagian baru dan energinya naik. WIPE ke crane memperlihatkan semuanya." },
      { d: 3.55, r: "Vokal refrain", k: [2], tr: "cut", s: "vokalis", lagu: "chorus", t: "Vokal di refrain", aba: "Dekati vokalis.", sebab: "Masih di refrain, jadi cukup CUT ke wajah vokalis." },
      { d: 4.88, r: "Drum refrain", k: [4], tr: "cut", solo: "drumer", lagu: "chorus", t: "Drum di refrain", aba: "Drumer.", ganggu: { k: 3, j: "boom", d: 3 }, sebab: "Pukulan drum menjaga tempo refrain. CUT tepat di ketukan." },
      { d: 4.2, r: "Gitar refrain", k: [3], boleh: [5], tr: "cut", solo: "gitaris", lagu: "chorus", t: "Gitar di refrain", aba: "Gitaris.", sebab: "Giliran gitaris. Mikrofon boom sudah keluar dari gambar, jadi Kamera 3 aman." },
      { d: 3.81, r: "Seruan vokal", k: [2], tr: "cut", s: "vokalis", lagu: "chorus", t: "Vokal menuju puncak", aba: "Vokalis berseru.", ganggu: { k: 6, j: "geser", d: 3 }, sebab: "Menjelang puncak lagu, close up vokalis paling kuat." },
      { d: 5.63, r: "Puncak lagu", k: [1], boleh: [6], tr: "cut", s: "vokalis", lagu: "chorus", t: "Puncak lagu", aba: "Puncak lagu, seluruh panggung.", sebab: "Puncak lagu dirasakan bersama, jadi long shot. Masih di refrain, cukup CUT." },
      { d: 5.63, r: "Musik penutup", k: [3], boleh: [5], tr: "wipe", solo: "gitaris", lagu: "gitar", t: "Vokal selesai, tinggal musik", aba: "Bagian baru, gitar menutup lagu.", ganggu: { k: 2, j: "boom", d: 4 }, sebab: "Vokal selesai dan bagian penutup dimulai, jadi WIPE. Gitar kembali menonjol." },
      { d: 7.03, r: "Penutup", k: [1], boleh: [6], tr: "dip", aksi: "lambai", lagu: "akhir", t: "Akor terakhir", aba: "Tutup pentas.", sebab: "Tutup dengan seluruh band. DIP menandai pentas selesai." }
    ]
  }
];
