/* Router hash, status navigasi, dan progres belajar */
(function () {
  const DAFTAR_HALAMAN = ['masuk', 'guru', 'beranda', 'tujuan', 'materi', 'uji', 'profil'];
  const KUNCI_TUJUAN = 'pencernaan_tujuan_selesai';
  const KUNCI_MATERI = 'pencernaan_materi_dibuka';
  const KUNCI_ASESMEN = 'pencernaan_asesmen';
  let cadanganAsesmen = null;
  let cadanganTujuan = [];
  let cadanganMateri = [];

  function muatMateriDibuka() {
    try {
      const mentah = window.localStorage.getItem(KUNCI_MATERI);
      if (!mentah) return cadanganMateri.slice();
      const hasil = JSON.parse(mentah);
      return Array.isArray(hasil) ? hasil : [];
    } catch (e) {
      return cadanganMateri.slice();
    }
  }

  function simpanMateriDibuka(daftar) {
    cadanganMateri = daftar.slice();
    try {
      window.localStorage.setItem(KUNCI_MATERI, JSON.stringify(daftar));
    } catch (e) {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }
  }

  function ambilHashValid() {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (hash === 'guru') return hash;
    // Siswa harus mengisi nama dan kelas dulu
    if (!Akun.siswa()) return 'masuk';
    return DAFTAR_HALAMAN.includes(hash) && hash !== 'masuk' ? hash : 'beranda';
  }

  /* Tetap menampilkan ulang walau alamatnya tidak berubah */
  window.bukaHalaman = function (nama) {
    if (window.location.hash === '#' + nama) tampilkanHalaman(ambilHashValid());
    else window.location.hash = '#' + nama;
  };

  function perbaruiProgres() {
    const materiDibuka = muatMateriDibuka();
    const porsiMateri = Math.min(40, Math.round((materiDibuka.length / 7) * 40));

    let gameDimainkan = 0;
    if (typeof PermainanUji !== 'undefined' && typeof PermainanUji.hitungDimainkan === 'function') {
      gameDimainkan = PermainanUji.hitungDimainkan();
    }
    const porsiGame = Math.min(60, Math.round((gameDimainkan / 6) * 60));
    const persen = Math.min(100, porsiMateri + porsiGame);

    const label = document.getElementById('progress-label');
    const track = document.getElementById('progress-track');
    const fill = document.getElementById('progress-fill');

    if (label) label.textContent = 'Progres Belajar: ' + persen + '%';
    if (track) track.setAttribute('aria-valuenow', String(persen));
    if (fill) fill.style.width = persen + '%';
    Akun.catat();
  }

  window.perbaruiProgresHeader = perbaruiProgres;

  /* Ringkasan yang dikirim ke guru */
  window.ringkasanBelajar = function () {
    const jawaban = muatHasilAsesmen();
    return {
      asesmen: jawaban ? APP_DATA.asesmen.soal.filter(function (s, i) { return jawaban[i] === s.jawabanBenar; }).length : null,
      materi: muatMateriDibuka().length,
      game: PermainanUji.semuaSkor()
    };
  };

  // Harus sama dengan breakpoint tampilan HP di css/style.css
  const LAYAR_HP = window.matchMedia('(max-width: 860px)');

  function fitPanggung() {
    const panggung = document.getElementById('panggung');
    if (!panggung) return;
    if (LAYAR_HP.matches) {
      panggung.style.transform = '';
      return;
    }
    const skala = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    panggung.style.transform = 'translate(-50%, -50%) scale(' + skala + ')';
  }

  function gulirKeAtas() {
    window.scrollTo(0, 0);
  }

  window.gulirKeAtas = gulirKeAtas;

  let aksiKembali = null;
  let aksiLanjut = null;

  function aturBarBawah(opsi) {
    const bar = document.getElementById('panggung-bawah');
    const btnKembali = document.getElementById('btn-alur-kembali');
    const pill = document.getElementById('panggung-status-pill');
    const btnLanjut = document.getElementById('btn-alur-lanjut');
    if (!bar) return;

    bar.style.display = opsi.sembunyi ? 'none' : 'flex';
    document.getElementById('panggung').classList.toggle('tanpa-bar', Boolean(opsi.sembunyi));
    if (pill) pill.textContent = opsi.status || '';

    if (btnKembali) {
      btnKembali.style.visibility = opsi.onKembali ? 'visible' : 'hidden';
      btnKembali.innerHTML = opsi.labelKembali || '&#9664; KEMBALI';
      aksiKembali = opsi.onKembali || null;
    }

    if (btnLanjut) {
      btnLanjut.style.visibility = opsi.onLanjut ? 'visible' : 'hidden';
      btnLanjut.innerHTML = opsi.labelLanjut || 'LANJUT &#9654;';
      aksiLanjut = opsi.onLanjut || null;
    }
  }

  window.aturBarBawah = aturBarBawah;

  function tampilkanHalaman(nama) {
    document.body.setAttribute('data-halaman', nama);
    Akun.perbaruiChip();
    DAFTAR_HALAMAN.forEach(function (item) {
      const seksi = document.getElementById('page-' + item);
      if (seksi) {
        seksi.classList.toggle('aktif', item === nama);
      }
    });

    const semuaLink = document.querySelectorAll('[data-page]');
    semuaLink.forEach(function (tautan) {
      const cocok = tautan.getAttribute('data-page') === nama;
      tautan.classList.toggle('aktif', cocok);
      if (cocok) {
        tautan.setAttribute('aria-current', 'page');
      } else {
        tautan.removeAttribute('aria-current');
      }
    });

    if (typeof APP_DATA !== 'undefined' && APP_DATA.halaman[nama]) {
      document.title = APP_DATA.halaman[nama].judulTab;
    }

    gulirKeAtas();
    perbaruiProgres();
    if (nama === 'masuk' || nama === 'guru') {
      if (nama === 'masuk') Akun.renderMasuk();
      else Akun.renderGuru();
      aturBarBawah({ sembunyi: true });
    } else if (nama === 'beranda') {
      aturBarBawah({
        status: 'Beranda',
        onKembali: null,
        onLanjut: function () { window.location.hash = '#tujuan'; }
      });
    } else if (nama === 'tujuan') {
      renderTujuan();
      aturBarBawah({
        status: 'Tujuan Pembelajaran (5 Target)',
        onKembali: function () { window.location.hash = '#beranda'; },
        onLanjut: function () { bukaMateri(0); }
      });
    }
    if (nama === 'materi') {
      renderMateri();
    } else {
      hentikanAnimasiMateri();
    }
    if (nama === 'uji') {
      if (typeof PermainanUji !== 'undefined' && PermainanUji.renderHub) {
        PermainanUji.renderHub();
      }
    } else if (typeof PermainanUji !== 'undefined' && PermainanUji.hentikan) {
      PermainanUji.hentikan();
    }
    if (nama === 'profil') {
      renderProfil();
      aturBarBawah({
        status: 'Profil Pengembang',
        onKembali: function () { window.location.hash = '#uji'; },
        labelLanjut: 'KE BERANDA &#9654;',
        onLanjut: function () { window.location.hash = '#beranda'; }
      });
    }
  }

  function buatIkonTujuan(jenis) {
    const ikonMap = {
      organ: '<svg class="tujuan-ikon-kecil" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#D7F5F2" stroke="#1F9A8E" stroke-width="2.5"/><path d="M12 10c0-2 2-3 4-3s4 1 4 3v2c3 1 5 4 5 7 0 4-3 7-8 7-4 0-7-2-8-5" fill="#FF8FAB" stroke="#2D3047" stroke-width="2" stroke-linecap="round"/></svg>',
      fungsi: '<svg class="tujuan-ikon-kecil" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#FFE2DA" stroke="#D95738" stroke-width="2.5"/><path d="M16 9v6l4 3" fill="none" stroke="#2D3047" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      jalur: '<svg class="tujuan-ikon-kecil" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#E7E4FD" stroke="#5E4EE0" stroke-width="2.5"/><path d="M9 12h10m0 0l-3-3m3 3l-3 3M23 20H13m0 0l3-3m-3 3l3 3" fill="none" stroke="#2D3047" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      proses: '<svg class="tujuan-ikon-kecil" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#FFF2C6" stroke="#D49E15" stroke-width="2.5"/><circle cx="12" cy="16" r="3" fill="#FF7A59"/><circle cx="20" cy="16" r="3" fill="#2EC4B6"/></svg>',
      sehat: '<svg class="tujuan-ikon-kecil" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#FFE2EA" stroke="#DE6888" stroke-width="2.5"/><path d="M16 23s-6-4-6-8a3.5 3.5 0 0 1 6-2.4A3.5 3.5 0 0 1 22 15c0 4-6 8-6 8z" fill="#EF476F" stroke="#2D3047" stroke-width="1.8" stroke-linejoin="round"/></svg>'
    };
    return ikonMap[jenis] || ikonMap.organ;
  }

  function getGoalsProgress() {
    try {
      const mentah = window.localStorage.getItem(KUNCI_TUJUAN);
      if (!mentah) return cadanganTujuan.slice();
      const hasil = JSON.parse(mentah);
      return Array.isArray(hasil) ? hasil : [];
    } catch (e) {
      return cadanganTujuan.slice();
    }
  }

  function simpanTujuan(daftar) {
    cadanganTujuan = daftar.slice();
    try {
      window.localStorage.setItem(KUNCI_TUJUAN, JSON.stringify(daftar));
    } catch (e) {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }
  }

  const antreanLencana = [];
  let popupLencanaAktif = false;

  function bukaPopupLencanaBerikutnya() {
    if (popupLencanaAktif || antreanLencana.length === 0) return;
    const nomorTujuan = antreanLencana.shift();
    if (typeof APP_DATA === 'undefined' || !APP_DATA.uji || !APP_DATA.uji.lencana) return;
    const info = APP_DATA.uji.lencana.find(function (l) { return l.tujuan === nomorTujuan; });
    if (!info) {
      bukaPopupLencanaBerikutnya();
      return;
    }

    popupLencanaAktif = true;
    if (typeof EfekVisual !== 'undefined' && EfekVisual.konfeti) {
      EfekVisual.konfeti();
    }

    const overlay = document.createElement('div');
    overlay.className = 'dialog-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Lencana Baru Terbuka: ' + info.nama);
    overlay.innerHTML =
      '<div class="dialog-kartu">' +
        '<img src="assets/img/lambi.svg" alt="Lambi melompat gembira" class="lambi-ikon lambi-lompat" width="88" height="88" style="margin:0 auto 10px">' +
        '<h2 style="margin-bottom:6px">Lencana Baru Terbuka!</h2>' +
        '<p class="lencana-popup-nama">' + info.nama + '</p>' +
        '<p style="color:var(--teks-lunak);margin-bottom:18px">Tujuan pembelajaran ' + nomorTujuan + ' telah tercapai!</p>' +
        '<button type="button" class="btn btn-coral btn-tutup-lencana">Hore!</button>' +
      '</div>';

    document.body.appendChild(overlay);
    const btnTutup = overlay.querySelector('.btn-tutup-lencana');
    function tutup() {
      overlay.remove();
      document.removeEventListener('keydown', onEsc);
      popupLencanaAktif = false;
      bukaPopupLencanaBerikutnya();
    }
    function onEsc(e) {
      if (e.key === 'Escape') tutup();
    }
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) tutup();
    });
    if (btnTutup) {
      btnTutup.addEventListener('click', tutup);
      btnTutup.focus();
    }
    document.addEventListener('keydown', onEsc);
  }

  function tampilkanPopupLencana(nomorTujuan) {
    antreanLencana.push(nomorTujuan);
    bukaPopupLencanaBerikutnya();
  }

  function tampilkanModalKonfirmasi(judul, pesan, onYa) {
    const overlay = document.createElement('div');
    overlay.className = 'dialog-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', judul);
    overlay.innerHTML =
      '<div class="dialog-kartu">' +
        '<h2 style="margin-bottom:8px">' + judul + '</h2>' +
        '<p style="color:var(--teks-lunak);margin-bottom:20px">' + pesan + '</p>' +
        '<div class="hasil-aksi">' +
          '<button type="button" class="btn btn-kuning btn-kecil btn-konfirmasi-batal">Batal</button>' +
          '<button type="button" class="btn btn-coral btn-kecil btn-konfirmasi-ya">Ya, Lanjutkan</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    const btnBatal = overlay.querySelector('.btn-konfirmasi-batal');
    const btnYa = overlay.querySelector('.btn-konfirmasi-ya');
    function tutup() {
      overlay.remove();
      document.removeEventListener('keydown', onEsc);
    }
    function onEsc(e) {
      if (e.key === 'Escape') tutup();
    }
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) tutup();
    });
    if (btnBatal) {
      btnBatal.addEventListener('click', tutup);
      btnBatal.focus();
    }
    if (btnYa) {
      btnYa.addEventListener('click', function () {
        tutup();
        if (typeof onYa === 'function') onYa();
      });
    }
    document.addEventListener('keydown', onEsc);
  }

  window.tampilkanModalKonfirmasi = tampilkanModalKonfirmasi;

  function hapusSemuaProgres() {
    cadanganTujuan = [];
    cadanganAsesmen = null;
    sesiAsesmen = null;
    cadanganMateri = [];
    bagianDikunjungi = [];
    bagianMateriAktif = 0;
    try {
      window.localStorage.removeItem(KUNCI_TUJUAN);
      window.localStorage.removeItem(KUNCI_MATERI);
      window.localStorage.removeItem(KUNCI_ASESMEN);
      window.localStorage.removeItem('pencernaan_skor_game');
      window.localStorage.removeItem('pencernaan_halaman_dikunjungi');
    } catch (e) {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }
    if (typeof PermainanUji !== 'undefined' && typeof PermainanUji.resetSkor === 'function') {
      PermainanUji.resetSkor();
    }
    perbaruiProgres();
    renderTujuan();
    const halamanSekarang = ambilHashValid();
    if (halamanSekarang === 'materi') renderMateri();
    if (halamanSekarang === 'uji' && typeof PermainanUji !== 'undefined' && PermainanUji.renderHub) {
      PermainanUji.renderHub();
    }
  }

  window.hapusSemuaProgres = hapusSemuaProgres;

  function markGoalDone(nomor) {
    const angka = Number(nomor);
    if (!Number.isInteger(angka) || angka < 1 || angka > 5) {
      return getGoalsProgress();
    }
    const selesai = getGoalsProgress();
    if (!selesai.includes(angka)) {
      selesai.push(angka);
      selesai.sort(function (a, b) { return a - b; });
      simpanTujuan(selesai);
      tampilkanPopupLencana(angka);
    }
    renderTujuan();
    return selesai;
  }

  function renderTujuan() {
    const wadah = document.getElementById('tujuan-daftar');
    if (!wadah || typeof APP_DATA === 'undefined' || !APP_DATA.tujuan) return;

    const pengantar = document.getElementById('tujuan-pengantar');
    const ucapan = document.getElementById('tujuan-ucapan-lambi');
    if (pengantar) pengantar.textContent = APP_DATA.tujuan.pengantar;
    if (ucapan) ucapan.textContent = APP_DATA.tujuan.ucapanLambi;

    const selesai = getGoalsProgress();
    const html = APP_DATA.tujuan.daftar.map(function (item) {
      const sudah = selesai.includes(item.nomor);
      const labelStatus = sudah ? 'Tujuan ' + item.nomor + ' tercapai' : 'Tujuan ' + item.nomor + ' belum tercapai';
      return (
        '<article class="kartu-tujuan' + (sudah ? ' selesai' : '') + '">' +
          '<div class="tujuan-nomor tujuan-nomor-' + item.warna + '" aria-hidden="true">' + item.nomor + '</div>' +
          '<div class="tujuan-isi">' +
            '<div class="tujuan-isi-atas">' +
              buatIkonTujuan(item.ikon) +
              '<h2>' + item.judul + '</h2>' +
            '</div>' +
            '<p>' + item.deskripsi + '</p>' +
          '</div>' +
          '<div class="tujuan-status" role="img" aria-label="' + labelStatus + '">' +
            '<svg class="tujuan-status-bintang" viewBox="0 0 32 32" aria-hidden="true">' +
              '<path d="M16 3l3.9 7.9 8.7 1.3-6.3 6.1 1.5 8.7-7.8-4.1-7.8 4.1 1.5-8.7-6.3-6.1 8.7-1.3z" fill="#FFC93C" stroke="#D49E15" stroke-width="2.2" stroke-linejoin="round"/>' +
            '</svg>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    wadah.innerHTML = html;
  }

  // Fungsi uji coba progres tujuan tersedia di console
  window.markGoalDone = markGoalDone;
  window.getGoalsProgress = getGoalsProgress;

  /* Asesmen Diagnostik: cek pengetahuan awal tanpa nilai, lalu sarankan materi */
  let sesiAsesmen = null;

  function muatHasilAsesmen() {
    try {
      const hasil = JSON.parse(window.localStorage.getItem(KUNCI_ASESMEN));
      return Array.isArray(hasil) && hasil.length === APP_DATA.asesmen.soal.length ? hasil : cadanganAsesmen;
    } catch (e) {
      return cadanganAsesmen;
    }
  }

  function simpanHasilAsesmen(jawaban) {
    cadanganAsesmen = jawaban.slice();
    try {
      window.localStorage.setItem(KUNCI_ASESMEN, JSON.stringify(jawaban));
    } catch (e) {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }
  }

  function bukaMateri(nomor) {
    bagianMateriAktif = nomor;
    organAktif = 0;
    if (window.location.hash === '#materi') renderMateri();
    else window.location.hash = '#materi';
  }

  function renderAsesmen() {
    const wadah = document.getElementById('asesmen-wadah');
    if (!wadah) return;
    const hasil = muatHasilAsesmen();
    if (sesiAsesmen) renderSoalAsesmen(wadah);
    else if (hasil) renderHasilAsesmen(wadah, hasil);
    else renderPembukaAsesmen(wadah);
  }

  function mulaiAsesmen() {
    sesiAsesmen = { indeks: 0, jawaban: [] };
    renderAsesmen();
  }

  function renderPembukaAsesmen(wadah) {
    const data = APP_DATA.asesmen;
    wadah.innerHTML =
      '<div class="kartu asesmen-kartu asesmen-pembuka">' +
        '<img src="assets/img/anak-aisyah-berpikir.webp" alt="Aisyah sedang berpikir" class="tokoh" width="170" height="335">' +
        '<div class="asesmen-isi">' +
          '<h1 id="judul-asesmen">' + data.judul + '</h1>' +
          '<p>' + data.pengantar + '</p>' +
          '<button type="button" id="btn-mulai-asesmen" class="btn btn-coral btn-mulai-besar">Mulai Asesmen</button>' +
        '</div>' +
        '<img src="assets/img/anak-budi-berpikir.webp" alt="Budi sedang berpikir" class="tokoh" width="170" height="370">' +
      '</div>';
    document.getElementById('btn-mulai-asesmen').addEventListener('click', mulaiAsesmen);
    aturBarBawah({
      status: 'Asesmen Diagnostik (5 Soal)',
      onKembali: function () { window.location.hash = '#tujuan'; },
      labelLanjut: 'LEWATI &#9654;',
      onLanjut: function () { bukaMateri(1); }
    });
  }

  function renderSoalAsesmen(wadah) {
    const daftarSoal = APP_DATA.asesmen.soal;
    const indeks = sesiAsesmen.indeks;
    const soal = daftarSoal[indeks];
    const warna = ['coral', 'tosca', 'kuning', 'ungu'];
    const huruf = ['A', 'B', 'C', 'D'];

    function buatPilihan(teks, kelas, tanda) {
      const dipilih = sesiAsesmen.jawaban[indeks] === teks;
      return (
        '<button type="button" class="kuis-pilihan ' + kelas + (dipilih ? ' dipilih' : '') + '" aria-pressed="' + dipilih + '" data-nilai="' + amanHtml(teks) + '">' +
          '<span class="kuis-huruf" aria-hidden="true">' + tanda + '</span><span>' + teks + '</span>' +
        '</button>'
      );
    }

    const titik = daftarSoal.map(function (s, i) {
      return '<span class="asesmen-titik' + (i < indeks ? ' lewat' : (i === indeks ? ' aktif' : '')) + '"></span>';
    }).join('');

    wadah.innerHTML =
      '<div class="kartu asesmen-kartu asesmen-soal">' +
        '<img src="assets/img/anak-' + (indeks % 2 ? 'aisyah' : 'budi') + '-berpikir.webp" alt="" class="tokoh" width="150" height="320">' +
        '<div class="asesmen-isi">' +
          '<div class="asesmen-progres" role="img" aria-label="Soal ' + (indeks + 1) + ' dari ' + daftarSoal.length + '">' + titik + '</div>' +
          '<h1 id="judul-asesmen" tabindex="-1">' + (indeks + 1) + '. ' + soal.pertanyaan + '</h1>' +
          '<div class="kuis-pilihan-grid">' +
            soal.pilihan.map(function (teks, i) { return buatPilihan(teks, 'kuis-pilihan-' + warna[i], huruf[i]); }).join('') +
            buatPilihan(APP_DATA.asesmen.pilihanBelumTahu, 'asesmen-belum-tahu', '?') +
          '</div>' +
        '</div>' +
      '</div>';

    function aturBar() {
      const terakhir = indeks === daftarSoal.length - 1;
      aturBarBawah({
        status: 'Soal ' + (indeks + 1) + ' dari ' + daftarSoal.length,
        onKembali: function () {
          if (indeks === 0) {
            sesiAsesmen = null;
          } else {
            sesiAsesmen.indeks -= 1;
          }
          renderAsesmen();
        },
        labelLanjut: terakhir ? 'LIHAT HASIL &#9654;' : 'LANJUT &#9654;',
        onLanjut: sesiAsesmen.jawaban[indeks] ? function () {
          if (terakhir) {
            simpanHasilAsesmen(sesiAsesmen.jawaban);
            sesiAsesmen = null;
          } else {
            sesiAsesmen.indeks += 1;
          }
          gulirKeAtas();
          renderMateri();
        } : null
      });
    }

    wadah.querySelectorAll('.kuis-pilihan').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sesiAsesmen.jawaban[indeks] = btn.getAttribute('data-nilai');
        wadah.querySelectorAll('.kuis-pilihan').forEach(function (b) {
          b.classList.toggle('dipilih', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        if (typeof SFX !== 'undefined') SFX.play('klik');
        aturBar();
      });
    });
    aturBar();
    document.getElementById('judul-asesmen').focus({ preventScroll: true });
  }

  function renderHasilAsesmen(wadah, jawaban) {
    const daftarSoal = APP_DATA.asesmen.soal;
    const paham = daftarSoal.map(function (s, i) { return jawaban[i] === s.jawabanBenar; });
    const jumlahPaham = paham.filter(Boolean).length;
    const pesan = jumlahPaham === daftarSoal.length
      ? 'Wah, kamu sudah tahu banyak! Yuk, perdalam lagi lewat materi.'
      : 'Terima kasih sudah mencoba! Bagian bertanda "Yuk pelajari" cocok kamu perhatikan lebih dulu.';

    const kartu = daftarSoal.map(function (s, i) {
      return (
        '<article class="asesmen-hasil-item' + (paham[i] ? ' paham' : '') + '">' +
          '<span class="asesmen-hasil-status">' + (paham[i] ? 'Sudah paham' : 'Yuk pelajari') + '</span>' +
          '<h2>' + s.topik + '</h2>' +
          '<button type="button" class="btn btn-kuning btn-kecil" data-buka-materi="' + s.bagianMateri + '" aria-label="Buka Materi ' + s.bagianMateri + ' tentang ' + s.topik + '">Materi ' + s.bagianMateri + '</button>' +
        '</article>'
      );
    }).join('');

    wadah.innerHTML =
      '<div class="kartu asesmen-kartu asesmen-hasil">' +
        '<div class="asesmen-hasil-atas">' +
          '<img src="assets/img/anak-sinta-bersorak.webp" alt="Sinta bersorak" class="tokoh" width="150" height="190">' +
          '<div>' +
            '<h1 id="judul-asesmen">Hasil Asesmen Awalmu</h1>' +
            '<p>' + pesan + '</p>' +
          '</div>' +
          '<button type="button" id="btn-ulang-asesmen" class="btn btn-ungu btn-kecil">Ulangi Asesmen</button>' +
        '</div>' +
        '<div class="asesmen-hasil-grid">' + kartu + '</div>' +
      '</div>';

    document.getElementById('btn-ulang-asesmen').addEventListener('click', mulaiAsesmen);
    wadah.querySelectorAll('[data-buka-materi]').forEach(function (btn) {
      btn.addEventListener('click', function () { bukaMateri(Number(btn.getAttribute('data-buka-materi'))); });
    });
    aturBarBawah({
      status: 'Hasil Asesmen',
      onKembali: function () { window.location.hash = '#tujuan'; },
      labelLanjut: 'KE MATERI &#9654;',
      onLanjut: function () { bukaMateri(1); }
    });
  }

  /* Pengelola Halaman Materi Pembelajaran (Tahap 4) */
  let bagianMateriAktif = 0;
  let organAktif = 0;
  let timerJalur = null;
  let timerNasi = null;
  let bagianDikunjungi = [1];

  function hentikanAnimasiMateri() {
    if (timerJalur) {
      window.clearInterval(timerJalur);
      timerJalur = null;
    }
    if (timerNasi) {
      window.clearInterval(timerNasi);
      timerNasi = null;
    }
  }

  function buatSvgOrgan(id) {
    const petaGambar = {
      mulut: { src: 'assets/img/organ-mulut.jpg', alt: 'Ilustrasi buku pelajaran organ mulut' },
      kerongkongan: { src: 'assets/img/organ-kerongkongan.jpg', alt: 'Ilustrasi buku pelajaran organ kerongkongan' },
      lambung: { src: 'assets/img/organ-lambung.jpg', alt: 'Ilustrasi buku pelajaran organ lambung' },
      'usus-halus': { src: 'assets/img/organ-usus-halus.jpg', alt: 'Ilustrasi buku pelajaran organ usus halus' },
      'usus-besar': { src: 'assets/img/organ-usus-besar.jpg', alt: 'Ilustrasi buku pelajaran organ usus besar' },
      'rektum-anus': { src: 'assets/img/organ-usus-besar.jpg', alt: 'Ilustrasi buku pelajaran rektum dan anus' },
      'organ-pembantu': { src: 'assets/img/organ-pembantu.jpg', alt: 'Ilustrasi buku pelajaran hati, kantong empedu, dan pankreas' }
    };
    const info = petaGambar[id] || petaGambar.mulut;
    return '<img class="flip-ikon-img" src="' + info.src + '" alt="' + info.alt + '" width="150" height="150" loading="lazy">';
  }

  // Tokoh yang membacakan Fakta Seru di setiap bagian materi
  const TOKOH_MATERI = ['aisyah-membaca', 'sinta-menunjuk', 'budi-detektif', 'budi-berpikir', 'sinta-makan', 'aisyah-melambai', 'budi-bersorak'];

  function buatFaktaMini(data) {
    return (
      '<aside class="materi-tokoh">' +
        '<div class="materi-fakta-mini"><strong>Fakta Seru!</strong> ' + data.faktaSeru + '</div>' +
        '<img src="assets/img/anak-' + TOKOH_MATERI[data.nomor - 1] + '.webp" alt="" class="tokoh tokoh-materi-' + data.nomor + '" width="180" height="230">' +
      '</aside>'
    );
  }

  function renderBagian1(data) {
    const poinHtml = data.mengapa.map(function (p) {
      return '<li>' + p + '</li>';
    }).join('');
    return (
      '<article class="materi-slide slide-1">' +
        '<div class="materi-slide-kepala"><h2><img src="assets/img/ornamen-pabrik.webp" alt="" class="kepala-ornamen" width="52" height="52">1. ' + data.judul + '</h2></div>' +
        '<div class="materi-isi">' +
        '<div class="bagian1-grid" style="margin:0">' +
          '<div>' +
            '<p style="margin-bottom:10px">' + data.teksUtama + '</p>' +
            '<div class="kotak-analogi" style="margin-top:8px;padding:12px 16px"><strong>Analogi Pabrik Makanan:</strong> ' + data.analogi + '</div>' +
          '</div>' +
          '<div style="text-align:center">' +
            '<img src="assets/img/ornamen-pabrik.webp" alt="Pabrik mengolah apel menjadi butiran energi" class="gambar-pabrik" width="230" height="198">' +
            '<div class="kotak-mengapa" style="padding:12px 16px;text-align:left">' +
              '<strong>Mengapa kita perlu mencerna?</strong>' +
              '<ul class="daftar-poin" style="margin-top:4px">' + poinHtml + '</ul>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '</div>' +
        buatFaktaMini(data) +
      '</article>'
    );
  }

  function renderBagian2(data) {
    const tombolOrgan = data.organHotspot.map(function (org) {
      return (
        '<button type="button" class="btn-organ-chip" style="padding:6px 12px" data-organ-id="' + org.id + '">' +
          '<span>' + org.nomor + '.</span><span>' + org.nama + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<article class="materi-slide slide-2">' +
        '<div class="materi-slide-kepala"><h2><img src="assets/img/ornamen-kaca.webp" alt="" class="kepala-ornamen" width="52" height="52">2. ' + data.judul + '</h2><span style="color:var(--teks-lunak)">Klik angka 1-7 pada gambar</span></div>' +
        '<div class="materi-isi">' +
        '<div class="peta-panggung-grid">' +
          '<div class="peta-svg-bungkus" style="padding:10px">' +
            '<div class="peta-gambar-wrap">' +
              '<img src="assets/img/sistem-pencernaan-lengkap.jpg" alt="Peta anatomi sistem pencernaan manusia" class="peta-gambar-buku" width="310" height="310" loading="lazy">' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:29%;left:61%" aria-label="1. Mulut" data-organ-id="mulut">1</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:41%;left:51%" aria-label="2. Kerongkongan" data-organ-id="kerongkongan">2</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:56%;left:57%" aria-label="3. Lambung" data-organ-id="lambung">3</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:72%;left:50%" aria-label="4. Usus Halus" data-organ-id="usus-halus">4</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:70%;left:37%" aria-label="5. Usus Besar" data-organ-id="usus-besar">5</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:82%;left:46%" aria-label="6. Rektum" data-organ-id="rektum">6</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:90%;left:53%" aria-label="7. Anus" data-organ-id="anus">7</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:12px">' +
            '<div class="peta-daftar-tombol" style="margin:0">' + tombolOrgan + '</div>' +
            '<button type="button" id="btn-lihat-jalur" class="btn btn-ungu btn-kecil" style="align-self:flex-start">Lihat Perjalanan Makanan</button>' +
            '<div id="popup-organ" class="popup-organ" style="padding:14px 18px">' +
              '<div class="popup-organ-header" style="margin-bottom:4px">' +
                '<h3 id="popup-organ-nama" style="margin:0">Pilih salah satu organ (1-7)</h3>' +
              '</div>' +
              '<p id="popup-organ-fungsi" style="margin:0">Klik nomor pada gambar atau tombol organ di atas untuk melihat fungsinya.</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '</div>' +
        buatFaktaMini(data) +
      '</article>'
    );
  }

  function pasangInteraksiBagian2(data) {
    const namaEl = document.getElementById('popup-organ-nama');
    const fungsiEl = document.getElementById('popup-organ-fungsi');
    const btnJalur = document.getElementById('btn-lihat-jalur');

    function pilihOrgan(id) {
      const info = data.organHotspot.find(function (o) { return o.id === id; });
      if (!info) return;

      document.querySelectorAll('.hotspot-organ').forEach(function (el) {
        const cocok = el.getAttribute('data-organ-id') === id;
        el.classList.toggle('nyala', cocok);
        if (cocok) {
          el.classList.remove('bergetar');
          void el.offsetWidth;
          el.classList.add('bergetar');
        }
      });

      document.querySelectorAll('.btn-organ-chip').forEach(function (btn) {
        btn.classList.toggle('aktif', btn.getAttribute('data-organ-id') === id);
      });

      if (namaEl) namaEl.textContent = info.nomor + '. ' + info.nama;
      if (fungsiEl) fungsiEl.textContent = info.fungsi;
    }

    document.querySelectorAll('[data-organ-id]').forEach(function (el) {
      el.addEventListener('click', function () {
        pilihOrgan(el.getAttribute('data-organ-id'));
      });
    });

    if (btnJalur) {
      btnJalur.addEventListener('click', function () {
        hentikanAnimasiMateri();
        let idx = 0;
        pilihOrgan(data.organHotspot[0].id);
        timerJalur = window.setInterval(function () {
          idx += 1;
          if (idx >= data.organHotspot.length) {
            hentikanAnimasiMateri();
            return;
          }
          pilihOrgan(data.organHotspot[idx].id);
        }, 1200);
      });
    }
  }

  function renderBagian3(data) {
    const daftarOrgan = data.kartuOrgan;
    const k = daftarOrgan[organAktif] || daftarOrgan[0];
    const tabHtml = daftarOrgan.map(function (org, idx) {
      return (
        '<button type="button" class="organ-tab-btn' + (idx === organAktif ? ' aktif' : '') + '" data-organ-tab="' + idx + '">' +
          (idx + 1) + '. ' + org.nama +
        '</button>'
      );
    }).join('');

    return (
      '<article class="materi-slide slide-3">' +
        '<div class="materi-slide-kepala"><h2><img src="assets/img/ornamen-buku.webp" alt="" class="kepala-ornamen" width="52" height="52">3. ' + data.judul + '</h2><span style="color:var(--teks-lunak)">Organ ' + (organAktif + 1) + ' dari ' + daftarOrgan.length + '</span></div>' +
        '<div class="materi-isi">' +
        '<div class="organ-tab-bar">' + tabHtml + '</div>' +
        '<div class="organ-tunggal-grid">' +
          '<div class="organ-foto-kotak">' +
            buatSvgOrgan(k.id) +
            '<strong style="font-size:1.35rem">' + k.nama + '</strong>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:14px">' +
            '<div class="kotak-analogi" style="margin:0;padding:16px 20px">' +
              '<h3 style="margin:0 0 6px">' + k.nama + '</h3>' +
              '<p style="margin:0"><strong>Tugasnya:</strong> ' + k.tugas + '</p>' +
            '</div>' +
            '<div class="kotak-mengapa" style="padding:14px 18px">' +
              '<p style="margin:0"><strong>Fakta Seru Organ:</strong> ' + k.faktaSeru + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '</div>' +
        buatFaktaMini(data) +
      '</article>'
    );
  }

  function pasangInteraksiBagian3() {
    document.querySelectorAll('[data-organ-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        organAktif = Number(btn.getAttribute('data-organ-tab')) || 0;
        renderMateri();
      });
    });
  }

  function renderBagian4(data) {
    const kartuMg = data.miniGame.map(function (item) {
      return (
        '<button type="button" class="mg-item" style="padding:6px 12px" draggable="true" data-mg-id="' + item.id + '" data-mg-jenis="' + item.jenis + '">' +
          item.teks +
        '</button>'
      );
    }).join('');

    return (
      '<article class="materi-slide slide-4">' +
        '<div class="materi-slide-kepala"><h2><img src="assets/img/ornamen-keranjang-mekanik.webp" alt="" class="kepala-ornamen" width="52" height="52">4. ' + data.judul + '</h2></div>' +
        '<div class="materi-isi">' +
        '<div class="mekanik-panggung-grid">' +
          '<div style="display:flex;flex-direction:column;gap:10px">' +
            '<div class="kartu-mekanik" style="padding:14px 16px">' +
              '<h3 style="margin:0 0 4px;font-size:1.15rem">' + data.mekanik.judul + '</h3>' +
              '<p style="margin:0 0 4px"><strong>Arti:</strong> ' + data.mekanik.arti + '</p>' +
              '<p style="margin:0"><strong>Contoh:</strong> ' + data.mekanik.contoh + '</p>' +
            '</div>' +
            '<div class="kartu-kimiawi" style="padding:14px 16px">' +
              '<h3 style="margin:0 0 4px;font-size:1.15rem">' + data.kimiawi.judul + '</h3>' +
              '<p style="margin:0 0 4px"><strong>Arti:</strong> ' + data.kimiawi.arti + '</p>' +
              '<p style="margin:0"><strong>Contoh:</strong> ' + data.kimiawi.contoh + '</p>' +
            '</div>' +
            '<div class="kotak-percobaan" style="margin:0;padding:10px 14px">' +
              '<strong>' + data.percobaan.judul + ':</strong> ' + data.percobaan.langkah + ' <em>(' + data.percobaan.catatan + ')</em>' +
            '</div>' +
          '</div>' +
          '<div class="minigame-kotak" style="padding:14px 16px;display:flex;flex-direction:column;justify-content:space-between">' +
            '<div>' +
              '<h3 style="margin:0 0 4px;font-size:1.15rem">Mini Game: Mekanik atau Kimiawi?</h3>' +
              '<p style="margin:0">Klik kartu lalu klik keranjang yang tepat.</p>' +
              '<div id="mg-daftar" class="minigame-kartu-daftar" style="margin:10px 0">' + kartuMg + '</div>' +
            '</div>' +
            '<div class="mg-keranjang-grid">' +
              '<button type="button" class="mg-keranjang mg-keranjang-mekanik" style="min-height:92px;padding:10px" data-target-jenis="mekanik">' +
                '<span class="mg-keranjang-judul"><img src="assets/img/ornamen-keranjang-mekanik.webp" alt="" width="56" height="50"><strong>Keranjang Mekanik</strong></span>' +
                '<div id="mg-isi-mekanik" class="mg-isi-daftar"></div>' +
              '</button>' +
              '<button type="button" class="mg-keranjang mg-keranjang-kimiawi" style="min-height:92px;padding:10px" data-target-jenis="kimiawi">' +
                '<span class="mg-keranjang-judul"><img src="assets/img/ornamen-keranjang-kimiawi.webp" alt="" width="56" height="50"><strong>Keranjang Kimiawi</strong></span>' +
                '<div id="mg-isi-kimiawi" class="mg-isi-daftar"></div>' +
              '</button>' +
            '</div>' +
            '<p id="mg-umpan-balik" class="mg-umpan-balik" style="margin:6px 0 0;min-height:24px" aria-live="polite"></p>' +
          '</div>' +
        '</div>' +
        '</div>' +
        buatFaktaMini(data) +
      '</article>'
    );
  }

  function pasangInteraksiBagian4() {
    let kartuTerpilih = null;
    const umpanBalik = document.getElementById('mg-umpan-balik');
    let benarCount = 0;

    function cekMasukkan(btnKartu, targetJenis) {
      if (!btnKartu) return;
      const jenisAsli = btnKartu.getAttribute('data-mg-jenis');
      if (jenisAsli === targetJenis) {
        const wadahIsi = document.getElementById('mg-isi-' + targetJenis);
        if (wadahIsi) {
          const chip = document.createElement('span');
          chip.className = 'mg-chip-benar';
          chip.textContent = btnKartu.textContent;
          wadahIsi.appendChild(chip);
        }
        btnKartu.remove();
        kartuTerpilih = null;
        benarCount += 1;
        if (umpanBalik) {
          umpanBalik.textContent = benarCount >= 5
            ? 'Hebat! Semua kartu sudah berada di keranjang yang tepat!'
            : 'Bagus! Pilihanmu tepat.';
        }
      } else {
        if (umpanBalik) {
          umpanBalik.textContent = 'Hampir benar, coba perhatikan lagi apakah mengubah zat atau hanya bentuknya ya!';
        }
      }
    }

    document.querySelectorAll('.mg-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.mg-item').forEach(function (b) { b.classList.remove('terpilih'); });
        btn.classList.add('terpilih');
        kartuTerpilih = btn;
      });
      btn.addEventListener('dragstart', function (e) {
        kartuTerpilih = btn;
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', btn.getAttribute('data-mg-id') || '');
        }
      });
    });

    document.querySelectorAll('.mg-keranjang').forEach(function (keranjang) {
      const target = keranjang.getAttribute('data-target-jenis');
      keranjang.addEventListener('click', function () {
        cekMasukkan(kartuTerpilih, target);
      });
      keranjang.addEventListener('dragover', function (e) {
        e.preventDefault();
      });
      keranjang.addEventListener('drop', function (e) {
        e.preventDefault();
        cekMasukkan(kartuTerpilih, target);
      });
    });
  }

  function renderBagian5(data) {
    return (
      '<article class="materi-slide slide-5">' +
        '<div class="materi-slide-kepala"><h2><img src="assets/img/ornamen-nasi.webp" alt="" class="kepala-ornamen" width="52" height="52">5. ' + data.judul + '</h2></div>' +
        '<div class="materi-isi">' +
        '<div class="nasi-grid" style="flex:1;min-height:0">' +
          '<div class="peta-svg-bungkus" style="padding:10px">' +
            '<svg viewBox="0 0 537 720" class="nasi-gambar" role="img" aria-label="Animasi perjalanan sepotong nasi">' +
              '<image href="assets/img/sistem-pencernaan-lengkap.jpg" width="537" height="720"/>' +
              '<g id="nasi-butir" class="nasi-butir" transform="translate(' + data.langkahNasi[0].x + ', ' + data.langkahNasi[0].y + ')">' +
                '<image href="assets/img/ornamen-butir.webp" x="-32" y="-42" width="64" height="85"/>' +
              '</g>' +
            '</svg>' +
          '</div>' +
          '<div>' +
            '<div class="nasi-kontrol">' +
              '<button type="button" id="btn-nasi-putar" class="btn btn-coral btn-kecil">Putar</button>' +
              '<button type="button" id="btn-nasi-jeda" class="btn btn-kuning btn-kecil">Jeda</button>' +
              '<button type="button" id="btn-nasi-ulang" class="btn btn-ungu btn-kecil">Ulang</button>' +
            '</div>' +
            '<div id="nasi-balon" class="nasi-balon">' + data.langkahNasi[0].pesan + '</div>' +
            '<p style="margin:0;color:var(--teks-lunak)">Tekan tombol Putar untuk melihat perjalanan nasi dari mulut sampai anus.</p>' +
          '</div>' +
        '</div>' +
        '</div>' +
        buatFaktaMini(data) +
      '</article>'
    );
  }

  function pasangInteraksiBagian5(data) {
    let indeks = 0;
    const butir = document.getElementById('nasi-butir');
    const balon = document.getElementById('nasi-balon');
    const btnPutar = document.getElementById('btn-nasi-putar');
    const btnJeda = document.getElementById('btn-nasi-jeda');
    const btnUlang = document.getElementById('btn-nasi-ulang');

    function perbaruiPosisi(i) {
      const langkah = data.langkahNasi[i];
      if (!langkah) return;
      if (butir) butir.setAttribute('transform', 'translate(' + langkah.x + ', ' + langkah.y + ')');
      if (balon) balon.textContent = langkah.pesan;
    }

    if (btnPutar) {
      btnPutar.addEventListener('click', function () {
        hentikanAnimasiMateri();
        timerNasi = window.setInterval(function () {
          indeks = (indeks + 1) % data.langkahNasi.length;
          perbaruiPosisi(indeks);
          if (indeks === data.langkahNasi.length - 1) {
            hentikanAnimasiMateri();
          }
        }, 1800);
      });
    }

    if (btnJeda) {
      btnJeda.addEventListener('click', hentikanAnimasiMateri);
    }

    if (btnUlang) {
      btnUlang.addEventListener('click', function () {
        hentikanAnimasiMateri();
        indeks = 0;
        perbaruiPosisi(0);
      });
    }
  }

  function renderBagian6(data) {
    const kartuHtml = data.kebiasaan.map(function (item) {
      return (
        '<div class="kartu-sehat kartu-sehat-' + item.warna + '">' +
          '<img src="assets/img/ornamen-' + item.ikon + '.webp" alt="" class="ornamen" width="76" height="76">' +
          '<h3>' + item.judul + '</h3>' +
          '<p>' + item.deskripsi + '</p>' +
        '</div>'
      );
    }).join('');

    const jajananHtml = data.jajananSehat.map(function (j) {
      return '<span><strong>' + j.nama + ':</strong> ' + j.keterangan + '</span>';
    }).join(' &bull; ');

    return (
      '<article class="materi-slide slide-6">' +
        '<div class="materi-slide-kepala"><h2><img src="assets/img/ornamen-brokoli.webp" alt="" class="kepala-ornamen" width="52" height="52">6. ' + data.judul + '</h2></div>' +
        '<div class="materi-isi">' +
        '<div class="sehat-grid-ringkas">' + kartuHtml + '</div>' +
        '<div class="kotak-jajanan" style="padding:10px 16px">' +
          '<strong>Jajanan Sehat Pilihan Lambi:</strong> ' + jajananHtml +
        '</div>' +
        '</div>' +
        buatFaktaMini(data) +
      '</article>'
    );
  }

  function renderBagian7(data) {
    const poinHtml = data.rangkuman.map(function (teks) {
      return (
        '<li class="rangkuman-item">' +
          '<img src="assets/img/ornamen-bintang.webp" alt="" width="34" height="34">' +
          '<span>' + teks + '</span>' +
        '</li>'
      );
    }).join('');

    const idVideo = typeof VIDEO_ID === 'string' ? VIDEO_ID.trim() : '';
    const videoIsi = idVideo
      ? '<iframe src="https://www.youtube.com/embed/' + encodeURIComponent(idVideo) + '" title="Video Sistem Pencernaan" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>'
      : '<div class="video-placeholder">' +
          '<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true" style="margin:0 auto 8px">' +
            '<rect x="6" y="14" width="52" height="36" rx="10" fill="#FFFFFF" stroke="#2D3047" stroke-width="3"/>' +
            '<path d="M27 24l14 8-14 8z" fill="#FF7A59" stroke="#2D3047" stroke-width="2.5" stroke-linejoin="round"/>' +
          '</svg>' +
          '<strong>Video segera hadir</strong>' +
        '</div>';

    const urlYoutube = idVideo
      ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(idVideo)
      : 'https://www.youtube.com/results?search_query=sistem+pencernaan+manusia+kelas+5+sd';

    return (
      '<article class="materi-slide slide-7">' +
        '<div class="materi-slide-kepala"><h2><img src="assets/img/ornamen-bintang.webp" alt="" class="kepala-ornamen" width="52" height="52">7. ' + data.judul + '</h2></div>' +
        '<div class="materi-isi">' +
        '<div class="rangkuman-panggung-grid">' +
          '<ul class="rangkuman-daftar">' + poinHtml + '</ul>' +
          '<div class="video-kotak" style="margin:0;padding:14px">' +
            '<h3 style="margin:0 0 8px;font-size:1.1rem">Video Pembelajaran</h3>' +
            '<div class="video-rasio">' + videoIsi + '</div>' +
            '<a href="' + urlYoutube + '" target="_blank" rel="noopener noreferrer" class="video-link-cadangan">Buka di YouTube</a>' +
          '</div>' +
        '</div>' +
        '</div>' +
        buatFaktaMini(data) +
      '</article>'
    );
  }

  function renderMateri() {
    if (typeof APP_DATA === 'undefined' || !APP_DATA.materi) return;
    hentikanAnimasiMateri();

    const daftarBagian = APP_DATA.materi.bagian;
    const dataAktif = daftarBagian[bagianMateriAktif - 1];

    bagianDikunjungi = muatMateriDibuka();
    if (bagianMateriAktif > 0 && !bagianDikunjungi.includes(bagianMateriAktif)) {
      bagianDikunjungi.push(bagianMateriAktif);
      simpanMateriDibuka(bagianDikunjungi);
    }
    perbaruiProgres();

    const stepper = document.getElementById('materi-stepper');
    const wadah = document.getElementById('materi-wadah');

    if (stepper) {
      const langkah = [{ nomor: 0, judul: APP_DATA.asesmen.judul }].concat(daftarBagian);
      stepper.innerHTML = langkah.map(function (b) {
        const kelas = b.nomor === bagianMateriAktif
          ? 'aktif'
          : ((b.nomor === 0 ? muatHasilAsesmen() : bagianDikunjungi.includes(b.nomor)) ? 'selesai' : '');
        return (
          '<button type="button" class="stepper-btn stepper-' + b.nomor + ' ' + kelas + '" data-step-nomor="' + b.nomor + '" aria-label="Bagian ' + b.nomor + ': ' + b.judul + '"' + (b.nomor === bagianMateriAktif ? ' aria-current="step"' : '') + '>' +
            b.nomor +
          '</button>'
        );
      }).join('');

      stepper.querySelectorAll('[data-step-nomor]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          bagianMateriAktif = Number(btn.getAttribute('data-step-nomor'));
          organAktif = 0;
          renderMateri();
        });
      });
    }

    if (bagianMateriAktif === 0) {
      wadah.innerHTML = '<div id="asesmen-wadah" class="asesmen-panggung"></div>';
      renderAsesmen();
      return;
    }

    if (wadah) {
      let kontenHtml = '';
      if (bagianMateriAktif === 1) kontenHtml = renderBagian1(dataAktif);
      else if (bagianMateriAktif === 2) kontenHtml = renderBagian2(dataAktif);
      else if (bagianMateriAktif === 3) kontenHtml = renderBagian3(dataAktif);
      else if (bagianMateriAktif === 4) kontenHtml = renderBagian4(dataAktif);
      else if (bagianMateriAktif === 5) kontenHtml = renderBagian5(dataAktif);
      else if (bagianMateriAktif === 6) kontenHtml = renderBagian6(dataAktif);
      else if (bagianMateriAktif === 7) kontenHtml = renderBagian7(dataAktif);

      wadah.innerHTML = kontenHtml;

      if (bagianMateriAktif === 2) pasangInteraksiBagian2(dataAktif);
      else if (bagianMateriAktif === 3) pasangInteraksiBagian3();
      else if (bagianMateriAktif === 4) pasangInteraksiBagian4();
      else if (bagianMateriAktif === 5) pasangInteraksiBagian5(dataAktif);
    }

    let teksStatus = 'Materi ' + bagianMateriAktif + ' dari 7';
    if (bagianMateriAktif === 3) {
      const org = dataAktif.kartuOrgan[organAktif];
      teksStatus = 'Organ ' + (organAktif + 1) + ' dari 7: ' + (org ? org.nama : '');
    }

    aturBarBawah({
      status: teksStatus,
      onKembali: function () {
        if (bagianMateriAktif === 3 && organAktif > 0) {
          organAktif -= 1;
          renderMateri();
        } else if (bagianMateriAktif > 1) {
          bagianMateriAktif -= 1;
          organAktif = bagianMateriAktif === 3 ? 6 : 0;
          renderMateri();
        } else {
          bukaMateri(0);
        }
      },
      labelLanjut: bagianMateriAktif === 7 ? 'MULAI UJI PEMAHAMAN &#9654;' : 'LANJUT &#9654;',
      onLanjut: function () {
        if (bagianMateriAktif === 3 && organAktif < 6) {
          organAktif += 1;
          renderMateri();
        } else if (bagianMateriAktif < 7) {
          bagianMateriAktif += 1;
          organAktif = 0;
          renderMateri();
        } else {
          window.location.hash = '#uji';
        }
      }
    });
  }

  function pasangNavigasiMateri() {
    const btnKembali = document.getElementById('btn-alur-kembali');
    const btnLanjut = document.getElementById('btn-alur-lanjut');
    const btnMulaiBeranda = document.getElementById('btn-mulai-beranda');

    if (btnKembali) {
      btnKembali.addEventListener('click', function () {
        if (typeof SFX !== 'undefined') SFX.play('klik');
        if (typeof aksiKembali === 'function') aksiKembali();
      });
    }
    if (btnLanjut) {
      btnLanjut.addEventListener('click', function () {
        if (typeof SFX !== 'undefined') SFX.play('klik');
        if (typeof aksiLanjut === 'function') aksiLanjut();
      });
    }
    if (btnMulaiBeranda) {
      btnMulaiBeranda.addEventListener('click', function () {
        window.location.hash = '#tujuan';
      });
    }
  }

  const KUNCI_PROFIL = 'pencernaan_profil_biodata';
  let cadanganProfil = null;

  function amanHtml(teks) {
    return String(teks || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function muatBiodataProfil(bawaan) {
    try {
      const mentah = window.localStorage.getItem(KUNCI_PROFIL);
      if (!mentah) return cadanganProfil ? Object.assign({}, bawaan, cadanganProfil) : bawaan;
      const hasil = JSON.parse(mentah);
      return hasil && typeof hasil === 'object' ? Object.assign({}, bawaan, hasil) : bawaan;
    } catch (e) {
      return cadanganProfil ? Object.assign({}, bawaan, cadanganProfil) : bawaan;
    }
  }

  function simpanBiodataProfil(obj) {
    cadanganProfil = Object.assign({}, obj);
    try {
      window.localStorage.setItem(KUNCI_PROFIL, JSON.stringify(obj));
    } catch (e) {
      // Abaikan jika penyimpanan lokal tidak tersedia
    }
  }

  function renderProfil() {
    const wadah = document.getElementById('profil-wadah');
    if (!wadah || typeof APP_DATA === 'undefined' || !APP_DATA.profil) return;

    const p = APP_DATA.profil;
    const biodata = muatBiodataProfil({
      nama: p.nama,
      nim: p.nim,
      prodi: p.prodi,
      kampus: p.kampus,
      dosen: p.dosen,
      tahun: p.tahun
    });

    const petunjukHtml = p.petunjuk.map(function (langkah, idx) {
      return (
        '<li class="profil-petunjuk-item">' +
          '<span class="profil-nomor">' + (idx + 1) + '</span>' +
          '<span>' + langkah + '</span>' +
        '</li>'
      );
    }).join('');

    const fotoHtml = p.foto
      ? '<img src="' + p.foto + '" alt="Foto pengembang" class="profil-foto" id="profil-foto-img" width="140" height="140">'
      : '';
    const svgHidden = p.foto ? ' hidden' : '';

    wadah.innerHTML =
      '<div class="profil-grid">' +
        '<article class="kartu profil-kartu-biodata">' +
          '<div class="profil-avatar-lingkaran" id="profil-avatar-wrap">' +
            fotoHtml +
            '<svg id="profil-avatar-svg" class="profil-avatar-svg" viewBox="0 0 120 120" width="106" height="106" aria-hidden="true"' + svgHidden + '>' +
              '<circle cx="60" cy="60" r="56" fill="#D7F5F2"/>' +
              '<circle cx="60" cy="46" r="22" fill="#FFD6B0" stroke="#2D3047" stroke-width="3.5"/>' +
              '<path d="M38 42c4-18 40-18 44 0-12-8-32-8-44 0z" fill="#2D3047"/>' +
              '<circle cx="52" cy="46" r="3" fill="#2D3047"/><circle cx="68" cy="46" r="3" fill="#2D3047"/>' +
              '<path d="M53 55c4 5 10 5 14 0" fill="none" stroke="#2D3047" stroke-width="3" stroke-linecap="round"/>' +
              '<path d="M26 106c4-22 20-32 34-32s30 10 34 32" fill="#7B6CF6" stroke="#2D3047" stroke-width="3.5" stroke-linecap="round"/>' +
            '</svg>' +
          '</div>' +
          '<div id="profil-tampil-mode">' +
            '<h2 style="margin:8px 0 10px;text-align:center;font-size:1.25rem">' + amanHtml(biodata.nama) + '</h2>' +
            '<dl class="profil-daftar-data">' +
              '<div><dt>NIM / NPM</dt><dd>' + amanHtml(biodata.nim) + '</dd></div>' +
              '<div><dt>Program Studi</dt><dd>' + amanHtml(biodata.prodi) + '</dd></div>' +
              '<div><dt>Kampus</dt><dd>' + amanHtml(biodata.kampus) + '</dd></div>' +
              '<div><dt>Dosen Pengampu</dt><dd>' + amanHtml(biodata.dosen) + '</dd></div>' +
            '</dl>' +
            '<div style="display:flex;justify-content:center;gap:10px;margin-top:10px">' +
              '<button type="button" id="btn-edit-profil" class="btn btn-ungu btn-kecil" style="padding:6px 14px">Edit Profil</button>' +
              '<button type="button" id="btn-hapus-progres" class="btn-hapus-progres" style="margin:0">Hapus Progres</button>' +
            '</div>' +
          '</div>' +
          '<form id="profil-edit-form" class="profil-edit-form" hidden>' +
            '<input id="edit-profil-nama" class="profil-input" type="text" placeholder="Nama" value="' + amanHtml(biodata.nama) + '" required>' +
            '<input id="edit-profil-nim" class="profil-input" type="text" placeholder="NIM" value="' + amanHtml(biodata.nim) + '" required>' +
            '<input id="edit-profil-prodi" class="profil-input" type="text" placeholder="Prodi" value="' + amanHtml(biodata.prodi) + '" required>' +
            '<input id="edit-profil-kampus" class="profil-input" type="text" placeholder="Kampus" value="' + amanHtml(biodata.kampus) + '" required>' +
            '<input id="edit-profil-dosen" class="profil-input" type="text" placeholder="Dosen" value="' + amanHtml(biodata.dosen) + '" required>' +
            '<input id="edit-profil-tahun" class="profil-input" type="hidden" value="' + amanHtml(biodata.tahun) + '">' +
            '<div class="profil-edit-aksi">' +
              '<button type="submit" class="btn btn-coral btn-kecil" style="padding:6px 14px">Simpan</button>' +
              '<button type="button" id="btn-batal-profil" class="btn btn-kuning btn-kecil" style="padding:6px 14px">Batal</button>' +
            '</div>' +
          '</form>' +
        '</article>' +
        '<div class="profil-kolom-kanan">' +
          '<article class="kartu">' +
            '<h2 style="font-size:1.25rem;margin-bottom:6px">Tentang Media Ini</h2>' +
            '<p style="margin:0 0 4px"><strong>Tujuan:</strong> ' + p.tentang.tujuan + '</p>' +
            '<p style="margin:0"><strong>Sasaran:</strong> ' + p.tentang.sasaran + '</p>' +
          '</article>' +
          '<article class="kartu">' +
            '<h2 style="font-size:1.25rem;margin-bottom:8px">Petunjuk Penggunaan (1 Alur)</h2>' +
            '<ol class="profil-petunjuk-daftar">' + petunjukHtml + '</ol>' +
          '</article>' +
          '<article class="kartu">' +
            '<h2 style="font-size:1.2rem;margin-bottom:4px">Ucapan Terima Kasih</h2>' +
            '<p style="margin:0">' + p.terimaKasih + '</p>' +
          '</article>' +
        '</div>' +
      '</div>';

    pasangTombolHapusProgres();

    const fotoImg = document.getElementById('profil-foto-img');
    const avatarSvg = document.getElementById('profil-avatar-svg');
    if (fotoImg && avatarSvg) {
      fotoImg.addEventListener('error', function () {
        fotoImg.hidden = true;
        avatarSvg.hidden = false;
      });
    }

    const modeTampil = document.getElementById('profil-tampil-mode');
    const formEdit = document.getElementById('profil-edit-form');
    const btnEdit = document.getElementById('btn-edit-profil');
    const btnBatal = document.getElementById('btn-batal-profil');

    if (btnEdit && modeTampil && formEdit) {
      btnEdit.addEventListener('click', function () {
        modeTampil.hidden = true;
        formEdit.hidden = false;
      });
    }
    if (btnBatal && modeTampil && formEdit) {
      btnBatal.addEventListener('click', function () {
        formEdit.hidden = true;
        modeTampil.hidden = false;
      });
    }
    if (formEdit) {
      formEdit.addEventListener('submit', function (e) {
        e.preventDefault();
        simpanBiodataProfil({
          nama: document.getElementById('edit-profil-nama').value.trim() || p.nama,
          nim: document.getElementById('edit-profil-nim').value.trim() || p.nim,
          prodi: document.getElementById('edit-profil-prodi').value.trim() || p.prodi,
          kampus: document.getElementById('edit-profil-kampus').value.trim() || p.kampus,
          dosen: document.getElementById('edit-profil-dosen').value.trim() || p.dosen,
          tahun: document.getElementById('edit-profil-tahun').value.trim() || p.tahun
        });
        renderProfil();
      });
    }
  }

  function pasangTombolMusik() {
    const btnMusik = document.getElementById('btn-musik');
    const teksMusik = document.getElementById('btn-musik-teks');
    const sliderVolume = document.getElementById('slider-volume');

    function segarkanTampilanAudio() {
      if (typeof SFX === 'undefined' || typeof SFX.getStatus !== 'function') return;
      const st = SFX.getStatus();
      const suaraNyala = st.musikAktif && !st.semuaMati;
      if (btnMusik) btnMusik.setAttribute('aria-pressed', suaraNyala ? 'true' : 'false');
      if (teksMusik) teksMusik.textContent = suaraNyala ? 'Suara: Nyala' : 'Suara: Mati';
      if (sliderVolume) sliderVolume.value = String(Math.round(st.volume * 100));
    }

    segarkanTampilanAudio();

    if (btnMusik) {
      btnMusik.addEventListener('click', function () {
        if (typeof SFX !== 'undefined') SFX.toggleMusic();
        segarkanTampilanAudio();
      });
    }

    if (sliderVolume) {
      sliderVolume.addEventListener('input', function () {
        if (typeof SFX !== 'undefined' && SFX.setVolume) {
          SFX.setVolume(Number(sliderVolume.value) / 100);
        }
      });
    }

    const btnMulaiBeranda = document.getElementById('btn-mulai-beranda');
    if (btnMulaiBeranda) {
      btnMulaiBeranda.addEventListener('click', function () {
        if (typeof SFX !== 'undefined' && SFX.startMusicOnUserAction) {
          SFX.startMusicOnUserAction();
          segarkanTampilanAudio();
        }
      });
    }

    document.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn');
      if (btn && typeof Effects !== 'undefined' && Effects.popKlik) {
        Effects.popKlik(btn);
      }
    });
  }

  function pasangTombolHapusProgres() {
    const btnHapus = document.getElementById('btn-hapus-progres');
    if (!btnHapus) return;
    btnHapus.addEventListener('click', function () {
      tampilkanModalKonfirmasi(
        'Hapus Semua Progres?',
        'Semua bintang, lencana, dan progres materi akan diulang dari awal.',
        hapusSemuaProgres
      );
    });
  }

  function inisialisasi() {
    Akun.pasang();
    fitPanggung();
    window.addEventListener('resize', fitPanggung);
    if (!window.location.hash) {
      window.location.replace('#beranda');
    }
    tampilkanHalaman(ambilHashValid());
    pasangTombolMusik();
    pasangNavigasiMateri();

    window.addEventListener('hashchange', function () {
      tampilkanHalaman(ambilHashValid());
    });
  }

  document.addEventListener('DOMContentLoaded', inisialisasi);
})();
