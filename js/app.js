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
    if (nama === 'tujuan') {
      renderTujuan();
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
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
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

  function renderBagian1(data) {
    const poinHtml = data.mengapa.map(function (p) {
      return '<li>' + p + '</li>';
    }).join('');
    return (
      '<article class="materi-kartu-utama">' +
        '<h2 class="materi-subjudul">1. ' + data.judul + '</h2>' +
        '<div class="bagian1-grid">' +
          '<div>' +
            '<p>' + data.teksUtama + '</p>' +
            '<div class="kotak-analogi"><strong>Analogi Pabrik Makanan:</strong> ' + data.analogi + '</div>' +
          '</div>' +
          '<div style="text-align:center">' +
            '<svg viewBox="0 0 280 220" width="280" height="220" aria-label="Ilustrasi pabrik pengolah makanan menjadi energi">' +
              '<rect x="24" y="56" width="232" height="130" rx="22" fill="#FFF2C6" stroke="#2D3047" stroke-width="4"/>' +
              '<rect x="52" y="24" width="34" height="36" rx="8" fill="#FF7A59" stroke="#2D3047" stroke-width="3.5"/>' +
              '<rect x="122" y="24" width="34" height="36" rx="8" fill="#2EC4B6" stroke="#2D3047" stroke-width="3.5"/>' +
              '<circle cx="90" cy="122" r="28" fill="#FF8FAB" stroke="#2D3047" stroke-width="3.5"/>' +
              '<circle cx="190" cy="122" r="28" fill="#7B6CF6" stroke="#2D3047" stroke-width="3.5"/>' +
              '<path d="M118 122h44" stroke="#2D3047" stroke-width="5" stroke-linecap="round"/>' +
              '<circle cx="90" cy="122" r="9" fill="#FFFFFF"/><circle cx="190" cy="122" r="9" fill="#FFFFFF"/>' +
            '</svg>' +
          '</div>' +
        '</div>' +
        '<div class="kotak-mengapa">' +
          '<strong>Mengapa kita perlu mencerna?</strong>' +
          '<ul class="daftar-poin">' + poinHtml + '</ul>' +
        '</div>' +
      '</article>'
    );
  }

  function renderBagian2(data) {
    const tombolOrgan = data.organHotspot.map(function (org) {
      return (
        '<button type="button" class="btn-organ-chip" data-organ-id="' + org.id + '">' +
          '<span>' + org.nomor + '.</span><span>' + org.nama + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<article class="materi-kartu-utama">' +
        '<h2 class="materi-subjudul">2. ' + data.judul + '</h2>' +
        '<p>' + data.pengantar + '</p>' +
        '<div class="peta-grid">' +
          '<div class="peta-svg-bungkus">' +
            '<div class="peta-gambar-wrap">' +
              '<img src="assets/img/sistem-pencernaan-lengkap.jpg" alt="Peta anatomi sistem pencernaan manusia" class="peta-gambar-buku" width="360" height="360" loading="lazy">' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:21%;left:50%" aria-label="1. Mulut" data-organ-id="mulut">1</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:35%;left:50%" aria-label="2. Kerongkongan" data-organ-id="kerongkongan">2</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:52%;left:58%" aria-label="3. Lambung" data-organ-id="lambung">3</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:69%;left:50%" aria-label="4. Usus Halus" data-organ-id="usus-halus">4</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:64%;left:34%" aria-label="5. Usus Besar" data-organ-id="usus-besar">5</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:81%;left:50%" aria-label="6. Rektum" data-organ-id="rektum">6</button>' +
              '<button type="button" class="hotspot-organ peta-pin" style="top:90%;left:50%" aria-label="7. Anus" data-organ-id="anus">7</button>' +
            '</div>' +
            '<button type="button" id="btn-lihat-jalur" class="btn btn-ungu btn-kecil" style="margin-top:14px">Lihat Perjalanan Makanan</button>' +
          '</div>' +
          '<div>' +
            '<div class="peta-daftar-tombol">' + tombolOrgan + '</div>' +
            '<div id="popup-organ" class="popup-organ" hidden>' +
              '<div class="popup-organ-header">' +
                '<h3 id="popup-organ-nama" style="margin:0"></h3>' +
                '<button type="button" id="btn-tutup-popup" class="btn-tutup-popup" aria-label="Tutup info organ">X</button>' +
              '</div>' +
              '<p id="popup-organ-fungsi" style="margin:0"></p>' +
            '</div>' +
          '</div>' +
        '</div>' +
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
    const kartuHtml = data.kartuOrgan.map(function (k, idx) {
      return (
        '<div class="flip-kartu" data-flip-idx="' + idx + '">' +
          '<div class="flip-kartu-depan">' +
            buatSvgOrgan(k.id) +
            '<h3 style="margin:0">' + k.nama + '</h3>' +
            '<p style="margin:0;color:var(--teks-lunak)">Klik tombol di bawah untuk melihat tugasnya.</p>' +
          '</div>' +
          '<div class="flip-kartu-belakang" hidden>' +
            '<h3 style="margin:0">' + k.nama + '</h3>' +
            '<p style="margin:0"><strong>Tugasnya:</strong> ' + k.tugas + '</p>' +
            '<p style="margin:0;color:var(--teks-lunak)"><strong>Fakta Seru:</strong> ' + k.faktaSeru + '</p>' +
          '</div>' +
          '<button type="button" class="btn btn-kuning btn-kecil btn-balik-kartu" aria-pressed="false">Balik Kartu</button>' +
        '</div>'
      );
    }).join('');

    return (
      '<article class="materi-kartu-utama">' +
        '<h2 class="materi-subjudul">3. ' + data.judul + '</h2>' +
        '<p>' + data.pengantar + '</p>' +
        '<div class="flip-grid">' + kartuHtml + '</div>' +
      '</article>'
    );
  }

  function pasangInteraksiBagian3() {
    document.querySelectorAll('.btn-balik-kartu').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const kartu = btn.closest('.flip-kartu');
        if (!kartu) return;
        const depan = kartu.querySelector('.flip-kartu-depan');
        const belakang = kartu.querySelector('.flip-kartu-belakang');
        const jadiTerbalik = !kartu.classList.contains('terbalik');
        kartu.classList.toggle('terbalik', jadiTerbalik);
        if (depan) depan.hidden = jadiTerbalik;
        if (belakang) belakang.hidden = !jadiTerbalik;
        btn.setAttribute('aria-pressed', jadiTerbalik ? 'true' : 'false');
        btn.textContent = jadiTerbalik ? 'Lihat Gambar' : 'Balik Kartu';
      });
    });
  }

  function renderBagian4(data) {
    const kartuMg = data.miniGame.map(function (item) {
      return (
        '<button type="button" class="mg-item" draggable="true" data-mg-id="' + item.id + '" data-mg-jenis="' + item.jenis + '">' +
          item.teks +
        '</button>'
      );
    }).join('');

    return (
      '<article class="materi-kartu-utama">' +
        '<h2 class="materi-subjudul">4. ' + data.judul + '</h2>' +
        '<div class="banding-grid">' +
          '<div class="kartu-mekanik">' +
            '<h3 style="margin-bottom:8px">' + data.mekanik.judul + '</h3>' +
            '<p><strong>Arti:</strong> ' + data.mekanik.arti + '</p>' +
            '<p><strong>Contoh:</strong> ' + data.mekanik.contoh + '</p>' +
            '<p style="margin:0"><strong>Ciri:</strong> ' + data.mekanik.ciri + '</p>' +
          '</div>' +
          '<div class="kartu-kimiawi">' +
            '<h3 style="margin-bottom:8px">' + data.kimiawi.judul + '</h3>' +
            '<p><strong>Arti:</strong> ' + data.kimiawi.arti + '</p>' +
            '<p><strong>Contoh:</strong> ' + data.kimiawi.contoh + '</p>' +
            '<p style="margin:0"><strong>Ciri:</strong> ' + data.kimiawi.ciri + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="kotak-percobaan">' +
          '<h3 style="margin-bottom:6px">' + data.percobaan.judul + '</h3>' +
          '<p style="margin-bottom:6px">' + data.percobaan.langkah + '</p>' +
          '<p style="margin:0;font-weight:800">' + data.percobaan.catatan + '</p>' +
        '</div>' +
        '<div class="minigame-kotak">' +
          '<h3 style="margin-bottom:6px">Mini Game: Mekanik atau Kimiawi?</h3>' +
          '<p style="margin:0">Seret kartu ke keranjang yang tepat, atau klik kartu lalu klik keranjangnya.</p>' +
          '<div id="mg-daftar" class="minigame-kartu-daftar">' + kartuMg + '</div>' +
          '<div class="mg-keranjang-grid">' +
            '<button type="button" class="mg-keranjang mg-keranjang-mekanik" data-target-jenis="mekanik">' +
              '<strong>Keranjang Mekanik</strong>' +
              '<div id="mg-isi-mekanik" class="mg-isi-daftar"></div>' +
            '</button>' +
            '<button type="button" class="mg-keranjang mg-keranjang-kimiawi" data-target-jenis="kimiawi">' +
              '<strong>Keranjang Kimiawi</strong>' +
              '<div id="mg-isi-kimiawi" class="mg-isi-daftar"></div>' +
            '</button>' +
          '</div>' +
          '<p id="mg-umpan-balik" class="mg-umpan-balik" aria-live="polite"></p>' +
        '</div>' +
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
      '<article class="materi-kartu-utama">' +
        '<h2 class="materi-subjudul">5. ' + data.judul + '</h2>' +
        '<div class="nasi-grid">' +
          '<div class="peta-svg-bungkus">' +
            '<svg viewBox="0 0 280 400" width="280" height="400" aria-label="Animasi perjalanan sepotong nasi">' +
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
            '<p style="margin:0;color:var(--teks-lunak)">Perhatikan bagaimana nasi berubah bentuk selama melewati setiap organ.</p>' +
          '</div>' +
        '</div>' +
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
          '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">' +
            '<circle cx="18" cy="18" r="16" fill="#FFFFFF" stroke="#2D3047" stroke-width="2.5"/>' +
            '<path d="M11 18l5 5 9-10" fill="none" stroke="#2BB673" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
          '<h3 style="margin:0;font-size:1.15rem">' + item.judul + '</h3>' +
          '<p style="margin:0;color:var(--teks-lunak);font-size:1rem">' + item.deskripsi + '</p>' +
        '</div>'
      );
    }).join('');

    const jajananHtml = data.jajananSehat.map(function (j) {
      return (
        '<div class="jajanan-item">' +
          '<strong>' + j.nama + '</strong>' +
          '<p style="margin:4px 0 0;font-size:0.95rem;color:var(--teks-lunak)">' + j.keterangan + '</p>' +
        '</div>'
      );
    }).join('');

    return (
      '<article class="materi-kartu-utama">' +
        '<h2 class="materi-subjudul">6. ' + data.judul + '</h2>' +
        '<div class="sehat-grid">' + kartuHtml + '</div>' +
        '<div class="kotak-jajanan">' +
          '<h3 style="margin:0">Jajanan Sehat Pilihan Lambi</h3>' +
          '<div class="jajanan-grid">' + jajananHtml + '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderBagian7(data) {
    const poinHtml = data.rangkuman.map(function (teks) {
      return (
        '<li class="rangkuman-item">' +
          '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" style="flex-shrink:0">' +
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
          '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style="margin:0 auto 10px">' +
            '<rect x="6" y="14" width="52" height="36" rx="10" fill="#FFFFFF" stroke="#2D3047" stroke-width="3"/>' +
            '<path d="M27 24l14 8-14 8z" fill="#FF7A59" stroke="#2D3047" stroke-width="2.5" stroke-linejoin="round"/>' +
          '</svg>' +
          '<strong>Video segera hadir</strong>' +
        '</div>';

    const urlYoutube = idVideo
      ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(idVideo)
      : 'https://www.youtube.com/results?search_query=sistem+pencernaan+manusia+kelas+5+sd';

    return (
      '<article class="materi-kartu-utama">' +
        '<h2 class="materi-subjudul">7. ' + data.judul + '</h2>' +
        '<ul class="rangkuman-daftar">' + poinHtml + '</ul>' +
        '<div class="video-kotak">' +
          '<h3 style="margin-bottom:10px">Video Pembelajaran</h3>' +
          '<div class="video-rasio">' + videoIsi + '</div>' +
          '<a href="' + urlYoutube + '" target="_blank" rel="noopener noreferrer" class="video-link-cadangan">Buka di YouTube</a>' +
        '</div>' +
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

    const badge = document.getElementById('materi-badge');
    const stepper = document.getElementById('materi-stepper');
    const progresFill = document.getElementById('materi-progres-fill');
    const wadah = document.getElementById('materi-wadah');
    const faktaEl = document.getElementById('materi-fakta-seru');
    const lambiEl = document.getElementById('materi-ucapan-lambi');
    const btnPrev = document.getElementById('btn-materi-prev');
    const btnNext = document.getElementById('btn-materi-next');
    const btnUji = document.getElementById('btn-materi-uji');

    if (badge) badge.textContent = 'Bagian ' + bagianMateriAktif + ' dari 7';
    if (progresFill) progresFill.style.width = Math.round((bagianMateriAktif / 7) * 100) + '%';
    if (faktaEl) faktaEl.textContent = dataAktif.faktaSeru;
    if (lambiEl) lambiEl.textContent = dataAktif.ucapanLambi;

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
      wadah.classList.remove('materi-wadah');
      void wadah.offsetWidth;
      wadah.classList.add('materi-wadah');

      if (bagianMateriAktif === 2) pasangInteraksiBagian2(dataAktif);
      else if (bagianMateriAktif === 3) pasangInteraksiBagian3();
      else if (bagianMateriAktif === 4) pasangInteraksiBagian4();
      else if (bagianMateriAktif === 5) pasangInteraksiBagian5(dataAktif);
    }

    if (btnPrev) btnPrev.disabled = bagianMateriAktif <= 1;
    if (btnNext) btnNext.style.display = bagianMateriAktif >= 7 ? 'none' : 'inline-flex';
    if (btnUji) btnUji.style.display = bagianMateriAktif === 7 ? 'inline-flex' : 'none';
  }

  function pasangNavigasiMateri() {
    const btnPrev = document.getElementById('btn-materi-prev');
    const btnNext = document.getElementById('btn-materi-next');
    if (btnPrev) {
      btnPrev.addEventListener('click', function () {
        if (bagianMateriAktif > 1) {
          bagianMateriAktif -= 1;
          renderMateri();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
    if (btnNext) {
      btnNext.addEventListener('click', function () {
        if (bagianMateriAktif < 7) {
          bagianMateriAktif += 1;
          renderMateri();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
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
      '<div class="profil-kepala">' +
        '<h1 id="judul-profil" style="margin:0">Profil Pengembang</h1>' +
        '<div class="lambi-bar">' +
          '<img src="assets/img/lambi.svg" alt="Maskot Lambi" class="lambi-ikon" width="70" height="70">' +
          '<div class="balon-ucapan">' + p.ucapanLambi + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="profil-grid">' +
        '<article class="kartu profil-kartu-biodata">' +
          '<div class="profil-avatar-lingkaran" id="profil-avatar-wrap">' +
            fotoHtml +
            '<svg id="profil-avatar-svg" class="profil-avatar-svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"' + svgHidden + '>' +
              '<circle cx="60" cy="60" r="56" fill="#D7F5F2"/>' +
              '<circle cx="60" cy="46" r="22" fill="#FFD6B0" stroke="#2D3047" stroke-width="3.5"/>' +
              '<path d="M38 42c4-18 40-18 44 0-12-8-32-8-44 0z" fill="#2D3047"/>' +
              '<circle cx="52" cy="46" r="3" fill="#2D3047"/><circle cx="68" cy="46" r="3" fill="#2D3047"/>' +
              '<path d="M53 55c4 5 10 5 14 0" fill="none" stroke="#2D3047" stroke-width="3" stroke-linecap="round"/>' +
              '<path d="M26 106c4-22 20-32 34-32s30 10 34 32" fill="#7B6CF6" stroke="#2D3047" stroke-width="3.5" stroke-linecap="round"/>' +
            '</svg>' +
          '</div>' +
          '<div id="profil-tampil-mode">' +
            '<h2 style="margin:12px 0 14px;text-align:center">' + amanHtml(biodata.nama) + '</h2>' +
            '<dl class="profil-daftar-data">' +
              '<div><dt>NIM / NPM</dt><dd>' + amanHtml(biodata.nim) + '</dd></div>' +
              '<div><dt>Program Studi</dt><dd>' + amanHtml(biodata.prodi) + '</dd></div>' +
              '<div><dt>Kampus</dt><dd>' + amanHtml(biodata.kampus) + '</dd></div>' +
              '<div><dt>Dosen Pengampu</dt><dd>' + amanHtml(biodata.dosen) + '</dd></div>' +
              '<div><dt>Tahun</dt><dd>' + amanHtml(biodata.tahun) + '</dd></div>' +
            '</dl>' +
            '<div style="text-align:center;margin-top:16px">' +
              '<button type="button" id="btn-edit-profil" class="btn btn-ungu btn-kecil">Edit Profil</button>' +
            '</div>' +
          '</div>' +
          '<form id="profil-edit-form" class="profil-edit-form" hidden>' +
            '<label for="edit-profil-nama">Nama</label>' +
            '<input id="edit-profil-nama" class="profil-input" type="text" value="' + amanHtml(biodata.nama) + '" required>' +
            '<label for="edit-profil-nim">NIM / NPM</label>' +
            '<input id="edit-profil-nim" class="profil-input" type="text" value="' + amanHtml(biodata.nim) + '" required>' +
            '<label for="edit-profil-prodi">Program Studi</label>' +
            '<input id="edit-profil-prodi" class="profil-input" type="text" value="' + amanHtml(biodata.prodi) + '" required>' +
            '<label for="edit-profil-kampus">Kampus</label>' +
            '<input id="edit-profil-kampus" class="profil-input" type="text" value="' + amanHtml(biodata.kampus) + '" required>' +
            '<label for="edit-profil-dosen">Dosen Pengampu</label>' +
            '<input id="edit-profil-dosen" class="profil-input" type="text" value="' + amanHtml(biodata.dosen) + '" required>' +
            '<label for="edit-profil-tahun">Tahun</label>' +
            '<input id="edit-profil-tahun" class="profil-input" type="text" value="' + amanHtml(biodata.tahun) + '" required>' +
            '<div class="profil-edit-aksi">' +
              '<button type="submit" class="btn btn-coral btn-kecil">Simpan</button>' +
              '<button type="button" id="btn-batal-profil" class="btn btn-kuning btn-kecil">Batal</button>' +
            '</div>' +
          '</form>' +
        '</article>' +
        '<div class="profil-kolom-kanan">' +
          '<article class="kartu">' +
            '<h2>Tentang Media Ini</h2>' +
            '<p><strong>Tujuan Media:</strong> ' + p.tentang.tujuan + '</p>' +
            '<p><strong>Sasaran:</strong> ' + p.tentang.sasaran + '</p>' +
            '<p style="margin:0"><strong>Teknologi:</strong> ' + p.tentang.teknologi + '</p>' +
          '</article>' +
          '<article class="kartu">' +
            '<h2>Petunjuk Penggunaan</h2>' +
            '<ol class="profil-petunjuk-daftar">' + petunjukHtml + '</ol>' +
          '</article>' +
          '<article class="kartu">' +
            '<h2>Ucapan Terima Kasih &amp; Sumber Gambar</h2>' +
            '<p style="margin:0">' + p.terimaKasih + '</p>' +
          '</article>' +
        '</div>' +
      '</div>' +
      '<div class="tujuan-aksi" style="margin-top:24px">' +
        '<a href="#beranda" class="btn btn-kuning btn-kecil">Kembali ke Beranda</a>' +
        '<a href="#uji" class="btn btn-coral">Ke Uji Pemahaman</a>' +
      '</div>';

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
    if (!window.location.hash) {
      window.location.replace('#beranda');
    }
    tampilkanHalaman(ambilHashValid());
    pasangTombolMusik();
    pasangNavigasiMateri();
    pasangTombolHapusProgres();

    window.addEventListener('hashchange', function () {
      tampilkanHalaman(ambilHashValid());
    });
  }

  document.addEventListener('DOMContentLoaded', inisialisasi);
})();
