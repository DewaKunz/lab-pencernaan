# Petualangan Sistem Pencernaan

Media pembelajaran interaktif berbasis web untuk **siswa SD kelas 5** (usia 10–11 tahun) pada mata pelajaran **IPAS** dengan topik **Sistem Pencernaan Manusia**. Dibangun menggunakan HTML, CSS, dan JavaScript murni (vanilla) sehingga dapat langsung dibuka dari komputer maupun dihosting sebagai situs statis.

## Tujuan dan Sasaran
- **Tujuan:** Membantu siswa mengenal organ pencernaan, memahami fungsinya, mengurutkan jalur makanan, membedakan pencernaan mekanik dan kimiawi, serta menerapkan kebiasaan hidup sehat.
- **Sasaran:** Siswa SD kelas 5, cocok digunakan mandiri di laptop/HP maupun dipresentasikan di layar proyektor kelas.

## Daftar Fitur
- **Masuk Siswa:** Anak cukup menulis nama dan kelas, tanpa kata sandi.
- **Ruang Guru:** Guru masuk dengan kata sandi, melihat hasil semua siswa, dan mengunduhnya sebagai satu PDF (semua kelas atau per kelas).
- **Beranda:** Hero interaktif dengan ilustrasi jalur pencernaan, maskot Lambi, dan tokoh anak SD.
- **Tujuan Pembelajaran:** 5 tujuan belajar bernomor yang otomatis menyala dengan bintang emas dan lencana saat lulus game terkait.
- **Asesmen Diagnostik (Materi nomor 0):** 5 soal pengetahuan awal tanpa nilai, dengan saran bagian materi untuk dipelajari.
- **Materi Pembelajaran (7 Bagian):** Pengenalan sistem pencernaan, peta jalur makanan interaktif, kartu balik organ, perbandingan mekanik vs kimiawi + mini game, animasi perjalanan sepotong nasi, kebiasaan sehat, serta rangkuman dan kotak video.
- **Uji Pemahaman (6 Game):** Game kuis menampilkan 5 soal acak setiap main. Ada Kuis Pintar, Benar atau Salah, Cocokkan Organ, Susun Jalur Makanan, Siapa Aku?, dan Misi Makan Sehat, dilengkapi pusat hasil *Perjalananmu*, 5 lencana medali, layar selesai, dan cetak *Sertifikat Detektif Pencernaan*.
- **Musik & Efek Suara:** Dibuat dengan Web Audio API tanpa file MP3 eksternal, lengkap dengan pengatur volume dan tombol matikan suara.
- **Profil Pengembang:** Biodata pembuat media, tentang media, petunjuk penggunaan, dan ucapan terima kasih.

## Struktur Folder
```text
.
├── index.html
├── 404.html
├── robots.txt
├── README.md
├── css/
│   └── style.css
├── api/              (fungsi Vercel)
│   ├── _penyimpanan.js  (penghubung database)
│   ├── hasil.js         (menyimpan hasil siswa)
│   └── guru.js          (daftar hasil untuk guru)
├── js/
│   ├── data.js       (data profil, materi, video, dan soal game)
│   ├── app.js        (router hash, materi, tujuan, profil, progres)
│   ├── audio.js      (musik latar dan efek suara Web Audio API)
│   ├── akun.js       (masuk siswa, kirim hasil, ruang guru, PDF)
│   ├── effects.js    (konfeti canvas, ekspresi Lambi, efek animasi)
│   └── games.js      (hub game, 6 modul game, layar akhir, sertifikat)
└── assets/
    └── img/
        ├── anak-*.webp, guru-*.webp  (tokoh)
        ├── latar-*.webp     (latar halaman)
        ├── logo.webp, ikon-180.png
        ├── ornamen-*.webp   (makanan dan alat belajar)
        ├── *.jpg            (gambar organ dan foto profil)
        ├── hero-pencernaan.svg
        ├── lambi.svg
        └── og-image.jpg
```

## Cara Membuka di Komputer
Cukup klik dua kali file `index.html` atau buka lewat terminal:
```bash
open index.html
```
Bagian belajar langsung berjalan tanpa server. Pengiriman hasil dan ruang guru hanya jalan di alamat web Vercel.

## Cara Mengubah Konten (`js/data.js`)
Semua data dapat diedit langsung di file `js/data.js`:
1. **ID Video YouTube:** Ubah nilai `VIDEO_ID = ''` di baris paling atas `js/data.js` dengan ID video YouTube (contoh: `'dQw4w9WgXcQ'`).
2. **Data Profil & Foto:** Ubah bagian `APP_DATA.profil` (`nama`, `nim`, `prodi`, `kampus`, `dosen`, `tahun`). Jika ingin menampilkan foto asli, simpan foto di `assets/img/foto.jpg` lalu ubah `foto: 'assets/img/foto.jpg'`.
3. **Isi Materi & Soal Game:** Ubah teks pada `APP_DATA.tujuan`, `APP_DATA.asesmen`, `APP_DATA.materi`, dan `APP_DATA.uji` di `js/data.js`. Jumlah soal per game diatur di `APP_DATA.uji.soalPerMain`.

## Menyalakan Penyimpanan Hasil dan Ruang Guru (Vercel)
1. Buka proyek di Vercel, pilih **Storage**, lalu buat database **Upstash for Redis** dan hubungkan ke proyek.
2. Buka **Settings > Environment Variables**, tambahkan `GURU_SANDI` berisi kata sandi guru (minimal 8 karakter, sebaiknya panjang).
3. Buka **Deployments**, lalu **Redeploy** agar pengaturan terbaca.
4. Coba masuk sebagai siswa, lalu buka `#guru` dan masuk dengan kata sandi tadi.

Yang disimpan: nama, kelas, nilai asesmen pertama, jumlah materi, dan skor game terbaik. Siswa dikenali per perangkat; anak yang pindah perangkat muncul sebagai baris baru. Untuk menghapus semua data, hapus kunci `hasil-siswa` di dashboard Upstash.

## Cara Hosting Gratis
Netlify Drop dan GitHub Pages hanya menjalankan bagian belajar. Untuk ruang guru, gunakan Vercel.

### 1. Netlify Drop
1. Buka situs [app.netlify.com/drop](https://app.netlify.com/drop).
2. Tarik dan lepaskan folder proyek (atau file `petualangan-sistem-pencernaan.zip`) ke area unggah.
3. Dalam beberapa detik, situs langsung aktif dengan tautan HTTPS.

### 2. GitHub Pages
1. Buat repositori baru di GitHub dan unggah seluruh isi folder proyek ke branch `main`.
2. Buka **Settings > Pages**.
3. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu 1–2 menit hingga tautan `https://username.github.io/nama-repo/` siap dibuka.
