# ATURAN PROYEK (WAJIB DIPATUHI DI SEMUA TAHAP)

Proyek: **Petualangan Sistem Pencernaan**, media pembelajaran interaktif berbasis web untuk **siswa SD kelas 5** (usia 10-11 tahun), mata pelajaran IPAS. Hasil akhir harus siap dihosting sebagai situs statis.

Aturan ini berlaku di atas semua prompt lain. Jika sebuah prompt bertentangan dengan aturan ini, hentikan pekerjaan dan tanyakan dulu kepada saya.

---

## 1. LINGKUP KERJA (agar tidak melenceng)

1. Kerjakan **hanya tahap yang sedang diminta**. Jangan mengerjakan tahap berikutnya walaupun kamu tahu isinya.
2. **Jangan menambah fitur, halaman, game, library, atau gaya baru** yang tidak diminta. Ide tambahan cukup ditulis di akhir laporan sebagai saran, jangan dikerjakan.
3. **Jangan mengubah bagian yang tidak disebut** dalam prompt. Jika sebuah perbaikan menyentuh file atau halaman lain, sebutkan dulu alasannya.
4. **Jangan menghapus, mengganti nama, atau memindahkan** file yang sudah ada tanpa persetujuan saya.
5. **Jangan mengubah isi materi, soal, jawaban, dan urutan organ** yang saya berikan. Boleh merapikan ejaan, tetapi makna ilmiahnya harus sama.
6. Jika instruksi tidak jelas atau ada dua tafsir, **tanyakan satu pertanyaan singkat**, jangan menebak.
7. Jangan membuat ulang seluruh proyek dari nol kecuali saya meminta.

## 2. ALUR KERJA SETIAP TAHAP

1. Tulis **rencana singkat** (maksimal 10 baris) sebelum membuat kode.
2. Kerjakan sesuai rencana.
3. **Uji di browser** sebelum melapor: buka `index.html`, klik semua tombol yang baru dibuat, periksa console.
4. Tutup dengan **laporan** berisi: apa yang dibuat, file apa saja yang diubah, hasil pengujian, masalah yang belum selesai, dan hal yang perlu saya putuskan.
5. Jangan menyatakan "selesai" jika masih ada error di console atau tombol yang belum berfungsi.

## 3. ATURAN TEKNIS

- Hanya **HTML, CSS, dan JavaScript biasa (vanilla)**. Tanpa framework, tanpa npm, tanpa bundler. **Pengecualian backend:** folder `api/` (fungsi Vercel tanpa library) dan satu database Redis, khusus untuk menyimpan hasil siswa dan ruang guru.
- Seluruh situs dalam **satu `index.html`** dengan perpindahan halaman memakai hash: `#masuk`, `#guru`, `#beranda`, `#tujuan`, `#materi`, `#uji`, `#profil`. Hash yang tidak dikenal kembali ke `#beranda`. Siswa yang belum mengisi nama dan kelas diarahkan ke `#masuk`. Asesmen Diagnostik adalah nomor 0 di dalam `#materi`.
- Situs harus berjalan ketika **`index.html` dibuka langsung** (file://) dan ketika dihosting. Karena itu:
  - Pengiriman hasil dan ruang guru hanya jalan di alamat web; bagian belajar tetap jalan tanpa internet.
  - **Dilarang memakai `fetch()` untuk file lokal** dan dilarang memakai ES module `import` yang butuh server.
  - Semua data (materi, soal, teks tujuan, data profil) disimpan di `js/data.js` sebagai objek JavaScript.
- Semua path **relatif** (`css/style.css`, bukan `/css/style.css`). Nama file huruf kecil, tanpa spasi.
- Struktur folder tetap:
  ```
  index.html
  css/style.css
  js/data.js   js/app.js   js/audio.js   js/effects.js   js/akun.js   js/games.js
  api/_penyimpanan.js   api/hasil.js   api/guru.js
  assets/img/
  README.md
  ```
- Library eksternal **tidak boleh dipakai**, kecuali Google Fonts (Baloo 2 untuk judul, Nunito untuk isi, dengan font cadangan sistem) dan embed video YouTube.
- Semua gambar dibuat sebagai **SVG buatan sendiri** (inline atau di `assets/img/`). Dilarang mengambil gambar, ikon, suara, atau font dari internet kecuali yang disebut di atas. Gambar hasil generator wajib disimpan lokal. **Pengecualian:** tokoh, ornamen, latar, dan logo berupa gambar WebP hasil render model 3D buatan sendiri di `assets/img/`.
- Suara dan musik dibuat dengan **Web Audio API** (tanpa file mp3). Musik hanya mulai setelah pengguna menekan tombol (aturan autoplay browser), volume rendah, dan bisa dimatikan.
- `localStorage` selalu dibungkus **try/catch** dan harus ada cadangan jika tidak tersedia.
- Dilarang memakai `alert()`, `confirm()`, dan `prompt()` bawaan browser. Buat dialog sendiri yang bertema ceria.
- Kode harus rapi: komentar singkat berbahasa Indonesia, nama fungsi jelas, tidak ada kode mati, tidak ada `console.log` sisa debug, tidak ada variabel global berantakan.
- Tidak boleh ada kunci rahasia atau tracking/analitik. Data siswa yang disimpan hanya nama, kelas, dan hasil belajar. Kata sandi guru hanya ada di pengaturan Vercel, tidak pernah di kode.

## 4. DESAIN (konsisten di semua halaman)

- Gunakan variabel CSS di `:root`:
  `--coral:#FF7A59; --kuning:#FFC93C; --tosca:#2EC4B6; --ungu:#7B6CF6; --pink:#FF8FAB; --krem:#FFF8E7; --teks:#2D3047; --benar:#2BB673; --salah:#EF476F;`
- Jangan menambah warna di luar palet ini kecuali sebagai variasi tipis (lebih terang/gelap) dari warna yang ada.
- Tampilan **ceria, ramah anak, kartun**: sudut membulat, bayangan lembut, tombol pill besar bergaya 3D, ilustrasi berwarna cerah.
- Ukuran: teks isi **minimal 18px**, judul 32-48px, area sentuh tombol **minimal 48px**.
- Maskot tetap **Lambi** (lambung kartun berwarna pink). Jangan mengganti karakter, nama, atau gayanya. Tokoh pendamping: Budi, Sinta, dan Aisyah (anak SD bergaya figur balok).
- Animasi halus dan tidak berlebihan. Wajib menghormati `prefers-reduced-motion`.
- Responsif: harus rapi di lebar **360, 390, 768, 1024, 1280, 1920 px**. Tidak boleh ada scroll horizontal, teks terpotong, atau elemen bertumpuk. Di HP, menu berpindah ke bar bawah.
- Aksesibilitas: `lang="id"`, bisa dioperasikan dengan keyboard (Tab/Enter) dengan focus ring jelas, `aria-label` pada tombol ikon, `alt` pada gambar penting, kontras warna cukup.

## 5. BAHASA DAN ISI

- Semua teks **Bahasa Indonesia baku yang ramah anak**: kalimat pendek (sebaiknya maksimal 15 kata), istilah sulit selalu diberi penjelasan.
- Nada hangat dan menyemangati. **Dilarang** kata kasar, menakutkan, menyalahkan anak, atau humor yang tidak pantas untuk anak SD. Pesan untuk jawaban salah harus menyemangati ("Hampir benar, coba lagi ya!").
- **Kebenaran ilmiah wajib dijaga.** Urutan jalur makanan yang benar: mulut, kerongkongan, lambung, usus halus, usus besar, rektum, anus. Penyerapan sari makanan di usus halus. Penyerapan air di usus besar. Kerongkongan hanya mengantar makanan. Pencernaan mekanik = makanan dihaluskan secara fisik; pencernaan kimiawi = diubah oleh enzim/cairan pencernaan.
- Jika kamu ragu pada sebuah fakta, **tulis keraguan itu di laporan**, jangan mengarang. Jangan menambah angka atau klaim ilmiah yang tidak ada di materi dari saya.
- Tidak ada teks "Lorem ipsum" dan tidak ada placeholder yang terlupa. Placeholder yang sengaja (data profil, ID video YouTube) harus ada di `js/data.js` dan jelas mudah diganti.

## 6. FITUR YANG WAJIB ADA (jangan hilangkan)

- Enam menu: Beranda, Tujuan Pembelajaran, Asesmen Diagnostik, Materi Pembelajaran, Uji Pemahaman, Profil Pengembang.
- Halaman **Tujuan Pembelajaran** dengan 5 tujuan (wajib).
- Halaman **Asesmen Diagnostik** setelah Tujuan: 5 soal, tanpa nilai, dengan saran materi.
- Di akhir Materi ada tombol **"Lanjut ke Uji Pemahaman"** yang berfungsi.
- Enam game di Uji Pemahaman: Kuis Pintar, Benar atau Salah, Cocokkan Organ, Susun Jalur Makanan, Siapa Aku?, Misi Makan Sehat.
- Skor, bintang (0-3), lencana, dan layar hasil akhir.
- Tidak boleh ada **halaman buntu**: setiap halaman punya jalan lanjut dan jalan kembali.

## 7. KUALITAS DAN PENGUJIAN (syarat "selesai")

Sebuah tahap dianggap selesai hanya jika:
- Tidak ada error atau peringatan di console browser.
- Semua tombol dan tautan yang dibuat berfungsi.
- Tampilan rapi di HP (390px) dan laptop (1280px).
- Bisa dimainkan dengan sentuhan dan klik. Drag and drop punya cara cadangan klik.
- Total ukuran proyek sebaiknya di bawah 5 MB.
- Laporan sudah ditulis sesuai bagian 2.

## 8. HAL YANG DILARANG (ringkasan)

- Mengerjakan tahap yang belum diminta.
- Menambah library, framework, atau layanan eksternal.
- Memakai `fetch()` lokal, `alert()`, `confirm()`, `prompt()`.
- Memakai gambar atau suara dari internet.
- Mengubah isi materi, soal, atau urutan organ tanpa izin.
- Mengganti palet warna, maskot, atau struktur folder.
- Menghapus atau memindahkan file tanpa izin.
- Menyatakan selesai tanpa menguji.
- Menebak ketika instruksi tidak jelas (tanyakan dulu).

## 9. SAAT TERJADI MASALAH

- Jika ada error, perbaiki **akar masalahnya**, jangan menutupinya (misalnya dengan menyembunyikan pesan error).
- Jika sebuah perbaikan butuh mengubah banyak file, jelaskan rencananya dulu dan minta persetujuan.
- Jika fitur yang diminta tidak mungkin dibuat dengan aturan di atas, katakan terus terang dan tawarkan alternatif terdekat.
