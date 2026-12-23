/* Router hash, status navigasi, dan progres belajar */
(function () {
  const DAFTAR_HALAMAN = ['beranda', 'tujuan', 'materi', 'uji', 'profil'];
  const KUNCI_TUJUAN = 'pencernaan_tujuan_selesai';
  const KUNCI_MATERI = 'pencernaan_materi_dibuka';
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
    return DAFTAR_HALAMAN.includes(hash) ? hash : 'beranda';
  }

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
  }

  window.perbaruiProgresHeader = perbaruiProgres;

  function fitPanggung() {
    const panggung = document.getElementById('panggung');
    if (!panggung) return;
    const skala = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    panggung.style.transform = 'translate(-50%, -50%) scale(' + skala + ')';
  }

  let aksiKembali = null;
  let aksiLanjut = null;

  function aturBarBawah(opsi) {
    const bar = document.getElementById('panggung-bawah');
    const btnKembali = document.getElementById('btn-alur-kembali');
    const pill = document.getElementById('panggung-status-pill');
    const btnLanjut = document.getElementById('btn-alur-lanjut');
    if (!bar) return;

    bar.style.display = opsi.sembunyi ? 'none' : 'flex';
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

    perbaruiProgres(nama);
    if (nama === 'beranda') {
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
        onLanjut: function () {
          bagianMateriAktif = 1;
          organAktif = 0;
          window.location.hash = '#materi';
        }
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
    cadanganMateri = [];
    bagianDikunjungi = [];
    bagianMateriAktif = 1;
    try {
      window.localStorage.removeItem(KUNCI_TUJUAN);
      window.localStorage.removeItem(KUNCI_MATERI);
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

  /* Pengelola Halaman Materi Pembelajaran (Tahap 4) */
  let bagianMateriAktif = 1;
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

  function catatProgresTujuanDariBagian(nomor) {
    if (nomor === 2 || nomor === 3) {
      markGoalDone(1);
      markGoalDone(2);
    } else if (nomor === 4) {
      markGoalDone(4);
    } else if (nomor === 5) {
      markGoalDone(3);
    } else if (nomor === 6) {
      markGoalDone(5);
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

  function buatFaktaMini(teks) {
    return (
      '<div class="materi-fakta-mini">' +
        '<span><strong>Fakta Seru:</strong> ' + teks + '</span>' +
      '</div>'
    );
  }

  function renderBagian1(data) {
    const poinHtml = data.mengapa.map(function (p) {
      return '<li>' + p + '</li>';
    }).join('');
    return (
      '<article class="materi-slide">' +
        '<div class="materi-slide-kepala"><h2>1. ' + data.judul + '</h2></div>' +
        '<div class="bagian1-grid" style="margin:0">' +
          '<div>' +
            '<p style="font-size:1.05rem;margin-bottom:10px">' + data.teksUtama + '</p>' +
            '<div class="kotak-analogi" style="margin-top:8px;padding:12px 16px;font-size:0.98rem"><strong>Analogi Pabrik Makanan:</strong> ' + data.analogi + '</div>' +
          '</div>' +
          '<div style="text-align:center">' +
            '<svg viewBox="0 0 280 200" width="240" height="170" style="margin:0 auto 10px" aria-label="Ilustrasi pabrik pengolah makanan menjadi energi">' +
              '<rect x="24" y="46" width="232" height="124" rx="22" fill="#FFF2C6" stroke="#2D3047" stroke-width="4"/>' +
              '<rect x="52" y="16" width="34" height="34" rx="8" fill="#FF7A59" stroke="#2D3047" stroke-width="3.5"/>' +
              '<rect x="122" y="16" width="34" height="34" rx="8" fill="#2EC4B6" stroke="#2D3047" stroke-width="3.5"/>' +
              '<circle cx="90" cy="108" r="26" fill="#FF8FAB" stroke="#2D3047" stroke-width="3.5"/>' +
              '<circle cx="190" cy="108" r="26" fill="#7B6CF6" stroke="#2D3047" stroke-width="3.5"/>' +
              '<path d="M116 108h48" stroke="#2D3047" stroke-width="5" stroke-linecap="round"/>' +
              '<circle cx="90" cy="108" r="9" fill="#FFFFFF"/><circle cx="190" cy="108" r="9" fill="#FFFFFF"/>' +
            '</svg>' +
            '<div class="kotak-mengapa" style="padding:12px 16px;text-align:left;font-size:0.96rem">' +
              '<strong>Mengapa kita perlu mencerna?</strong>' +
              '<ul class="daftar-poin" style="margin-top:4px">' + poinHtml + '</ul>' +
            '</div>' +
          '</div>' +
        '</div>' +
        buatFaktaMini(data.faktaSeru) +
      '</article>'
    );
  }

  function renderBagian2(data) {
    const tombolOrgan = data.organHotspot.map(function (org) {
      return (
        '<button type="button" class="btn-organ-chip" style="min-height:40px;padding:6px 12px;font-size:0.9rem" data-organ-id="' + org.id + '">' +
          '<span>' + org.nomor + '.</span><span>' + org.nama + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<article class="materi-slide">' +
        '<div class="materi-slide-kepala"><h2>2. ' + data.judul + '</h2><span style="font-size:0.95rem;color:var(--teks-lunak)">Klik angka 1-7 pada gambar</span></div>' +
        '<div class="peta-panggung-grid">' +
          '<div class="peta-svg-bungkus" style="padding:10px">' +
            '<div class="peta-gambar-wrap">' +
              '<img src="assets/img/sistem-pencernaan-lengkap.jpg" alt="Peta anatomi sistem pencernaan manusia" class="peta-gambar-buku" width="310" height="310" loading="lazy">' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:21%;left:50%" aria-label="1. Mulut" data-organ-id="mulut">1</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:35%;left:50%" aria-label="2. Kerongkongan" data-organ-id="kerongkongan">2</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:52%;left:58%" aria-label="3. Lambung" data-organ-id="lambung">3</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:69%;left:50%" aria-label="4. Usus Halus" data-organ-id="usus-halus">4</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:64%;left:34%" aria-label="5. Usus Besar" data-organ-id="usus-besar">5</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:81%;left:50%" aria-label="6. Rektum" data-organ-id="rektum">6</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:90%;left:50%" aria-label="7. Anus" data-organ-id="anus">7</button>' +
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
        buatFaktaMini(data.faktaSeru) +
      '</article>'
    );
  }

  function pasangInteraksiBagian2(data) {
    const popup = document.getElementById('popup-organ');
    const namaEl = document.getElementById('popup-organ-nama');
    const fungsiEl = document.getElementById('popup-organ-fungsi');
    const btnTutup = document.getElementById('btn-tutup-popup');
    const btnJalur = document.getElementById('btn-lihat-jalur');
    const garisJalur = document.getElementById('peta-jalur-garis');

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
      if (popup) popup.hidden = false;
    }

    document.querySelectorAll('[data-organ-id]').forEach(function (el) {
      el.addEventListener('click', function () {
        pilihOrgan(el.getAttribute('data-organ-id'));
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pilihOrgan(el.getAttribute('data-organ-id'));
        }
      });
    });

    if (btnTutup && popup) {
      btnTutup.addEventListener('click', function () {
        popup.hidden = true;
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && popup && !popup.hidden) {
        popup.hidden = true;
      }
    });

    if (btnJalur) {
      btnJalur.addEventListener('click', function () {
        hentikanAnimasiMateri();
        if (garisJalur) garisJalur.classList.add('aktif');
        let idx = 0;
        pilihOrgan(data.organHotspot[0].id);
        timerJalur = window.setInterval(function () {
          idx += 1;
          if (idx >= data.organHotspot.length) {
            hentikanAnimasiMateri();
            if (garisJalur) garisJalur.classList.remove('aktif');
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
      '<article class="materi-slide">' +
        '<div class="materi-slide-kepala"><h2>3. ' + data.judul + '</h2><span style="font-size:0.95rem;color:var(--teks-lunak)">Organ ' + (organAktif + 1) + ' dari ' + daftarOrgan.length + '</span></div>' +
        '<div class="organ-tab-bar">' + tabHtml + '</div>' +
        '<div class="organ-tunggal-grid">' +
          '<div class="organ-foto-kotak">' +
            buatSvgOrgan(k.id) +
            '<strong style="font-size:1.35rem">' + k.nama + '</strong>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:14px">' +
            '<div class="kotak-analogi" style="margin:0;padding:16px 20px">' +
              '<h3 style="margin:0 0 6px">' + k.nama + '</h3>' +
              '<p style="margin:0;font-size:1.08rem"><strong>Tugasnya:</strong> ' + k.tugas + '</p>' +
            '</div>' +
            '<div class="kotak-mengapa" style="padding:14px 18px">' +
              '<p style="margin:0;font-size:1rem"><strong>Fakta Seru Organ:</strong> ' + k.faktaSeru + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        buatFaktaMini(data.faktaSeru) +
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
        '<button type="button" class="mg-item" style="min-height:40px;padding:6px 12px;font-size:0.92rem" draggable="true" data-mg-id="' + item.id + '" data-mg-jenis="' + item.jenis + '">' +
          item.teks +
        '</button>'
      );
    }).join('');

    return (
      '<article class="materi-slide">' +
        '<div class="materi-slide-kepala"><h2>4. ' + data.judul + '</h2></div>' +
        '<div class="mekanik-panggung-grid">' +
          '<div style="display:flex;flex-direction:column;gap:10px">' +
            '<div class="kartu-mekanik" style="padding:14px 16px;font-size:0.95rem">' +
              '<h3 style="margin:0 0 4px;font-size:1.15rem">' + data.mekanik.judul + '</h3>' +
              '<p style="margin:0 0 4px"><strong>Arti:</strong> ' + data.mekanik.arti + '</p>' +
              '<p style="margin:0"><strong>Contoh:</strong> ' + data.mekanik.contoh + '</p>' +
            '</div>' +
            '<div class="kartu-kimiawi" style="padding:14px 16px;font-size:0.95rem">' +
              '<h3 style="margin:0 0 4px;font-size:1.15rem">' + data.kimiawi.judul + '</h3>' +
              '<p style="margin:0 0 4px"><strong>Arti:</strong> ' + data.kimiawi.arti + '</p>' +
              '<p style="margin:0"><strong>Contoh:</strong> ' + data.kimiawi.contoh + '</p>' +
            '</div>' +
            '<div class="kotak-percobaan" style="margin:0;padding:10px 14px;font-size:0.9rem">' +
              '<strong>' + data.percobaan.judul + ':</strong> ' + data.percobaan.langkah + ' <em>(' + data.percobaan.catatan + ')</em>' +
            '</div>' +
          '</div>' +
          '<div class="minigame-kotak" style="padding:14px 16px;display:flex;flex-direction:column;justify-content:space-between">' +
            '<div>' +
              '<h3 style="margin:0 0 4px;font-size:1.15rem">Mini Game: Mekanik atau Kimiawi?</h3>' +
              '<p style="margin:0;font-size:0.92rem">Klik kartu lalu klik keranjang yang tepat.</p>' +
              '<div id="mg-daftar" class="minigame-kartu-daftar" style="margin:10px 0">' + kartuMg + '</div>' +
            '</div>' +
            '<div class="mg-keranjang-grid">' +
              '<button type="button" class="mg-keranjang mg-keranjang-mekanik" style="min-height:92px;padding:10px" data-target-jenis="mekanik">' +
                '<strong>Keranjang Mekanik</strong>' +
                '<div id="mg-isi-mekanik" class="mg-isi-daftar"></div>' +
              '</button>' +
              '<button type="button" class="mg-keranjang mg-keranjang-kimiawi" style="min-height:92px;padding:10px" data-target-jenis="kimiawi">' +
                '<strong>Keranjang Kimiawi</strong>' +
                '<div id="mg-isi-kimiawi" class="mg-isi-daftar"></div>' +
              '</button>' +
            '</div>' +
            '<p id="mg-umpan-balik" class="mg-umpan-balik" style="margin:6px 0 0;min-height:24px;font-size:0.95rem" aria-live="polite"></p>' +
          '</div>' +
        '</div>' +
        buatFaktaMini(data.faktaSeru) +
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
      '<article class="materi-slide">' +
        '<div class="materi-slide-kepala"><h2>5. ' + data.judul + '</h2></div>' +
        '<div class="nasi-grid" style="flex:1;min-height:0">' +
          '<div class="peta-svg-bungkus" style="padding:10px">' +
            '<svg viewBox="0 0 280 390" width="240" height="334" style="margin:0 auto" aria-label="Animasi perjalanan sepotong nasi">' +
              '<path d="M90 124c0-14 12-24 26-24h48c14 0 26 10 26 24l12 194c1 14-10 26-24 26H102c-14 0-25-12-24-26l12-194z" fill="#FFFFFF" stroke="#2D3047" stroke-width="4"/>' +
              '<circle cx="140" cy="60" r="40" fill="#FFD6B0" stroke="#2D3047" stroke-width="4"/>' +
              '<path d="M140 74v68c0 24 24 30 24 52s-36 30-36 58c0 22 26 22 26 44 0 18-14 26-14 70" fill="none" stroke="#2EC4B6" stroke-width="10" stroke-linecap="round" opacity="0.35"/>' +
              '<g id="nasi-butir" class="nasi-butir" transform="translate(140, 74)">' +
                '<ellipse cx="0" cy="0" rx="11" ry="15" fill="#FFFFFF" stroke="#2D3047" stroke-width="3"/>' +
                '<circle cx="-3" cy="-3" r="2" fill="#2D3047"/><circle cx="3" cy="-3" r="2" fill="#2D3047"/>' +
                '<path d="M-3 3c2 3 4 3 6 0" fill="none" stroke="#2D3047" stroke-width="2" stroke-linecap="round"/>' +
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
        buatFaktaMini(data.faktaSeru) +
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
          '<h3 style="margin:0">' + item.judul + '</h3>' +
          '<p style="margin:0;color:var(--teks-lunak)">' + item.deskripsi + '</p>' +
        '</div>'
      );
    }).join('');

    const jajananHtml = data.jajananSehat.map(function (j) {
      return '<span><strong>' + j.nama + ':</strong> ' + j.keterangan + '</span>';
    }).join(' &bull; ');

    return (
      '<article class="materi-slide">' +
        '<div class="materi-slide-kepala"><h2>6. ' + data.judul + '</h2></div>' +
        '<div class="sehat-grid-ringkas">' + kartuHtml + '</div>' +
        '<div class="kotak-jajanan" style="padding:10px 16px;font-size:0.94rem">' +
          '<strong>Jajanan Sehat Pilihan Lambi:</strong> ' + jajananHtml +
        '</div>' +
        buatFaktaMini(data.faktaSeru) +
      '</article>'
    );
  }

  function renderBagian7(data) {
    const poinHtml = data.rangkuman.map(function (teks) {
      return (
        '<li class="rangkuman-item">' +
          '<svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true" style="flex-shrink:0">' +
            '<circle cx="14" cy="14" r="12" fill="#2BB673"/>' +
            '<path d="M9 14l3.5 3.5 6.5-7" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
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
      '<article class="materi-slide">' +
        '<div class="materi-slide-kepala"><h2>7. ' + data.judul + '</h2></div>' +
        '<div class="rangkuman-panggung-grid">' +
          '<ul class="rangkuman-daftar">' + poinHtml + '</ul>' +
          '<div class="video-kotak" style="margin:0;padding:14px">' +
            '<h3 style="margin:0 0 8px;font-size:1.1rem">Video Pembelajaran</h3>' +
            '<div class="video-rasio">' + videoIsi + '</div>' +
            '<a href="' + urlYoutube + '" target="_blank" rel="noopener noreferrer" class="video-link-cadangan" style="font-size:0.92rem">Buka di YouTube</a>' +
          '</div>' +
        '</div>' +
        buatFaktaMini(data.faktaSeru) +
      '</article>'
    );
  }

  function renderMateri() {
    if (typeof APP_DATA === 'undefined' || !APP_DATA.materi) return;
    hentikanAnimasiMateri();

    const daftarBagian = APP_DATA.materi.bagian;
    const dataAktif = daftarBagian[bagianMateriAktif - 1];
    if (!dataAktif) return;

    bagianDikunjungi = muatMateriDibuka();
    if (!bagianDikunjungi.includes(bagianMateriAktif)) {
      bagianDikunjungi.push(bagianMateriAktif);
      simpanMateriDibuka(bagianDikunjungi);
    }
    perbaruiProgres();
    catatProgresTujuanDariBagian(bagianMateriAktif);

    const stepper = document.getElementById('materi-stepper');
    const wadah = document.getElementById('materi-wadah');

    if (stepper) {
      stepper.innerHTML = daftarBagian.map(function (b) {
        const kelas = b.nomor === bagianMateriAktif
          ? 'aktif'
          : (bagianDikunjungi.includes(b.nomor) ? 'selesai' : '');
        return (
          '<button type="button" class="stepper-btn ' + kelas + '" data-step-nomor="' + b.nomor + '" aria-label="Bagian ' + b.nomor + ': ' + b.judul + '"' + (b.nomor === bagianMateriAktif ? ' aria-current="step"' : '') + '>' +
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
          window.location.hash = '#tujuan';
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
        if (typeof SFX !== 'undefined' && SFX.startMusicOnUserAction) {
          SFX.startMusicOnUserAction();
        }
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
            '<dl class="profil-daftar-data" style="font-size:0.92rem">' +
              '<div><dt>NIM / NPM</dt><dd>' + amanHtml(biodata.nim) + '</dd></div>' +
              '<div><dt>Program Studi</dt><dd>' + amanHtml(biodata.prodi) + '</dd></div>' +
              '<div><dt>Kampus</dt><dd>' + amanHtml(biodata.kampus) + '</dd></div>' +
              '<div><dt>Dosen Pengampu</dt><dd>' + amanHtml(biodata.dosen) + '</dd></div>' +
            '</dl>' +
            '<div style="display:flex;justify-content:center;gap:10px;margin-top:10px">' +
              '<button type="button" id="btn-edit-profil" class="btn btn-ungu btn-kecil" style="min-height:40px;padding:6px 14px;font-size:0.92rem">Edit Profil</button>' +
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
              '<button type="submit" class="btn btn-coral btn-kecil" style="min-height:40px;padding:6px 14px;font-size:0.92rem">Simpan</button>' +
              '<button type="button" id="btn-batal-profil" class="btn btn-kuning btn-kecil" style="min-height:40px;padding:6px 14px;font-size:0.92rem">Batal</button>' +
            '</div>' +
          '</form>' +
        '</article>' +
        '<div class="profil-kolom-kanan">' +
          '<article class="kartu" style="font-size:0.95rem">' +
            '<h2 style="font-size:1.25rem;margin-bottom:6px">Tentang Media Ini</h2>' +
            '<p style="margin:0 0 4px"><strong>Tujuan:</strong> ' + p.tentang.tujuan + '</p>' +
            '<p style="margin:0"><strong>Sasaran:</strong> ' + p.tentang.sasaran + '</p>' +
          '</article>' +
          '<article class="kartu">' +
            '<h2 style="font-size:1.25rem;margin-bottom:8px">Petunjuk Penggunaan (1 Alur)</h2>' +
            '<ol class="profil-petunjuk-daftar">' + petunjukHtml + '</ol>' +
          '</article>' +
          '<article class="kartu" style="font-size:0.92rem">' +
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

    const btnMulaiBeranda = document.querySelector('#page-beranda a[href="#tujuan"]');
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
