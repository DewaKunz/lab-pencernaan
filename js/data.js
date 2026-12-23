/* Data utama aplikasi disimpan sebagai objek JavaScript agar berjalan tanpa server */
const VIDEO_ID = '';

const APP_DATA = {
  judulAplikasi: 'Petualangan Sistem Pencernaan',
  halaman: {
    beranda: {
      judulTab: 'Beranda | Petualangan Sistem Pencernaan',
      progresDefault: 20
    },
    tujuan: {
      judulTab: 'Tujuan Pembelajaran | Petualangan Sistem Pencernaan',
      progresDefault: 40
    },
    masuk: {
      judulTab: 'Masuk | Petualangan Sistem Pencernaan'
    },
    guru: {
      judulTab: 'Ruang Guru | Petualangan Sistem Pencernaan'
    },
    materi: {
      judulTab: 'Materi Pembelajaran | Petualangan Sistem Pencernaan',
      progresDefault: 60
    },
    uji: {
      judulTab: 'Uji Pemahaman | Petualangan Sistem Pencernaan',
      progresDefault: 80
    },
    profil: {
      judulTab: 'Profil Pengembang | Petualangan Sistem Pencernaan',
      progresDefault: 100
    }
  },
  tujuan: {
    pengantar: 'Setelah mempelajari materi dan bermain game, kamu diharapkan mampu:',
    ucapanLambi: 'Ini yang akan kamu kuasai!',
    daftar: [
      {
        nomor: 1,
        judul: 'Menyebutkan organ-organ sistem pencernaan.',
        deskripsi: 'Mengenal mulut, kerongkongan, lambung, usus halus, usus besar, rektum, dan anus beserta letaknya.',
        warna: 'tosca',
        ikon: 'organ'
      },
      {
        nomor: 2,
        judul: 'Menjelaskan fungsi setiap organ pencernaan.',
        deskripsi: 'Memahami tugas masing-masing organ dalam mengolah makanan.',
        warna: 'coral',
        ikon: 'fungsi'
      },
      {
        nomor: 3,
        judul: 'Mengurutkan jalur makanan.',
        deskripsi: 'Menyusun perjalanan makanan dari mulut sampai dikeluarkan lewat anus dengan urutan yang tepat.',
        warna: 'ungu',
        ikon: 'jalur'
      },
      {
        nomor: 4,
        judul: 'Membedakan pencernaan mekanik dan kimiawi.',
        deskripsi: 'Memberi contoh mengunyah (mekanik) dan kerja air liur atau cairan lambung (kimiawi).',
        warna: 'kuning',
        ikon: 'proses'
      },
      {
        nomor: 5,
        judul: 'Menjelaskan cara menjaga kesehatan sistem pencernaan.',
        deskripsi: 'Menyebutkan kebiasaan baik agar perut dan usus tetap sehat.',
        warna: 'pink',
        ikon: 'sehat'
      }
    ]
  },
  asesmen: {
    judul: 'Asesmen Diagnostik',
    pengantar: 'Yuk, cari tahu apa yang sudah kamu ketahui! Ada 5 soal singkat. Tidak ada nilai, jadi jawab dengan santai ya.',
    pilihanBelumTahu: 'Aku belum tahu',
    // Satu soal untuk setiap tujuan; bagianMateri = bagian materi yang disarankan
    soal: [
      {
        tujuan: 1,
        bagianMateri: 2,
        topik: 'Organ pencernaan',
        pertanyaan: 'Manakah yang termasuk organ pencernaan?',
        pilihan: ['Jantung', 'Lambung', 'Paru-paru', 'Ginjal'],
        jawabanBenar: 'Lambung'
      },
      {
        tujuan: 2,
        bagianMateri: 3,
        topik: 'Fungsi organ',
        pertanyaan: 'Apa tugas lambung di dalam tubuh kita?',
        pilihan: ['Memompa darah', 'Menghirup udara', 'Mengaduk dan mencerna makanan', 'Menggerakkan tangan dan kaki'],
        jawabanBenar: 'Mengaduk dan mencerna makanan'
      },
      {
        tujuan: 3,
        bagianMateri: 5,
        topik: 'Jalur makanan',
        pertanyaan: 'Setelah dari lambung, makanan berlanjut ke mana?',
        pilihan: ['Usus halus', 'Mulut', 'Kerongkongan', 'Anus'],
        jawabanBenar: 'Usus halus'
      },
      {
        tujuan: 4,
        bagianMateri: 4,
        topik: 'Mekanik dan kimiawi',
        pertanyaan: 'Manakah contoh pencernaan mekanik?',
        pilihan: ['Air liur mengubah zat tepung', 'Cairan lambung mencerna makanan', 'Enzim memecah makanan', 'Gigi mengunyah makanan'],
        jawabanBenar: 'Gigi mengunyah makanan'
      },
      {
        tujuan: 5,
        bagianMateri: 6,
        topik: 'Menjaga pencernaan',
        pertanyaan: 'Apa yang sebaiknya kamu lakukan sebelum makan?',
        pilihan: ['Bermain tanah', 'Mencuci tangan pakai sabun', 'Minum banyak minuman manis', 'Menahan buang air besar'],
        jawabanBenar: 'Mencuci tangan pakai sabun'
      }
    ]
  },
  materi: {
    bagian: [
      {
        nomor: 1,
        judul: 'Apa Itu Sistem Pencernaan?',
        teksUtama: 'Makanan yang kita makan tidak bisa langsung dipakai tubuh. Makanan harus dipecah menjadi bagian yang sangat kecil dan sederhana, yang disebut sari makanan. Proses memecah makanan ini disebut pencernaan. Organ-organ yang bekerja sama untuk mencerna makanan disebut sistem pencernaan.',
        analogi: 'Sistem pencernaan bekerja seperti pabrik pengolah makanan. Bahan masuk lewat mulut, diolah di dalam, sari makanan dikirim lewat darah ke seluruh tubuh, dan sisa dibuang.',
        mengapa: [
          'Untuk energi bermain dan belajar.',
          'Untuk tumbuh tinggi dan kuat.',
          'Untuk memperbaiki tubuh yang luka.'
        ],
        faktaSeru: 'Makanan yang kamu makan butuh waktu berjam-jam bahkan lebih dari sehari untuk menyelesaikan perjalanannya di dalam tubuh!',
        ucapanLambi: 'Yuk kenali pabrik hebat di dalam perutmu!'
      },
      {
        nomor: 2,
        judul: 'Peta Jalur Makanan',
        pengantar: 'Klik atau sentuh setiap organ bernomor 1 sampai 7 untuk melihat tugasnya. Kamu juga bisa tekan tombol di bawah untuk melihat jalur makanan menyala berurutan!',
        organHotspot: [
          { nomor: 1, id: 'mulut', nama: 'Mulut', fungsi: 'Pintu masuk makanan. Gigi mengunyah dan air liur mulai mencerna makanan.', warna: '#EF476F' },
          { nomor: 2, id: 'kerongkongan', nama: 'Kerongkongan', fungsi: 'Saluran otot yang mendorong makanan dari mulut ke lambung.', warna: '#FF7A59' },
          { nomor: 3, id: 'lambung', nama: 'Lambung', fungsi: 'Mengaduk dan melumatkan makanan dengan cairan asam dan enzim.', warna: '#FF8FAB' },
          { nomor: 4, id: 'usus-halus', nama: 'Usus Halus', fungsi: 'Menyelesaikan pencernaan dan menyerap sari makanan ke dalam darah.', warna: '#FFC93C' },
          { nomor: 5, id: 'usus-besar', nama: 'Usus Besar', fungsi: 'Menyerap air dan mineral dari sisa makanan hingga menjadi padat.', warna: '#2EC4B6' },
          { nomor: 6, id: 'rektum', nama: 'Rektum', fungsi: 'Tempat menyimpan feses sementara sebelum dikeluarkan.', warna: '#7B6CF6' },
          { nomor: 7, id: 'anus', nama: 'Anus', fungsi: 'Pintu keluar tempat sisa makanan (feses) dibuang dari tubuh.', warna: '#2D3047' }
        ],
        faktaSeru: 'Panjang seluruh saluran pencernaan orang dewasa bisa mencapai sekitar 9 meter!',
        ucapanLambi: 'Klik organ satu per satu ya, jangan ada yang terlewat!'
      },
      {
        nomor: 3,
        judul: 'Kenalan dengan Organ Pencernaan',
        pengantar: 'Klik tombol Balik Kartu pada setiap organ untuk membaca tugas dan fakta serunya!',
        kartuOrgan: [
          {
            id: 'mulut',
            nama: 'Mulut',
            warna: 'coral',
            tugas: 'Gigi memotong dan menggiling makanan, lidah mengaduk dan merasakan, kelenjar ludah menghasilkan air liur yang mulai mencerna makanan seperti nasi. Hasilnya: makanan menjadi bubur halus yang mudah ditelan.',
            faktaSeru: 'Mengunyah makanan dengan baik membantu lambung bekerja lebih ringan!'
          },
          {
            id: 'kerongkongan',
            nama: 'Kerongkongan',
            warna: 'kuning',
            tugas: 'Saluran otot sepanjang kira-kira 25 cm yang mendorong makanan ke lambung dengan gerakan meremas-remas (disebut gerak peristaltik). Kerongkongan hanya mengantar, tidak mencerna.',
            faktaSeru: 'Karena didorong otot, kamu tetap bisa menelan makanan walau posisi kepala di bawah.'
          },
          {
            id: 'lambung',
            nama: 'Lambung',
            warna: 'pink',
            tugas: 'Kantong berotot yang bisa mengembang. Meremas dan mengaduk makanan, serta mengeluarkan cairan lambung (mengandung asam dan enzim) yang membantu mencerna makanan dan membantu mematikan kuman. Hasilnya: makanan menjadi bubur kental.',
            faktaSeru: 'Lapisan dinding lambung melindungi dirinya sendiri agar tidak ikut tercerna asam lambung.'
          },
          {
            id: 'usus-halus',
            nama: 'Usus Halus',
            warna: 'tosca',
            tugas: 'Pipa panjang berkelok-kelok, panjangnya sekitar 6 sampai 7 meter. Di sini pencernaan diselesaikan dengan bantuan cairan dari hati dan pankreas. Dindingnya punya banyak jonjot halus (vili) untuk menyerap sari makanan ke dalam darah.',
            faktaSeru: 'Jonjot halus (vili) membuat permukaan usus halus sangat luas untuk menyerap sari makanan.'
          },
          {
            id: 'usus-besar',
            nama: 'Usus Besar',
            warna: 'ungu',
            tugas: 'Lebih lebar tetapi lebih pendek (sekitar 1,5 meter). Menyerap air dan mineral dari sisa makanan sehingga sisanya menjadi padat (tinja/feses). Di dalamnya hidup bakteri baik.',
            faktaSeru: 'Bakteri baik di usus besar ikut membantu menjaga kesehatan tubuhmu!'
          },
          {
            id: 'rektum-anus',
            nama: 'Rektum dan Anus',
            warna: 'coral',
            tugas: 'Rektum menyimpan feses sementara. Anus adalah pintu keluar tempat feses dibuang (buang air besar).',
            faktaSeru: 'Buang air besar secara teratur membuat perut terasa nyaman dan sehat.'
          },
          {
            id: 'organ-pembantu',
            nama: 'Organ Pembantu',
            warna: 'kuning',
            tugas: 'Hati (membuat cairan empedu), kantong empedu (menyimpan empedu), pankreas (membuat getah pencernaan). Makanan tidak lewat di organ pembantu ini, tetapi mereka membantu pencernaan.',
            faktaSeru: 'Walau tidak dilewati makanan, hati dan pankreas adalah tim pendukung yang sangat penting!'
          }
        ],
        faktaSeru: 'Setiap organ punya tugas khusus yang saling melengkapi seperti tim kerja!',
        ucapanLambi: 'Balik setiap kartu untuk kenalan lebih dekat denganku dan teman-teman organ!'
      },
      {
        nomor: 4,
        judul: 'Pencernaan Mekanik dan Kimiawi',
        mekanik: {
          judul: 'Pencernaan Mekanik',
          arti: 'Makanan dihaluskan secara fisik tanpa mengubah zatnya.',
          contoh: 'Gigi mengunyah, lidah mengaduk, lambung meremas-remas, kerongkongan mendorong makanan.',
          ciri: 'Bentuk makanan berubah menjadi lebih kecil atau halus.'
        },
        kimiawi: {
          judul: 'Pencernaan Kimiawi',
          arti: 'Makanan diubah menjadi zat lebih sederhana oleh enzim dan cairan pencernaan.',
          contoh: 'Air liur pada nasi, cairan lambung, cairan dari pankreas dan usus halus.',
          ciri: 'Zat makanan berubah menjadi zat baru.'
        },
        percobaan: {
          judul: 'Mini Percobaan di Rumah',
          langkah: 'Kunyah sepotong nasi atau roti tawar cukup lama tanpa menelan, rasanya akan menjadi agak manis (air liur mengubah zat tepung menjadi gula).',
          catatan: 'Lakukan bersama orang dewasa dan hanya dengan makanan bersih.'
        },
        miniGame: [
          { id: 'mg1', teks: 'Gigi mengunyah', jenis: 'mekanik' },
          { id: 'mg2', teks: 'Air liur pada nasi', jenis: 'kimiawi' },
          { id: 'mg3', teks: 'Lambung meremas', jenis: 'mekanik' },
          { id: 'mg4', teks: 'Cairan lambung', jenis: 'kimiawi' },
          { id: 'mg5', teks: 'Lidah mengaduk', jenis: 'mekanik' }
        ],
        faktaSeru: 'Di mulut, pencernaan mekanik dan kimiawi terjadi bersamaan saat kamu mengunyah nasi!',
        ucapanLambi: 'Ayo coba pisahkan mana kerja mekanik dan mana kerja kimiawi!'
      },
      {
        nomor: 5,
        judul: 'Perjalanan Sepotong Nasi',
        langkahNasi: [
          { organ: 'Mulut', x: 322, y: 208, pesan: 'Di mulut: aku dikunyah gigi dan dicampur air liur!' },
          { organ: 'Kerongkongan', x: 271, y: 310, pesan: 'Di kerongkongan: aku didorong otot ke bawah!' },
          { organ: 'Lambung', x: 308, y: 402, pesan: 'Di lambung: aku diaduk dengan cairan lambung!' },
          { organ: 'Usus Halus', x: 270, y: 530, pesan: 'Di usus halus: sari makananku diserap darah!' },
          { organ: 'Usus Besar', x: 203, y: 520, pesan: 'Di usus besar: airku diserap sehingga sisanya memadat!' },
          { organ: 'Anus', x: 268, y: 632, pesan: 'Di rektum dan anus: sisa makanan siap dikeluarkan!' }
        ],
        faktaSeru: 'Nasi yang kamu makan berubah menjadi sumber energi untuk berlari dan berpikir!',
        ucapanLambi: 'Tekan Putar untuk melihat petualangan sepotong nasi!'
      },
      {
        nomor: 6,
        judul: 'Menjaga Pencernaan Tetap Sehat',
        kebiasaan: [
          { judul: 'Makan sayur dan buah', ikon: 'brokoli', deskripsi: 'Serat membantu usus bekerja lancar.', warna: 'tosca' },
          { judul: 'Minum air putih yang cukup', ikon: 'air', deskripsi: 'Air membantu melancarkan pencernaan setiap hari.', warna: 'coral' },
          { judul: 'Kunyah makanan sampai halus', ikon: 'apel', deskripsi: 'Makanlah dengan tenang dan tidak terburu-buru.', warna: 'kuning' },
          { judul: 'Cuci tangan pakai sabun', ikon: 'sabun', deskripsi: 'Selalu cuci tangan sebelum makan agar kuman tidak masuk.', warna: 'ungu' },
          { judul: 'Makan teratur dan sarapan', ikon: 'nasi', deskripsi: 'Sarapan setiap pagi, kurangi jajanan terlalu pedas, asam, berminyak, atau manis.', warna: 'pink' },
          { judul: 'Jangan menahan buang air besar', ikon: 'toilet', deskripsi: 'Rajin bergerak atau berolahraga, dan tidur yang cukup.', warna: 'tosca' }
        ],
        jajananSehat: [
          { nama: 'Buah segar', keterangan: 'Apel, pisang, atau pepaya kaya serat.' },
          { nama: 'Sayur hijau', keterangan: 'Brokoli dan wortel menjaga usus sehat.' },
          { nama: 'Susu', keterangan: 'Baik untuk pertumbuhan tulang dan energi.' },
          { nama: 'Roti gandum', keterangan: 'Memberi tenaga tahan lama saat belajar.' }
        ],
        faktaSeru: 'Minum air putih dan makan buah berserat membuat Lambi dan usus bekerja dengan senang!',
        ucapanLambi: 'Yuk pilih jajanan sehat supaya perutmu selalu nyaman!'
      },
      {
        nomor: 7,
        judul: 'Rangkuman dan Video',
        rangkuman: [
          'Pencernaan mengubah makanan menjadi sari makanan.',
          'Urutan jalur makanan: mulut, kerongkongan, lambung, usus halus, usus besar, rektum, anus.',
          'Sari makanan diserap di usus halus, air diserap di usus besar.',
          'Pencernaan ada dua jenis: mekanik dan kimiawi.',
          'Jaga pencernaan dengan makan sehat, minum air, dan cuci tangan.'
        ],
        faktaSeru: 'Hebat! Kamu sudah menyelesaikan seluruh materi sistem pencernaan!',
        ucapanLambi: 'Hebat! Sekarang kamu siap menguji kemampuanmu di halaman Uji Pemahaman!'
      }
    ]
  },
  uji: {
    ucapanLambiHub: 'Pilih game seru di bawah ini dan kumpulkan semua bintangnya!',
    lencana: [
      { tujuan: 1, nama: 'Penjelajah Organ', warna: 'tosca' },
      { tujuan: 2, nama: 'Pakar Fungsi', warna: 'coral' },
      { tujuan: 3, nama: 'Raja Urutan', warna: 'ungu' },
      { tujuan: 4, nama: 'Ahli Mekanik dan Kimiawi', warna: 'kuning' },
      { tujuan: 5, nama: 'Pahlawan Perut Sehat', warna: 'pink' }
    ],
    soalPerMain: 5,
    daftarGame: [
      {
        id: 'kuis-pintar',
        ornamen: 'pensil',
        judul: 'Kuis Pintar',
        deskripsi: 'Jawab 5 soal pilihan ganda seputar sistem pencernaan.',
        warna: 'coral',
        aktif: true
      },
      {
        id: 'benar-salah',
        ornamen: 'brokoli',
        judul: 'Benar atau Salah',
        deskripsi: 'Tentukan 5 pernyataan pencernaan ini benar atau salah.',
        warna: 'tosca',
        aktif: true
      },
      {
        id: 'cocokkan-organ',
        ornamen: 'buku',
        judul: 'Cocokkan Organ',
        deskripsi: 'Pasangkan setiap organ pencernaan dengan fungsinya.',
        warna: 'ungu',
        aktif: true
      },
      {
        id: 'susun-jalur',
        ornamen: 'nasi',
        judul: 'Susun Jalur Makanan',
        deskripsi: 'Urutkan perjalanan makanan dari awal sampai akhir.',
        warna: 'kuning',
        aktif: true
      },
      {
        id: 'siapa-aku',
        ornamen: 'kaca',
        judul: 'Siapa Aku?',
        deskripsi: 'Tebak nama organ pencernaan dari petunjuk singkat.',
        warna: 'pink',
        aktif: true
      },
      {
        id: 'misi-sehat',
        ornamen: 'apel',
        judul: 'Misi Makan Sehat',
        deskripsi: 'Pilih makanan dan kebiasaan yang menjaga perut tetap sehat.',
        warna: 'tosca',
        aktif: true
      }
    ],
    kuisPintar: [
      {
        pertanyaan: 'Organ pertama yang dilewati makanan saat kita makan adalah...',
        pilihan: ['Lambung', 'Mulut', 'Usus halus', 'Kerongkongan'],
        jawabanBenar: 'Mulut',
        penjelasan: 'Makanan masuk lewat mulut, lalu dikunyah dan dicampur air liur.'
      },
      {
        pertanyaan: 'Gigi dan lidah membantu pencernaan dengan cara...',
        pilihan: [
          'Mengubah makanan menjadi cair dengan asam',
          'Menghaluskan dan mengaduk makanan',
          'Menyerap sari makanan',
          'Membuang ampas makanan'
        ],
        jawabanBenar: 'Menghaluskan dan mengaduk makanan',
        penjelasan: 'Itu pencernaan mekanik, makanan dihaluskan secara fisik.'
      },
      {
        pertanyaan: 'Saluran yang mengantar makanan dari mulut ke lambung adalah...',
        pilihan: ['Usus besar', 'Anus', 'Kerongkongan', 'Rektum'],
        jawabanBenar: 'Kerongkongan',
        penjelasan: 'Kerongkongan mendorong makanan dengan gerakan meremas-remas.'
      },
      {
        pertanyaan: 'Cairan yang membantu mencerna makanan di lambung adalah...',
        pilihan: ['Air mata', 'Cairan lambung', 'Keringat', 'Air kencing'],
        jawabanBenar: 'Cairan lambung',
        penjelasan: 'Cairan lambung mengandung asam dan enzim pencerna.'
      },
      {
        pertanyaan: 'Sari-sari makanan diserap ke dalam darah terutama di...',
        pilihan: ['Mulut', 'Kerongkongan', 'Usus halus', 'Anus'],
        jawabanBenar: 'Usus halus',
        penjelasan: 'Dinding usus halus punya jonjot halus untuk menyerap sari makanan.'
      },
      {
        pertanyaan: 'Bagian yang menyerap air dari sisa makanan dan membentuk feses adalah...',
        pilihan: ['Usus besar', 'Lambung', 'Mulut', 'Kerongkongan'],
        jawabanBenar: 'Usus besar',
        penjelasan: 'Usus besar menyerap air sehingga sisa makanan menjadi padat.'
      },
      {
        pertanyaan: 'Urutan jalur makanan yang benar adalah...',
        pilihan: [
          'Mulut, lambung, kerongkongan, usus halus, usus besar, anus',
          'Mulut, kerongkongan, lambung, usus halus, usus besar, anus',
          'Mulut, kerongkongan, usus halus, lambung, usus besar, anus',
          'Kerongkongan, mulut, lambung, usus besar, usus halus, anus'
        ],
        jawabanBenar: 'Mulut, kerongkongan, lambung, usus halus, usus besar, anus',
        penjelasan: 'Ingat: mulut, kerongkongan, lambung, usus halus, usus besar, anus.'
      },
      {
        pertanyaan: 'Contoh pencernaan kimiawi adalah...',
        pilihan: [
          'Gigi mengunyah roti',
          'Lidah mengaduk makanan',
          'Air liur menguraikan nasi',
          'Kerongkongan mendorong makanan'
        ],
        jawabanBenar: 'Air liur menguraikan nasi',
        penjelasan: 'Air liur mengandung enzim yang mengubah zat tepung pada nasi.'
      },
      {
        pertanyaan: 'Kebiasaan yang baik untuk pencernaan adalah...',
        pilihan: [
          'Makan cepat tanpa mengunyah',
          'Makan sayur, buah, dan minum air putih',
          'Jajan pedas berlebihan',
          'Tidak cuci tangan sebelum makan'
        ],
        jawabanBenar: 'Makan sayur, buah, dan minum air putih',
        penjelasan: 'Serat dan air membantu usus bekerja lancar.'
      },
      {
        pertanyaan: 'Mengapa makanan perlu dikunyah sampai halus?',
        pilihan: [
          'Agar makanan lebih cepat habis',
          'Agar gigi cepat tumbuh',
          'Agar makanan lebih mudah dicerna dan diserap',
          'Agar kerongkongan tidak bekerja'
        ],
        jawabanBenar: 'Agar makanan lebih mudah dicerna dan diserap',
        penjelasan: 'Makanan yang halus lebih mudah dicerna oleh organ berikutnya.'
      }
    ],
    benarSalah: [
      {
        pernyataan: 'Kerongkongan adalah tempat sari makanan diserap tubuh.',
        jawaban: false,
        penjelasan: 'Sari makanan diserap di usus halus. Kerongkongan hanya mengantar makanan.'
      },
      {
        pernyataan: 'Air liur membantu mencerna makanan.',
        jawaban: true,
        penjelasan: 'Air liur mulai mencerna makanan seperti nasi.'
      },
      {
        pernyataan: 'Usus halus lebih panjang daripada usus besar.',
        jawaban: true,
        penjelasan: 'Usus halus sekitar 6-7 meter, usus besar sekitar 1,5 meter.'
      },
      {
        pernyataan: 'Makanan masuk ke lambung hanya karena gravitasi.',
        jawaban: false,
        penjelasan: 'Makanan didorong oleh otot kerongkongan.'
      },
      {
        pernyataan: 'Mengunyah makanan termasuk pencernaan mekanik.',
        jawaban: true,
        penjelasan: 'Mengunyah menghaluskan makanan secara fisik.'
      },
      {
        pernyataan: 'Sisa makanan yang tidak bisa dicerna dikeluarkan lewat anus.',
        jawaban: true,
        penjelasan: 'Sisa itu dikeluarkan sebagai feses.'
      },
      {
        pernyataan: 'Mencuci tangan sebelum makan tidak ada hubungannya dengan pencernaan.',
        jawaban: false,
        penjelasan: 'Tangan bersih mencegah kuman masuk ke perut.'
      },
      {
        pernyataan: 'Asam lambung membantu mematikan kuman dalam makanan.',
        jawaban: true,
        penjelasan: 'Cairan lambung bersifat asam dan membantu membunuh banyak kuman.'
      }
    ],
    cocokkanOrgan: [
      { id: 'mulut', organ: 'Mulut', fungsi: 'Mengunyah dan mencampur makanan dengan air liur.' },
      { id: 'kerongkongan', organ: 'Kerongkongan', fungsi: 'Mengantar makanan ke lambung dengan gerakan meremas-remas.' },
      { id: 'lambung', organ: 'Lambung', fungsi: 'Mengaduk makanan dan mengeluarkan cairan lambung.' },
      { id: 'usus-halus', organ: 'Usus halus', fungsi: 'Menyerap sari makanan ke dalam darah.' },
      { id: 'usus-besar', organ: 'Usus besar', fungsi: 'Menyerap air dan membentuk feses.' },
      { id: 'anus', organ: 'Anus', fungsi: 'Tempat pembuangan feses.' }
    ],
    susunJalur: {
      level1: [
        { id: 'l1-1', teks: 'Mulut' },
        { id: 'l1-2', teks: 'Kerongkongan' },
        { id: 'l1-3', teks: 'Lambung' },
        { id: 'l1-4', teks: 'Usus halus' },
        { id: 'l1-5', teks: 'Usus besar' },
        { id: 'l1-6', teks: 'Rektum' },
        { id: 'l1-7', teks: 'Anus' }
      ],
      level2: [
        { id: 'l2-1', teks: 'Makanan dikunyah dan dicampur air liur.' },
        { id: 'l2-2', teks: 'Makanan didorong lewat kerongkongan.' },
        { id: 'l2-3', teks: 'Lambung mengaduk makanan dengan cairan lambung.' },
        { id: 'l2-4', teks: 'Sari makanan diserap di usus halus.' },
        { id: 'l2-5', teks: 'Usus besar menyerap air dari sisa makanan.' },
        { id: 'l2-6', teks: 'Sisa makanan dibuang lewat anus.' }
      ]
    },
    siapaAku: [
      {
        jawaban: 'Mulut',
        idOrgan: 'mulut',
        petunjuk: [
          'Aku adalah pintu masuk makanan.',
          'Di dalamku ada gigi dan lidah.',
          'Air liur dihasilkan di dekatku.'
        ]
      },
      {
        jawaban: 'Kerongkongan',
        idOrgan: 'kerongkongan',
        petunjuk: [
          'Aku seperti pipa berotot.',
          'Aku tidak mencerna, hanya mengantar.',
          'Aku menghubungkan mulut dengan lambung.'
        ]
      },
      {
        jawaban: 'Lambung',
        idOrgan: 'lambung',
        petunjuk: [
          'Aku seperti kantong yang bisa mengembang.',
          'Aku mengaduk makanan sampai menjadi bubur kental.',
          'Aku punya cairan asam yang membantu mematikan kuman.'
        ]
      },
      {
        jawaban: 'Usus halus',
        idOrgan: 'usus-halus',
        petunjuk: [
          'Aku sangat panjang dan berkelok-kelok.',
          'Di dindingku ada jonjot halus.',
          'Sari makanan diserap darah di tempatku.'
        ]
      },
      {
        jawaban: 'Usus besar',
        idOrgan: 'usus-besar',
        petunjuk: [
          'Aku lebih lebar dari usus halus.',
          'Aku menyerap air dari sisa makanan.',
          'Aku membentuk sisa makanan menjadi feses.'
        ]
      }
    ],
    misiSehat: [
      { id: 'ms1', nama: 'Apel', jenis: 'sehat', ikon: 'apel', penjelasan: 'Apel kaya serat dan vitamin yang membantu usus bekerja lancar.' },
      { id: 'ms2', nama: 'Brokoli', jenis: 'sehat', ikon: 'brokoli', penjelasan: 'Brokoli adalah sayuran berserat tinggi yang sangat disukai usus!' },
      { id: 'ms3', nama: 'Air putih', jenis: 'sehat', ikon: 'air', penjelasan: 'Air putih membantu melancarkan pencernaan sepanjang hari.' },
      { id: 'ms4', nama: 'Nasi dan lauk bergizi', jenis: 'sehat', ikon: 'nasi', penjelasan: 'Nasi dan lauk bergizi memberi energi dan zat pembangun tubuh.' },
      { id: 'ms5', nama: 'Mencuci tangan sebelum makan', jenis: 'sehat', ikon: 'cuci-tangan', penjelasan: 'Tangan yang bersih mencegah kuman masuk ke saluran pencernaan.' },
      { id: 'ms6', nama: 'Mengunyah sampai halus', jenis: 'sehat', ikon: 'kunyah', penjelasan: 'Mengunyah sampai halus meringankan kerja lambung.' },
      { id: 'ms7', nama: 'Permen dan minuman manis berlebihan', jenis: 'kurang', ikon: 'permen', penjelasan: 'Gula berlebihan tidak baik untuk gigi dan keseimbangan perut.' },
      { id: 'ms8', nama: 'Gorengan berlebihan', jenis: 'kurang', ikon: 'gorengan', penjelasan: 'Minyak berlebihan membuat lambung bekerja lebih berat.' },
      { id: 'ms9', nama: 'Makan sambil terburu-buru', jenis: 'kurang', ikon: 'terburu', penjelasan: 'Makan terburu-buru membuat makanan belum halus saat ditelan.' },
      { id: 'ms10', nama: 'Jajanan terlalu pedas', jenis: 'kurang', ikon: 'pedas', penjelasan: 'Makanan terlalu pedas bisa membuat perut terasa perih.' }
    ]
  },
  profil: {
    nama: 'I Gusti Ayu Kade Putri Rahditya Darma Yanti',
    nim: '2411031013',
    prodi: 'Pendidikan Guru Sekolah Dasar',
    kampus: 'Universitas Pendidikan Ganesha',
    dosen: 'Dr. Alexander H. Simamora, S.E., M.Pd',
    tahun: 2026,
    foto: 'assets/img/foto.jpg',
    tentang: {
      tujuan: 'Membantu siswa memahami organ, fungsi, urutan jalur makanan, jenis pencernaan, dan cara menjaga kesehatan sistem pencernaan secara interaktif.',
      sasaran: 'Siswa SD Kelas 5 (usia 10-11 tahun), mata pelajaran IPAS.',
      teknologi: 'HTML, CSS, dan JavaScript murni (vanilla) tanpa framework atau database, siap dihosting sebagai situs statis.'
    },
    petunjuk: [
      'Buka halaman Beranda lalu tekan tombol Mulai Belajar untuk melihat 5 tujuan pembelajaran.',
      'Kerjakan 5 soal Asesmen Diagnostik di Materi nomor 0, lalu pelajari 7 bagian Materi Pembelajaran secara berurutan atau pilih nomor stepper di atas.',
      'Ajak siswa mencoba peta organ interaktif, kartu balik, mini game, dan animasi perjalanan nasi.',
      'Masuk ke Uji Pemahaman untuk memainkan 6 game seru dan mengumpulkan bintang serta lencana.',
      'Setelah semua game selesai, buka Hasil Akhir untuk mencetak Sertifikat Detektif Pencernaan, atau tekan Hapus Progres di bagian bawah untuk mengulang.'
    ],
    terimaKasih: 'Terima kasih kepada dosen pengampu, guru kelas 5 SD, dan seluruh pihak yang mendukung pembuatan media pembelajaran ini. Maskot dan ikon dibuat dengan SVG, sedangkan tokoh anak dan ornamen dibuat dari model 3D.',
    ucapanLambi: 'Senang sekali bisa menemanimu belajar sampai sini!'
  }
};
