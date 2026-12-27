# MCR (Master Control Room)

Permainan switcher multikamera untuk Broadcasting dan Perfilman SMK Negeri 7 Surakarta.
Pengembang: Noves Hendiansa, S.Sn.

## Memasang di GitHub Pages

1. Masuk ke github.com, tekan **New repository**. Isi nama, misalnya `mcr`, pilih **Public**, lalu **Create repository**.
2. Tekan **uploading an existing file**. Buka folder ini di komputer, pilih **semua isinya** (bukan foldernya), lalu seret ke halaman itu.
3. Tunggu semua berkas selesai diunggah, lalu tekan **Commit changes**.
4. Buka **Settings > Pages**. Di bagian **Branch** pilih `main` dan `/ (root)`, lalu **Save**.
5. Tunggu beberapa menit. Alamatnya: `https://NAMA-AKUN.github.io/mcr/`

`index.html` harus terlihat di halaman depan repository, dan folder `huruf`, `img`, `musik`, `pustaka` harus ikut.

## Bermain tanpa internet

- **Komputer atau PID:** salin folder ini, lalu klik dua kali `index.html` (Chrome atau Edge).
- **HP:** buka alamat GitHub Pages sekali dengan internet dan tunggu pesan "Tersimpan". Setelah itu bisa dibuka tanpa internet.
  Supaya seperti aplikasi, pilih **Tambahkan ke layar utama** di menu browser.

Unduhan pertama sekitar 9 MB.

## Mengubah isi

- Naskah acara ada di `acara.js`. Petunjuknya di bagian atas berkas itu.
- Suara berita, Kopi Sore, dan pernikahan adalah rekaman utuh. Kalau ucapan atau lama adegannya diubah, rekamannya harus dibuat ulang.
- Kalau berkas di `musik`, `img`, `huruf`, atau `pustaka` diganti, naikkan angka `VERSI` di `sw.js`.

## Sumber

- Lagu Mars SMK Negeri 7 Surakarta versi pop punk dan logo: milik sekolah.
- Suara tokoh, musik, dan suasana tiga acara lain dibuat dengan AI (ElevenLabs, elevenlabs.io). Tokohnya fiktif.
- three.js 0.160.0 (MIT), jsPDF 2.5.1 (MIT), huruf Barlow (SIL Open Font License 1.1).
