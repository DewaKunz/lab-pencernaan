/* Pengelola Menu Game dan modul permainan Uji Pemahaman */
const PermainanUji = (function () {
  const KUNCI_SKOR = 'pencernaan_skor_game';
  let cadanganSkor = {};
  let gameAktif = null;

  function muatSemuaSkor() {
    try {
      const mentah = window.localStorage.getItem(KUNCI_SKOR);
      if (!mentah) return Object.assign({}, cadanganSkor);
      const hasil = JSON.parse(mentah);
      return hasil && typeof hasil === 'object' ? hasil : {};
    } catch (e) {
      return Object.assign({}, cadanganSkor);
    }
  }

  function simpanSkor(idGame, skorBaru, bintangBaru) {
    const semua = muatSemuaSkor();
    const lama = semua[idGame] || { skor: 0, bintang: 0, dimainkan: false };
    semua[idGame] = {
      skor: Math.max(lama.skor || 0, skorBaru),
      bintang: Math.max(lama.bintang || 0, bintangBaru),
      dimainkan: true
    };
    cadanganSkor = semua;
    try {
      window.localStorage.setItem(KUNCI_SKOR, JSON.stringify(semua));
    } catch (e) {
      // Abaikan jika penyimpanan lokal tidak tersedia
    }
    if (typeof window.perbaruiProgresHeader === 'function') {
      window.perbaruiProgresHeader();
    }
  }

  function hitungDimainkan() {
    const semua = muatSemuaSkor();
    return Object.keys(semua).filter(function (k) {
      return semua[k] && semua[k].dimainkan;
    }).length;
  }

  function resetSkor() {
    cadanganSkor = {};
  }

  function acakArray(daftar) {
    const salinan = daftar.slice();
    for (let i = salinan.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = salinan[i];
      salinan[i] = salinan[j];
      salinan[j] = temp;
    }
    return salinan;
  }

  function buatDeretBintangSvg(jumlah, ukuran) {
    const size = ukuran || 24;
    let html = '';
    for (let i = 1; i <= 3; i += 1) {
      const isi = i <= jumlah ? '#FFC93C' : '#E6DCC2';
      const garis = i <= jumlah ? '#D49E15' : '#C8BCA0';
      html +=
        '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" aria-hidden="true">' +
          '<path d="M16 3l3.9 7.9 8.7 1.3-6.3 6.1 1.5 8.7-7.8-4.1-7.8 4.1 1.5-8.7-6.3-6.1 8.7-1.3z" fill="' + isi + '" stroke="' + garis + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '</svg>';
    }
    return html;
  }

  function buatIkonGame(id, terkunci) {
    if (terkunci) {
      return (
        '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">' +
          '<rect x="8" y="16" width="20" height="15" rx="4" fill="#E6DCC2" stroke="#2D3047" stroke-width="2.5"/>' +
          '<path d="M12 16v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#2D3047" stroke-width="2.5" stroke-linecap="round"/>' +
        '</svg>'
      );
    }
    if (id === 'kuis-pintar') {
      return (
        '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">' +
          '<circle cx="18" cy="18" r="15" fill="#FFE2DA" stroke="#D95738" stroke-width="2.5"/>' +
          '<path d="M14 14a4 4 0 1 1 6 3.5c-1.5.9-2 1.7-2 3.5" fill="none" stroke="#2D3047" stroke-width="2.8" stroke-linecap="round"/>' +
          '<circle cx="18" cy="26" r="1.8" fill="#2D3047"/>' +
        '</svg>'
      );
    }
    if (id === 'benar-salah') {
      return (
        '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">' +
          '<circle cx="18" cy="18" r="15" fill="#D7F5F2" stroke="#1F9A8E" stroke-width="2.5"/>' +
          '<path d="M11 18l5 5 9-10" fill="none" stroke="#2BB673" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>'
      );
    }
    if (id === 'cocokkan-organ') {
      return (
        '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">' +
          '<circle cx="18" cy="18" r="15" fill="#E7E4FD" stroke="#5E4EE0" stroke-width="2.5"/>' +
          '<circle cx="12" cy="14" r="3" fill="#5E4EE0"/><circle cx="24" cy="22" r="3" fill="#FF7A59"/>' +
          '<path d="M14.5 15.5l7 5" stroke="#2D3047" stroke-width="2.5" stroke-linecap="round"/>' +
        '</svg>'
      );
    }
    if (id === 'susun-jalur') {
      return (
        '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">' +
          '<circle cx="18" cy="18" r="15" fill="#FFF2C6" stroke="#D49E15" stroke-width="2.5"/>' +
          '<path d="M10 13h16M10 18h16M10 23h16" stroke="#2D3047" stroke-width="2.6" stroke-linecap="round"/>' +
        '</svg>'
      );
    }
    if (id === 'siapa-aku') {
      return (
        '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">' +
          '<circle cx="18" cy="18" r="15" fill="#FFE2EA" stroke="#DE6888" stroke-width="2.5"/>' +
          '<circle cx="16" cy="16" r="6" fill="#FFFFFF" stroke="#2D3047" stroke-width="2.4"/>' +
          '<path d="M21 21l5 5" stroke="#2D3047" stroke-width="2.8" stroke-linecap="round"/>' +
        '</svg>'
      );
    }
    return (
      '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">' +
        '<circle cx="18" cy="18" r="15" fill="#D7F5F2" stroke="#1F9A8E" stroke-width="2.5"/>' +
        '<circle cx="18" cy="19" r="7" fill="#EF476F" stroke="#2D3047" stroke-width="2"/>' +
        '<path d="M18 12c2-3 5-3 6 0" fill="none" stroke="#2BB673" stroke-width="2.5" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function buatSvgOrganKecil(idOrgan) {
    const peta = {
      mulut: '<img class="siapa-organ-img" src="assets/img/organ-mulut.jpg" alt="Organ mulut" width="64" height="64" loading="lazy">',
      kerongkongan: '<img class="siapa-organ-img" src="assets/img/organ-kerongkongan.jpg" alt="Organ kerongkongan" width="64" height="64" loading="lazy">',
      lambung: '<img class="siapa-organ-img" src="assets/img/organ-lambung.jpg" alt="Organ lambung" width="64" height="64" loading="lazy">',
      'usus-halus': '<img class="siapa-organ-img" src="assets/img/organ-usus-halus.jpg" alt="Organ usus halus" width="64" height="64" loading="lazy">',
      'usus-besar': '<img class="siapa-organ-img" src="assets/img/organ-usus-besar.jpg" alt="Organ usus besar" width="64" height="64" loading="lazy">'
    };
    return peta[idOrgan] || peta.mulut;
  }

  function buatSvgMisiSehat(ikon) {
    const peta = {
      apel: '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="34" r="18" fill="#EF476F" stroke="#2D3047" stroke-width="3"/><path d="M31 15c7-5 15-3 17 3-7 3-13 2-17-3z" fill="#2BB673" stroke="#2D3047" stroke-width="2.5"/></svg>',
      brokoli: '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><path d="M25 32h10l-2 19h-6l-2-19z" fill="#2EC4B6" stroke="#2D3047" stroke-width="3"/><circle cx="22" cy="24" r="9" fill="#2BB673" stroke="#2D3047" stroke-width="3"/><circle cx="38" cy="24" r="9" fill="#2BB673" stroke="#2D3047" stroke-width="3"/><circle cx="30" cy="18" r="10" fill="#2BB673" stroke="#2D3047" stroke-width="3"/></svg>',
      air: '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 10c10 14 15 22 15 30a15 15 0 0 1-30 0c0-8 5-16 15-30z" fill="#2EC4B6" stroke="#2D3047" stroke-width="3"/></svg>',
      nasi: '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><path d="M12 30h36c0 12-8 18-18 18s-18-6-18-18z" fill="#FF7A59" stroke="#2D3047" stroke-width="3"/><path d="M14 30c4-10 28-10 32 0z" fill="#FFFFFF" stroke="#2D3047" stroke-width="3"/></svg>',
      'cuci-tangan': '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="20" fill="#D7F5F2" stroke="#1F9A8E" stroke-width="3"/><circle cx="22" cy="24" r="5" fill="#FFFFFF" stroke="#2D3047" stroke-width="2"/><circle cx="35" cy="22" r="4" fill="#FFFFFF" stroke="#2D3047" stroke-width="2"/><path d="M18 38c6-4 18-4 24 0" fill="none" stroke="#2D3047" stroke-width="3" stroke-linecap="round"/></svg>',
      kunyah: '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="20" fill="#FFE2DA" stroke="#D95738" stroke-width="3"/><path d="M18 28c4 12 20 12 24 0z" fill="#FFFFFF" stroke="#2D3047" stroke-width="2.5"/></svg>',
      permen: '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="13" fill="#FF8FAB" stroke="#2D3047" stroke-width="3"/><path d="M10 24l7 6-7 6zM50 24l-7 6 7 6z" fill="#FFC93C" stroke="#2D3047" stroke-width="2.5"/></svg>',
      gorengan: '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="34" rx="20" ry="12" fill="#FFC93C" stroke="#2D3047" stroke-width="3"/><circle cx="24" cy="32" r="3" fill="#D95738"/><circle cx="34" cy="35" r="3" fill="#D95738"/></svg>',
      terburu: '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="19" fill="#FFF2C6" stroke="#2D3047" stroke-width="3"/><path d="M30 18v12l8 5" fill="none" stroke="#EF476F" stroke-width="3.5" stroke-linecap="round"/></svg>',
      pedas: '<svg width="56" height="56" viewBox="0 0 60 60" aria-hidden="true"><path d="M20 20c10 0 22 10 22 24-10-4-20-12-22-24z" fill="#EF476F" stroke="#2D3047" stroke-width="3"/><path d="M18 16l4 4" stroke="#2BB673" stroke-width="3" stroke-linecap="round"/></svg>'
    };
    return peta[ikon] || peta.apel;
  }

  /* Helper Pointer Events agar drag jalan di sentuhan HP maupun mouse laptop tanpa merusak klik */
  function pasangPointerDrag(el, selectorZona, onDropZona) {
    let aktif = false;
    let geser = false;
    let startX = 0;
    let startY = 0;
    let bayangan = null;

    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      aktif = true;
      geser = false;
      startX = e.clientX;
      startY = e.clientY;
    });

    window.addEventListener('pointermove', function (e) {
      if (!aktif) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!geser && Math.hypot(dx, dy) > 8) {
        geser = true;
        bayangan = el.cloneNode(true);
        bayangan.className = el.className + ' drag-bayangan';
        bayangan.style.width = el.offsetWidth + 'px';
        document.body.appendChild(bayangan);
      }
      if (geser && bayangan) {
        bayangan.style.left = (e.clientX - bayangan.offsetWidth / 2) + 'px';
        bayangan.style.top = (e.clientY - bayangan.offsetHeight / 2) + 'px';
      }
    });

    function selesaiPointer(e) {
      if (!aktif) return;
      aktif = false;
      if (bayangan) {
        bayangan.remove();
        bayangan = null;
      }
      if (geser) {
        const target = document.elementFromPoint(e.clientX, e.clientY);
        const zona = target ? target.closest(selectorZona) : null;
        if (zona) {
          onDropZona(el, zona);
        }
      }
      geser = false;
    }

    window.addEventListener('pointerup', selesaiPointer);
    window.addEventListener('pointercancel', selesaiPointer);
  }

  function buatLayarHasil(opsi) {
    const bintang = opsi.bintang;
    let pesanLambi = 'Terus berlatih ya! Kamu pasti bisa lebih baik lagi!';
    if (bintang === 3) {
      pesanLambi = 'Luar biasa! Kamu detektif pencernaan yang hebat!';
    } else if (bintang === 2) {
      pesanLambi = 'Hebat! Pemahamanmu sudah sangat bagus!';
    } else if (bintang === 1) {
      pesanLambi = 'Bagus! Yuk coba main sekali lagi untuk dapat bintang lebih banyak!';
    }

    if (bintang >= 2) {
      if (typeof Effects !== 'undefined' && Effects.confetti) Effects.confetti();
      if (typeof SFX !== 'undefined') SFX.play('menang');
    }

    const lambiHtml = (typeof Effects !== 'undefined' && Effects.lambiSvg)
      ? Effects.lambiSvg(bintang >= 2 ? 'senang' : 'menyemangati', 74)
      : '<img src="assets/img/lambi.svg" alt="Maskot Lambi" class="lambi-ikon" width="74" height="74">';

    return (
      '<div class="kartu game-hasil">' +
        '<h2 style="margin-bottom:8px">Hasil ' + opsi.judul + '</h2>' +
        '<div class="hasil-bintang-bar" aria-label="Bintang diperoleh: ' + bintang + ' dari 3">' +
          buatDeretBintangSvg(bintang, 46) +
        '</div>' +
        '<p class="hasil-skor-angka">Skor: <strong>' + opsi.skor + '</strong></p>' +
        '<p style="color:var(--teks-lunak);margin-bottom:20px">Jawaban benar: ' + opsi.benar + ' dari ' + opsi.total + '</p>' +
        '<div class="lambi-bar" style="margin:0 auto 24px">' +
          lambiHtml +
          '<div class="balon-ucapan">' + pesanLambi + '</div>' +
        '</div>' +
        '<div class="hasil-aksi">' +
          '<button type="button" id="btn-game-ulang" class="btn btn-coral">Main Lagi</button>' +
          '<button type="button" id="btn-game-hub" class="btn btn-kuning btn-kecil">Menu Game</button>' +
        '</div>' +
      '</div>'
    );
  }

  /* Modul Game 1: Kuis Pintar */
  const kuisPintar = {
    skorSaatIni: 0,
    timerId: null,

    mulai: function (wadah, selesaiCb) {
      const soalAcak = acakArray(APP_DATA.uji.kuisPintar);
      let indeks = 0;
      let benar = 0;
      let nyawa = 3;
      this.skorSaatIni = 0;
      const self = this;

      function tampilkanSoal() {
        const soal = soalAcak[indeks];
        const pilihanAcak = acakArray(soal.pilihan);
        const huruf = ['A', 'B', 'C', 'D'];
        const warnaBtn = ['coral', 'tosca', 'kuning', 'ungu'];
        const persen = Math.round(((indeks + 1) / soalAcak.length) * 100);

        let hatiHtml = '';
        for (let h = 1; h <= 3; h += 1) {
          const aktif = h <= nyawa;
          hatiHtml +=
            '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">' +
              '<path d="M14 24s-9-6-9-12a5 5 0 0 1 9-3.2A5 5 0 0 1 23 12c0 6-9 12-9 12z" fill="' + (aktif ? '#EF476F' : '#E2D8C0') + '" stroke="#2D3047" stroke-width="2" stroke-linejoin="round"/>' +
            '</svg>';
        }

        const pilihanHtml = pilihanAcak.map(function (teks, idx) {
          return (
            '<button type="button" class="kuis-pilihan kuis-pilihan-' + warnaBtn[idx] + '" data-nilai="' + teks.replace(/"/g, '&quot;') + '">' +
              '<span class="kuis-huruf">' + huruf[idx] + '</span>' +
              '<span>' + teks + '</span>' +
            '</button>'
          );
        }).join('');

        wadah.innerHTML =
          '<div class="game-topbar">' +
            '<button type="button" id="btn-kembali-hub" class="btn btn-kuning btn-kecil">Kembali ke Menu Game</button>' +
            '<div class="game-info-kanan">' +
              '<span class="game-skor-pill">Skor: ' + self.skorSaatIni + '</span>' +
              '<div class="nyawa-bar" aria-label="Nyawa: ' + nyawa + ' hati">' + hatiHtml + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="kartu">' +
            '<div class="soal-meta">' +
              '<span>Soal ' + (indeks + 1) + ' dari ' + soalAcak.length + '</span>' +
              '<span>' + persen + '%</span>' +
            '</div>' +
            '<div class="materi-progres-track" style="margin-bottom:18px" aria-hidden="true">' +
              '<div class="materi-progres-fill" style="width:' + persen + '%"></div>' +
            '</div>' +
            '<h2 class="soal-teks">' + soal.pertanyaan + '</h2>' +
            '<div class="kuis-pilihan-grid">' + pilihanHtml + '</div>' +
            '<div id="kuis-umpan-balik" class="kuis-umpan-balik" hidden>' +
              '<div class="lambi-bar">' +
                '<img src="assets/img/lambi.svg" alt="Maskot Lambi" class="lambi-ikon" width="60" height="60">' +
                '<div class="balon-ucapan" id="kuis-penjelasan"></div>' +
              '</div>' +
              '<button type="button" id="btn-kuis-lanjut" class="btn btn-coral" style="margin-top:14px">' +
                (indeks === soalAcak.length - 1 ? 'Lihat Hasil' : 'Lanjut') +
              '</button>' +
            '</div>' +
          '</div>';

        const btnKembali = document.getElementById('btn-kembali-hub');
        if (btnKembali) {
          btnKembali.addEventListener('click', function () {
            self.selesai();
            selesaiCb();
          });
        }

        const tombolPilihan = wadah.querySelectorAll('.kuis-pilihan');
        tombolPilihan.forEach(function (btn) {
          btn.addEventListener('click', function () {
            const jawabanUser = btn.getAttribute('data-nilai');
            const tepat = jawabanUser === soal.jawabanBenar;

            tombolPilihan.forEach(function (b) {
              b.disabled = true;
              if (b.getAttribute('data-nilai') === soal.jawabanBenar) {
                b.classList.add('pilihan-benar');
              }
            });

            if (tepat) {
              benar += 1;
              self.skorSaatIni += 10;
              if (typeof SFX !== 'undefined') SFX.play('benar');
            } else {
              btn.classList.add('pilihan-salah');
              if (nyawa > 0) nyawa -= 1;
              if (typeof SFX !== 'undefined') SFX.play('salah');
            }

            const penjelasanEl = document.getElementById('kuis-penjelasan');
            const umpanEl = document.getElementById('kuis-umpan-balik');
            if (penjelasanEl) {
              penjelasanEl.textContent = (tepat ? 'Hebat! ' : 'Hampir benar! ') + soal.penjelasan;
            }
            if (umpanEl) umpanEl.hidden = false;

            const btnLanjut = document.getElementById('btn-kuis-lanjut');
            if (btnLanjut) {
              btnLanjut.addEventListener('click', function () {
                indeks += 1;
                if (indeks < soalAcak.length) {
                  tampilkanSoal();
                } else {
                  tampilkanHasil();
                }
              });
            }
          });
        });
      }

      function tampilkanHasil() {
        let bintang = 0;
        if (benar >= 9) bintang = 3;
        else if (benar >= 7) bintang = 2;
        else if (benar >= 5) bintang = 1;

        simpanSkor('kuis-pintar', self.skorSaatIni, bintang);
        if (bintang >= 2 && typeof window.markGoalDone === 'function') {
          window.markGoalDone(1);
          window.markGoalDone(2);
          window.markGoalDone(5);
        }

        wadah.innerHTML = buatLayarHasil({
          judul: 'Kuis Pintar',
          skor: self.skorSaatIni,
          bintang: bintang,
          benar: benar,
          total: soalAcak.length
        });

        const btnUlang = document.getElementById('btn-game-ulang');
        const btnHub = document.getElementById('btn-game-hub');
        if (btnUlang) btnUlang.addEventListener('click', function () { self.mulai(wadah, selesaiCb); });
        if (btnHub) btnHub.addEventListener('click', function () { self.selesai(); selesaiCb(); });
      }

      tampilkanSoal();
    },

    selesai: function () {
      if (this.timerId) {
        window.clearInterval(this.timerId);
        this.timerId = null;
      }
    },

    skor: function () {
      return this.skorSaatIni;
    }
  };

  /* Modul Game 2: Benar atau Salah */
  const benarSalah = {
    skorSaatIni: 0,
    timerId: null,

    mulai: function (wadah, selesaiCb) {
      const daftarAcak = acakArray(APP_DATA.uji.benarSalah);
      let indeks = 0;
      let benar = 0;
      let tanpaTimer = false;
      this.skorSaatIni = 0;
      const self = this;

      function hentikanTimer() {
        if (self.timerId) {
          window.clearInterval(self.timerId);
          self.timerId = null;
        }
      }

      function tampilkanPernyataan() {
        hentikanTimer();
        const item = daftarAcak[indeks];
        const persen = Math.round(((indeks + 1) / daftarAcak.length) * 100);
        let sisaDetik = 15;
        let sudahDijawab = false;

        wadah.innerHTML =
          '<div class="game-topbar">' +
            '<button type="button" id="btn-kembali-hub" class="btn btn-kuning btn-kecil">Kembali ke Menu Game</button>' +
            '<div class="game-info-kanan">' +
              '<button type="button" id="btn-toggle-timer" class="btn-chip-timer" aria-pressed="' + (tanpaTimer ? 'true' : 'false') + '">' +
                (tanpaTimer ? 'Timer: Mati' : 'Tanpa timer') +
              '</button>' +
              '<span id="bs-timer" class="game-skor-pill">' + (tanpaTimer ? 'Santai' : '15 dtk') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="kartu bs-kartu">' +
            '<div class="soal-meta">' +
              '<span>Pernyataan ' + (indeks + 1) + ' dari ' + daftarAcak.length + '</span>' +
              '<span>Skor: ' + self.skorSaatIni + '</span>' +
            '</div>' +
            '<div class="materi-progres-track" style="margin-bottom:22px" aria-hidden="true">' +
              '<div class="materi-progres-fill" style="width:' + persen + '%"></div>' +
            '</div>' +
            '<h2 class="bs-pernyataan">' + item.pernyataan + '</h2>' +
            '<div class="bs-tombol-grid">' +
              '<button type="button" class="btn bs-btn bs-btn-benar" data-jawab="true">' +
                '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                '<span>BENAR</span>' +
              '</button>' +
              '<button type="button" class="btn bs-btn bs-btn-salah" data-jawab="false">' +
                '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6l-12 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>' +
                '<span>SALAH</span>' +
              '</button>' +
            '</div>' +
            '<div id="bs-umpan-balik" class="kuis-umpan-balik" hidden>' +
              '<div class="lambi-bar" style="margin:0 auto">' +
                '<img src="assets/img/lambi.svg" alt="Maskot Lambi" class="lambi-ikon" width="60" height="60">' +
                '<div class="balon-ucapan" id="bs-penjelasan"></div>' +
              '</div>' +
              '<button type="button" id="btn-bs-lanjut" class="btn btn-coral" style="margin-top:14px">' +
                (indeks === daftarAcak.length - 1 ? 'Lihat Hasil' : 'Lanjut') +
              '</button>' +
            '</div>' +
          '</div>';

        const btnKembali = document.getElementById('btn-kembali-hub');
        if (btnKembali) {
          btnKembali.addEventListener('click', function () {
            self.selesai();
            selesaiCb();
          });
        }

        const timerEl = document.getElementById('bs-timer');
        const btnToggleTimer = document.getElementById('btn-toggle-timer');
        if (btnToggleTimer) {
          btnToggleTimer.addEventListener('click', function () {
            tanpaTimer = !tanpaTimer;
            btnToggleTimer.setAttribute('aria-pressed', tanpaTimer ? 'true' : 'false');
            btnToggleTimer.textContent = tanpaTimer ? 'Timer: Mati' : 'Tanpa timer';
            if (tanpaTimer) {
              hentikanTimer();
              if (timerEl) timerEl.textContent = 'Santai';
            } else if (!sudahDijawab) {
              mulaiHitungMundur();
            }
          });
        }

        function prosesJawaban(pilihanUser, karenaWaktuHabis) {
          if (sudahDijawab) return;
          sudahDijawab = true;
          hentikanTimer();

          const tepat = !karenaWaktuHabis && pilihanUser === item.jawaban;
          if (tepat) {
            benar += 1;
            self.skorSaatIni += 12.5;
            if (typeof SFX !== 'undefined') SFX.play('benar');
          } else {
            if (typeof SFX !== 'undefined') SFX.play('salah');
          }

          wadah.querySelectorAll('.bs-btn').forEach(function (b) {
            b.disabled = true;
          });

          const penjelasanEl = document.getElementById('bs-penjelasan');
          const umpanEl = document.getElementById('bs-umpan-balik');
          if (penjelasanEl) {
            const awalan = karenaWaktuHabis
              ? 'Waktu habis! '
              : (tepat ? 'Tepat sekali! ' : 'Hampir benar, coba ingat lagi ya! ');
            penjelasanEl.textContent = awalan + item.penjelasan;
          }
          if (umpanEl) umpanEl.hidden = false;

          const btnLanjut = document.getElementById('btn-bs-lanjut');
          if (btnLanjut) {
            btnLanjut.addEventListener('click', function () {
              indeks += 1;
              if (indeks < daftarAcak.length) {
                tampilkanPernyataan();
              } else {
                tampilkanHasil();
              }
            });
          }
        }

        function mulaiHitungMundur() {
          hentikanTimer();
          if (tanpaTimer) return;
          if (timerEl) timerEl.textContent = sisaDetik + ' dtk';
          self.timerId = window.setInterval(function () {
            sisaDetik -= 1;
            if (timerEl) timerEl.textContent = sisaDetik + ' dtk';
            if (sisaDetik <= 0) {
              prosesJawaban(null, true);
            }
          }, 1000);
        }

        wadah.querySelectorAll('.bs-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const nilai = btn.getAttribute('data-jawab') === 'true';
            prosesJawaban(nilai, false);
          });
        });

        if (!tanpaTimer) {
          mulaiHitungMundur();
        }
      }

      function tampilkanHasil() {
        hentikanTimer();
        let bintang = 0;
        if (benar === 8) bintang = 3;
        else if (benar >= 6) bintang = 2;
        else if (benar >= 4) bintang = 1;

        simpanSkor('benar-salah', self.skorSaatIni, bintang);
        if (bintang >= 2 && typeof window.markGoalDone === 'function') {
          window.markGoalDone(4);
        }

        wadah.innerHTML = buatLayarHasil({
          judul: 'Benar atau Salah',
          skor: self.skorSaatIni,
          bintang: bintang,
          benar: benar,
          total: daftarAcak.length
        });

        const btnUlang = document.getElementById('btn-game-ulang');
        const btnHub = document.getElementById('btn-game-hub');
        if (btnUlang) btnUlang.addEventListener('click', function () { self.mulai(wadah, selesaiCb); });
        if (btnHub) btnHub.addEventListener('click', function () { self.selesai(); selesaiCb(); });
      }

      tampilkanPernyataan();
    },

    selesai: function () {
      if (this.timerId) {
        window.clearInterval(this.timerId);
        this.timerId = null;
      }
    },

    skor: function () {
      return this.skorSaatIni;
    }
  };

  /* Modul Game 3: Cocokkan Organ */
  const cocokkanOrgan = {
    skorSaatIni: 0,

    mulai: function (wadah, selesaiCb) {
      const pasangan = APP_DATA.uji.cocokkanOrgan;
      const kiriAcak = acakArray(pasangan);
      const kananAcak = acakArray(pasangan);
      let pilihKiri = null;
      let pilihKanan = null;
      let cocokCount = 0;
      let salahCount = 0;
      this.skorSaatIni = 0;
      const self = this;

      const kiriHtml = kiriAcak.map(function (p) {
        return '<button type="button" class="cocok-kartu cocok-kiri" data-cocok-id="' + p.id + '">' + p.organ + '</button>';
      }).join('');

      const kananHtml = kananAcak.map(function (p) {
        return '<button type="button" class="cocok-kartu cocok-kanan" data-cocok-id="' + p.id + '">' + p.fungsi + '</button>';
      }).join('');

      wadah.innerHTML =
        '<div class="game-topbar">' +
          '<button type="button" id="btn-kembali-hub" class="btn btn-kuning btn-kecil">Kembali ke Menu Game</button>' +
          '<div class="game-info-kanan">' +
            '<span id="cocok-salah-pill" class="game-skor-pill">Salah: 0</span>' +
          '</div>' +
        '</div>' +
        '<div class="kartu">' +
          '<h2 style="margin-bottom:6px">Cocokkan Organ dengan Fungsinya</h2>' +
          '<p style="color:var(--teks-lunak);margin-bottom:18px">Pilih satu nama organ di kiri, lalu pilih fungsinya di kanan.</p>' +
          '<div class="cocok-grid">' +
            '<div class="cocok-kolom">' + kiriHtml + '</div>' +
            '<div class="cocok-kolom">' + kananHtml + '</div>' +
          '</div>' +
          '<p id="cocok-info" class="mg-umpan-balik" aria-live="polite"></p>' +
        '</div>';

      const btnKembali = document.getElementById('btn-kembali-hub');
      if (btnKembali) btnKembali.addEventListener('click', function () { self.selesai(); selesaiCb(); });

      const infoEl = document.getElementById('cocok-info');
      const salahPill = document.getElementById('cocok-salah-pill');

      function cekPasangan() {
        if (!pilihKiri || !pilihKanan) return;
        const idKiri = pilihKiri.getAttribute('data-cocok-id');
        const idKanan = pilihKanan.getAttribute('data-cocok-id');

        if (idKiri === idKanan) {
          pilihKiri.classList.remove('terpilih');
          pilihKanan.classList.remove('terpilih');
          pilihKiri.classList.add('cocok-benar');
          pilihKanan.classList.add('cocok-benar');
          pilihKiri.disabled = true;
          pilihKanan.disabled = true;
          cocokCount += 1;
          if (typeof SFX !== 'undefined') SFX.play('benar');
          if (infoEl) infoEl.textContent = 'Pasangan cocok! Hebat!';
          pilihKiri = null;
          pilihKanan = null;

          if (cocokCount === pasangan.length) {
            window.setTimeout(tampilkanHasil, 600);
          }
        } else {
          const k1 = pilihKiri;
          const k2 = pilihKanan;
          salahCount += 1;
          if (salahPill) salahPill.textContent = 'Salah: ' + salahCount;
          if (typeof SFX !== 'undefined') SFX.play('salah');
          if (infoEl) infoEl.textContent = 'Belum cocok, coba pasangan lain ya!';
          k1.classList.add('cocok-salah');
          k2.classList.add('cocok-salah');
          pilihKiri = null;
          pilihKanan = null;
          window.setTimeout(function () {
            k1.classList.remove('terpilih', 'cocok-salah');
            k2.classList.remove('terpilih', 'cocok-salah');
          }, 450);
        }
      }

      wadah.querySelectorAll('.cocok-kiri').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (typeof SFX !== 'undefined') SFX.play('klik');
          wadah.querySelectorAll('.cocok-kiri').forEach(function (b) { b.classList.remove('terpilih'); });
          btn.classList.add('terpilih');
          pilihKiri = btn;
          cekPasangan();
        });
      });

      wadah.querySelectorAll('.cocok-kanan').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (typeof SFX !== 'undefined') SFX.play('klik');
          wadah.querySelectorAll('.cocok-kanan').forEach(function (b) { b.classList.remove('terpilih'); });
          btn.classList.add('terpilih');
          pilihKanan = btn;
          cekPasangan();
        });
      });

      function tampilkanHasil() {
        let bintang = 0;
        let skor = 25;
        if (salahCount <= 1) { bintang = 3; skor = 100; }
        else if (salahCount <= 3) { bintang = 2; skor = 75; }
        else if (salahCount <= 5) { bintang = 1; skor = 50; }
        self.skorSaatIni = skor;
        simpanSkor('cocokkan-organ', skor, bintang);

        wadah.innerHTML = buatLayarHasil({
          judul: 'Cocokkan Organ',
          skor: skor,
          bintang: bintang,
          benar: pasangan.length,
          total: pasangan.length
        });

        const btnUlang = document.getElementById('btn-game-ulang');
        const btnHub = document.getElementById('btn-game-hub');
        if (btnUlang) btnUlang.addEventListener('click', function () { self.mulai(wadah, selesaiCb); });
        if (btnHub) btnHub.addEventListener('click', function () { self.selesai(); selesaiCb(); });
      }
    },

    selesai: function () {},
    skor: function () { return this.skorSaatIni; }
  };

  /* Modul Game 4: Susun Jalur Makanan (2 Level) */
  const susunJalur = {
    skorSaatIni: 0,

    mulai: function (wadah, selesaiCb) {
      let level = 1;
      let totalBintang = 0;
      this.skorSaatIni = 0;
      const self = this;

      function mulaiLevel(nomorLevel) {
        const daftarBenar = nomorLevel === 1 ? APP_DATA.uji.susunJalur.level1 : APP_DATA.uji.susunJalur.level2;
        const kartuAcak = acakArray(daftarBenar);
        const isiSlot = new Array(daftarBenar.length).fill(null);
        let kartuTerpilih = null;
        let percobaan = 0;
        let sisaLambi = 2;

        function renderLevel() {
          const slotHtml = isiSlot.map(function (item, idx) {
            return (
              '<button type="button" class="susun-slot" data-slot-idx="' + idx + '">' +
                '<span class="susun-nomor">' + (idx + 1) + '</span>' +
                '<span class="susun-slot-teks">' + (item ? item.teks : 'Klik atau seret kartu ke sini') + '</span>' +
              '</button>'
            );
          }).join('');

          const bankItems = kartuAcak.filter(function (k) {
            return !isiSlot.some(function (s) { return s && s.id === k.id; });
          });

          const bankHtml = bankItems.map(function (k) {
            return (
              '<button type="button" class="susun-kartu" data-kartu-id="' + k.id + '">' +
                k.teks +
              '</button>'
            );
          }).join('');

          wadah.innerHTML =
            '<div class="game-topbar">' +
              '<button type="button" id="btn-kembali-hub" class="btn btn-kuning btn-kecil">Kembali ke Menu Game</button>' +
              '<div class="game-info-kanan">' +
                '<span class="game-skor-pill">Level ' + nomorLevel + ' dari 2</span>' +
                '<button type="button" id="btn-tanya-lambi" class="btn-chip-timer">Tanya Lambi (' + sisaLambi + ')</button>' +
              '</div>' +
            '</div>' +
            '<div class="kartu">' +
              '<h2 style="margin-bottom:6px">' + (nomorLevel === 1 ? 'Susun Urutan 7 Organ Pencernaan' : 'Susun 6 Kejadian Pencernaan') + '</h2>' +
              '<p style="color:var(--teks-lunak);margin-bottom:16px">Seret kartu ke kotak bernomor, atau klik kartu lalu klik kotaknya. Klik kotak terisi untuk mengembalikan kartu.</p>' +
              '<div class="susun-bank">' + (bankHtml || '<span style="color:var(--teks-lunak)">Semua kartu sudah ditempatkan. Tekan Periksa Jawaban!</span>') + '</div>' +
              '<div class="susun-slot-grid">' + slotHtml + '</div>' +
              '<div class="susun-aksi">' +
                '<button type="button" id="btn-periksa-susun" class="btn btn-coral">Periksa Jawaban</button>' +
              '</div>' +
              '<p id="susun-info" class="mg-umpan-balik" aria-live="polite"></p>' +
            '</div>';

          const btnKembali = document.getElementById('btn-kembali-hub');
          if (btnKembali) btnKembali.addEventListener('click', function () { self.selesai(); selesaiCb(); });

          const infoEl = document.getElementById('susun-info');

          function tempatkanKartu(idKartu, idxSlot) {
            const obj = daftarBenar.find(function (d) { return d.id === idKartu; });
            if (!obj) return;
            isiSlot[idxSlot] = obj;
            kartuTerpilih = null;
            if (typeof SFX !== 'undefined') SFX.play('klik');
            renderLevel();
          }

          wadah.querySelectorAll('.susun-kartu').forEach(function (btn) {
            btn.addEventListener('click', function () {
              if (typeof SFX !== 'undefined') SFX.play('klik');
              wadah.querySelectorAll('.susun-kartu').forEach(function (b) { b.classList.remove('terpilih'); });
              btn.classList.add('terpilih');
              kartuTerpilih = btn.getAttribute('data-kartu-id');
            });

            pasangPointerDrag(btn, '.susun-slot', function (elDrag, zonaSlot) {
              const idKartu = elDrag.getAttribute('data-kartu-id');
              const idxSlot = Number(zonaSlot.getAttribute('data-slot-idx'));
              tempatkanKartu(idKartu, idxSlot);
            });
          });

          wadah.querySelectorAll('.susun-slot').forEach(function (slotBtn) {
            slotBtn.addEventListener('click', function () {
              const idx = Number(slotBtn.getAttribute('data-slot-idx'));
              if (kartuTerpilih) {
                tempatkanKartu(kartuTerpilih, idx);
              } else if (isiSlot[idx]) {
                isiSlot[idx] = null;
                if (typeof SFX !== 'undefined') SFX.play('klik');
                renderLevel();
              }
            });
          });

          const btnLambi = document.getElementById('btn-tanya-lambi');
          if (btnLambi) {
            btnLambi.disabled = sisaLambi <= 0;
            btnLambi.addEventListener('click', function () {
              if (sisaLambi <= 0) return;
              const targetIdx = daftarBenar.findIndex(function (benarItem, idx) {
                return !isiSlot[idx] || isiSlot[idx].id !== benarItem.id;
              });
              if (targetIdx === -1) return;
              const kartuBenar = daftarBenar[targetIdx];
              const posisiLama = isiSlot.findIndex(function (s) { return s && s.id === kartuBenar.id; });
              if (posisiLama !== -1) isiSlot[posisiLama] = null;
              isiSlot[targetIdx] = kartuBenar;
              sisaLambi -= 1;
              if (typeof SFX !== 'undefined') SFX.play('benar');
              renderLevel();
            });
          }

          const btnPeriksa = document.getElementById('btn-periksa-susun');
          if (btnPeriksa) {
            btnPeriksa.addEventListener('click', function () {
              if (isiSlot.some(function (s) { return s === null; })) {
                if (infoEl) infoEl.textContent = 'Isi semua kotak bernomor dulu sebelum memeriksa ya!';
                return;
              }
              percobaan += 1;
              let benarSemua = true;
              const semuaSlot = wadah.querySelectorAll('.susun-slot');
              isiSlot.forEach(function (item, idx) {
                const slotEl = semuaSlot[idx];
                const cocok = item && item.id === daftarBenar[idx].id;
                if (slotEl) {
                  slotEl.classList.remove('slot-benar', 'slot-salah');
                  slotEl.classList.add(cocok ? 'slot-benar' : 'slot-salah');
                }
                if (!cocok) benarSemua = false;
              });

              if (benarSemua) {
                if (typeof SFX !== 'undefined') SFX.play('benar');
                let bintangLevel = 1;
                if (percobaan === 1) bintangLevel = 3;
                else if (percobaan === 2) bintangLevel = 2;

                if (nomorLevel === 1) {
                  totalBintang = bintangLevel;
                  self.skorSaatIni += bintangLevel * 15;
                  if (infoEl) infoEl.textContent = 'Hebat! Level 1 benar semua!';
                  btnPeriksa.textContent = 'Lanjut ke Level 2';
                  btnPeriksa.onclick = function () { mulaiLevel(2); };
                } else {
                  const bintangAkhir = Math.max(1, Math.round((totalBintang + bintangLevel) / 2));
                  self.skorSaatIni += bintangLevel * 20;
                  simpanSkor('susun-jalur', self.skorSaatIni, bintangAkhir);
                  if (bintangLevel >= 2 && typeof window.markGoalDone === 'function') {
                    window.markGoalDone(3);
                  }
                  window.setTimeout(function () {
                    wadah.innerHTML = buatLayarHasil({
                      judul: 'Susun Jalur Makanan',
                      skor: self.skorSaatIni,
                      bintang: bintangAkhir,
                      benar: 2,
                      total: 2
                    });
                    const btnUlang = document.getElementById('btn-game-ulang');
                    const btnHub = document.getElementById('btn-game-hub');
                    if (btnUlang) btnUlang.addEventListener('click', function () { self.mulai(wadah, selesaiCb); });
                    if (btnHub) btnHub.addEventListener('click', function () { self.selesai(); selesaiCb(); });
                  }, 500);
                }
              } else {
                if (typeof SFX !== 'undefined') SFX.play('salah');
                if (infoEl) infoEl.textContent = 'Hampir benar! Kotak yang merah masih bisa ditukar posisinya ya.';
              }
            });
          }
        }

        renderLevel();
      }

      mulaiLevel(level);
    },

    selesai: function () {},
    skor: function () { return this.skorSaatIni; }
  };

  /* Modul Game 5: Siapa Aku? (5 Tebakan) */
  const siapaAku = {
    skorSaatIni: 0,

    mulai: function (wadah, selesaiCb) {
      const soalAcak = acakArray(APP_DATA.uji.siapaAku);
      const semuaOrgan = APP_DATA.uji.siapaAku.map(function (s) {
        return { nama: s.jawaban, idOrgan: s.idOrgan };
      });
      let indeks = 0;
      let benarCount = 0;
      this.skorSaatIni = 0;
      const self = this;

      function tampilkanTebakan() {
        const soal = soalAcak[indeks];
        let tahapPetunjuk = 1;
        let sudahJawab = false;

        const pengecoh = acakArray(semuaOrgan.filter(function (o) {
          return o.idOrgan !== soal.idOrgan;
        })).slice(0, 3);
        const pilihanAcak = acakArray([{ nama: soal.jawaban, idOrgan: soal.idOrgan }].concat(pengecoh));

        function renderLayar() {
          let petunjukHtml = '';
          for (let p = 0; p < tahapPetunjuk; p += 1) {
            petunjukHtml += '<li class="siapa-petunjuk-item">Petunjuk ' + (p + 1) + ': ' + soal.petunjuk[p] + '</li>';
          }

          const pilihanHtml = pilihanAcak.map(function (opt) {
            return (
              '<button type="button" class="siapa-pilihan" data-organ-jawab="' + opt.idOrgan + '">' +
                buatSvgOrganKecil(opt.idOrgan) +
                '<span>' + opt.nama + '</span>' +
              '</button>'
            );
          }).join('');

          wadah.innerHTML =
            '<div class="game-topbar">' +
              '<button type="button" id="btn-kembali-hub" class="btn btn-kuning btn-kecil">Kembali ke Menu Game</button>' +
              '<div class="game-info-kanan">' +
                '<span class="game-skor-pill">Tebakan ' + (indeks + 1) + ' dari ' + soalAcak.length + '</span>' +
                '<span class="game-skor-pill">Skor: ' + self.skorSaatIni + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="kartu">' +
              '<h2 style="margin-bottom:10px">Siapa Aku?</h2>' +
              '<ul class="siapa-petunjuk-daftar">' + petunjukHtml + '</ul>' +
              (tahapPetunjuk < 3
                ? '<button type="button" id="btn-petunjuk-lanjut" class="btn btn-kuning btn-kecil" style="margin-bottom:18px">Petunjuk berikutnya</button>'
                : '') +
              '<div class="siapa-pilihan-grid">' + pilihanHtml + '</div>' +
              '<div id="siapa-umpan-balik" class="kuis-umpan-balik" hidden>' +
                '<p id="siapa-pesan" style="font-weight:800;margin-bottom:10px"></p>' +
                '<button type="button" id="btn-siapa-lanjut" class="btn btn-coral">' +
                  (indeks === soalAcak.length - 1 ? 'Lihat Hasil' : 'Lanjut') +
                '</button>' +
              '</div>' +
            '</div>';

          const btnKembali = document.getElementById('btn-kembali-hub');
          if (btnKembali) btnKembali.addEventListener('click', function () { self.selesai(); selesaiCb(); });

          const btnPetunjuk = document.getElementById('btn-petunjuk-lanjut');
          if (btnPetunjuk) {
            btnPetunjuk.addEventListener('click', function () {
              if (sudahJawab || tahapPetunjuk >= 3) return;
              tahapPetunjuk += 1;
              if (typeof SFX !== 'undefined') SFX.play('klik');
              renderLayar();
            });
          }

          const tombolPilihan = wadah.querySelectorAll('.siapa-pilihan');
          tombolPilihan.forEach(function (btn) {
            btn.addEventListener('click', function () {
              if (sudahJawab) return;
              sudahJawab = true;
              const pilih = btn.getAttribute('data-organ-jawab');
              const tepat = pilih === soal.idOrgan;

              tombolPilihan.forEach(function (b) {
                b.disabled = true;
                if (b.getAttribute('data-organ-jawab') === soal.idOrgan) {
                  b.classList.add('pilihan-benar');
                }
              });

              const poinDidapat = 4 - tahapPetunjuk; // Petunjuk 1=3, 2=2, 3=1
              if (tepat) {
                benarCount += 1;
                self.skorSaatIni += poinDidapat;
                if (typeof SFX !== 'undefined') SFX.play('benar');
              } else {
                btn.classList.add('pilihan-salah');
                if (typeof SFX !== 'undefined') SFX.play('salah');
              }

              const pesanEl = document.getElementById('siapa-pesan');
              const umpanEl = document.getElementById('siapa-umpan-balik');
              if (pesanEl) {
                pesanEl.textContent = tepat
                  ? 'Hebat! Jawabannya adalah ' + soal.jawaban + ' (+' + poinDidapat + ' poin).'
                  : 'Hampir benar! Jawabannya adalah ' + soal.jawaban + '.';
              }
              if (umpanEl) umpanEl.hidden = false;
              if (btnPetunjuk) btnPetunjuk.hidden = true;

              const btnLanjut = document.getElementById('btn-siapa-lanjut');
              if (btnLanjut) {
                btnLanjut.addEventListener('click', function () {
                  indeks += 1;
                  if (indeks < soalAcak.length) tampilkanTebakan();
                  else tampilkanHasil();
                });
              }
            });
          });
        }

        renderLayar();
      }

      function tampilkanHasil() {
        let bintang = 0;
        if (self.skorSaatIni >= 12) bintang = 3;
        else if (self.skorSaatIni >= 8) bintang = 2;
        else if (self.skorSaatIni >= 4) bintang = 1;

        simpanSkor('siapa-aku', self.skorSaatIni, bintang);
        wadah.innerHTML = buatLayarHasil({
          judul: 'Siapa Aku?',
          skor: self.skorSaatIni,
          bintang: bintang,
          benar: benarCount,
          total: soalAcak.length
        });

        const btnUlang = document.getElementById('btn-game-ulang');
        const btnHub = document.getElementById('btn-game-hub');
        if (btnUlang) btnUlang.addEventListener('click', function () { self.mulai(wadah, selesaiCb); });
        if (btnHub) btnHub.addEventListener('click', function () { self.selesai(); selesaiCb(); });
      }

      tampilkanTebakan();
    },

    selesai: function () {},
    skor: function () { return this.skorSaatIni; }
  };

  /* Modul Game 6: Misi Makan Sehat (10 Item) */
  const misiSehat = {
    skorSaatIni: 0,

    mulai: function (wadah, selesaiCb) {
      const daftarAcak = acakArray(APP_DATA.uji.misiSehat);
      let indeks = 0;
      let benarCount = 0;
      this.skorSaatIni = 0;
      const self = this;

      function tampilkanItem() {
        const item = daftarAcak[indeks];
        let sudahDiletakkan = false;

        wadah.innerHTML =
          '<div class="game-topbar">' +
            '<button type="button" id="btn-kembali-hub" class="btn btn-kuning btn-kecil">Kembali ke Menu Game</button>' +
            '<div class="game-info-kanan">' +
              '<span class="game-skor-pill">Item ' + (indeks + 1) + ' dari ' + daftarAcak.length + '</span>' +
              '<span class="game-skor-pill">Skor: ' + self.skorSaatIni + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="kartu">' +
            '<h2 style="text-align:center;margin-bottom:6px">Misi Makan Sehat</h2>' +
            '<p style="text-align:center;color:var(--teks-lunak);margin-bottom:18px">Seret kartu ke piring hijau atau keranjang merah, atau langsung klik piring/keranjang tujuan!</p>' +
            '<div id="misi-item-kartu" class="misi-item-kartu">' +
              buatSvgMisiSehat(item.ikon) +
              '<strong>' + item.nama + '</strong>' +
            '</div>' +
            '<div class="misi-zona-grid">' +
              '<button type="button" class="misi-zona misi-zona-sehat" data-misi-target="sehat">' +
                '<span class="misi-zona-judul">Sehat untuk Pencernaan</span>' +
                '<span class="misi-zona-sub">Piring Hijau</span>' +
              '</button>' +
              '<button type="button" class="misi-zona misi-zona-kurang" data-misi-target="kurang">' +
                '<span class="misi-zona-judul">Kurang Sehat / Jangan Terlalu Sering</span>' +
                '<span class="misi-zona-sub">Keranjang Merah</span>' +
              '</button>' +
            '</div>' +
            '<div id="misi-umpan-balik" class="kuis-umpan-balik" hidden>' +
              '<div class="lambi-bar" style="margin:0 auto">' +
                '<img src="assets/img/lambi.svg" alt="Maskot Lambi" class="lambi-ikon" width="60" height="60">' +
                '<div class="balon-ucapan" id="misi-penjelasan"></div>' +
              '</div>' +
              '<div style="text-align:center">' +
                '<button type="button" id="btn-misi-lanjut" class="btn btn-coral" style="margin-top:14px">' +
                  (indeks === daftarAcak.length - 1 ? 'Lihat Hasil' : 'Lanjut') +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>';

        const btnKembali = document.getElementById('btn-kembali-hub');
        if (btnKembali) btnKembali.addEventListener('click', function () { self.selesai(); selesaiCb(); });

        function pilihZona(target) {
          if (sudahDiletakkan) return;
          sudahDiletakkan = true;
          const tepat = target === item.jenis;

          if (tepat) {
            benarCount += 1;
            self.skorSaatIni += 10;
            if (typeof SFX !== 'undefined') SFX.play('benar');
          } else {
            if (typeof SFX !== 'undefined') SFX.play('salah');
          }

          wadah.querySelectorAll('.misi-zona').forEach(function (z) { z.disabled = true; });
          const penjelasanEl = document.getElementById('misi-penjelasan');
          const umpanEl = document.getElementById('misi-umpan-balik');
          if (penjelasanEl) {
            penjelasanEl.textContent = (tepat ? 'Benar! ' : 'Kurang tepat! ') + item.penjelasan;
          }
          if (umpanEl) umpanEl.hidden = false;

          const btnLanjut = document.getElementById('btn-misi-lanjut');
          if (btnLanjut) {
            btnLanjut.addEventListener('click', function () {
              indeks += 1;
              if (indeks < daftarAcak.length) tampilkanItem();
              else tampilkanHasil();
            });
          }
        }

        const kartuEl = document.getElementById('misi-item-kartu');
        if (kartuEl) {
          pasangPointerDrag(kartuEl, '.misi-zona', function (elDrag, zona) {
            void elDrag;
            pilihZona(zona.getAttribute('data-misi-target'));
          });
        }

        wadah.querySelectorAll('.misi-zona').forEach(function (zona) {
          zona.addEventListener('click', function () {
            pilihZona(zona.getAttribute('data-misi-target'));
          });
        });
      }

      function tampilkanHasil() {
        let bintang = 0;
        if (benarCount >= 9) bintang = 3;
        else if (benarCount >= 7) bintang = 2;
        else if (benarCount >= 5) bintang = 1;

        simpanSkor('misi-sehat', self.skorSaatIni, bintang);
        if (bintang >= 2 && typeof window.markGoalDone === 'function') {
          window.markGoalDone(5);
        }

        wadah.innerHTML = buatLayarHasil({
          judul: 'Misi Makan Sehat',
          skor: self.skorSaatIni,
          bintang: bintang,
          benar: benarCount,
          total: daftarAcak.length
        });

        const btnUlang = document.getElementById('btn-game-ulang');
        const btnHub = document.getElementById('btn-game-hub');
        if (btnUlang) btnUlang.addEventListener('click', function () { self.mulai(wadah, selesaiCb); });
        if (btnHub) btnHub.addEventListener('click', function () { self.selesai(); selesaiCb(); });
      }

      tampilkanItem();
    },

    selesai: function () {},
    skor: function () { return this.skorSaatIni; }
  };

  const modul = {
    'kuis-pintar': kuisPintar,
    'benar-salah': benarSalah,
    'cocokkan-organ': cocokkanOrgan,
    'susun-jalur': susunJalur,
    'siapa-aku': siapaAku,
    'misi-sehat': misiSehat
  };

  function hentikanGameAktif() {
    if (gameAktif && typeof gameAktif.selesai === 'function') {
      gameAktif.selesai();
    }
    gameAktif = null;
  }

  function buatDaftarLencanaHtml() {
    const daftarLencana = (APP_DATA.uji && APP_DATA.uji.lencana) ? APP_DATA.uji.lencana : [];
    const tujuanSelesai = typeof window.getGoalsProgress === 'function' ? window.getGoalsProgress() : [];

    return daftarLencana.map(function (l) {
      const terbuka = tujuanSelesai.includes(l.tujuan);
      return (
        '<div class="lencana-item lencana-' + l.warna + (terbuka ? ' terbuka' : ' terkunci') + '">' +
          '<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">' +
            '<circle cx="21" cy="21" r="17" fill="' + (terbuka ? '#FFC93C' : '#E2D8C0') + '" stroke="' + (terbuka ? '#D49E15' : '#B5AA92') + '" stroke-width="3"/>' +
            '<path d="M21 10l3.2 6.5 7.2 1-5.2 5 1.2 7.1-6.4-3.4-6.4 3.4 1.2-7.1-5.2-5 7.2-1z" fill="' + (terbuka ? '#FFFFFF' : '#C8BCA0') + '"/>' +
          '</svg>' +
          '<span class="lencana-nama">' + l.nama + '</span>' +
          '<span class="lencana-status">' + (terbuka ? 'Terbuka' : 'Terkunci') + '</span>' +
        '</div>'
      );
    }).join('');
  }

  function tampilkanLayarAkhir(wadah) {
    const semuaSkor = muatSemuaSkor();
    let totalSkor = 0;
    let totalBintang = 0;
    Object.keys(semuaSkor).forEach(function (k) {
      totalSkor += semuaSkor[k].skor || 0;
      totalBintang += semuaSkor[k].bintang || 0;
    });

    let pesanSemangat = 'Kamu sudah berusaha dengan baik! Yuk pelajari materi lagi agar makin mahir.';
    if (totalSkor >= 450) {
      pesanSemangat = 'Luar biasa! Kamu benar-benar Detektif Pencernaan terbaik!';
    } else if (totalSkor >= 280) {
      pesanSemangat = 'Bagus sekali! Kamu sudah menguasai sistem pencernaan dengan hebat!';
    }

    const tanggalHariIni = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    if (typeof EfekVisual !== 'undefined' && EfekVisual.konfeti) {
      EfekVisual.konfeti();
    }

    if (typeof window.aturBarBawah === 'function') {
      window.aturBarBawah({
        status: 'Hasil Akhir Petualangan',
        onKembali: renderHub,
        labelLanjut: 'KE PROFIL &#9654;',
        onLanjut: function () { window.location.hash = '#profil'; }
      });
    }

    wadah.innerHTML =
      '<div class="kartu layar-akhir" style="max-width:1160px;padding:20px 24px">' +
        '<div style="display:grid;grid-template-columns:1fr 1.1fr;gap:24px;align-items:center;text-align:left">' +
          '<div style="text-align:center">' +
            '<img src="assets/img/lambi.svg" alt="Maskot Lambi menari" class="lambi-ikon lambi-menari" width="76" height="76" style="margin:0 auto 8px">' +
            '<h1 style="margin-bottom:6px;font-size:1.85rem">Selamat, Detektif Pencernaan!</h1>' +
            '<p class="akhir-pesan" style="font-size:1.05rem;margin-bottom:8px">' + pesanSemangat + '</p>' +
            '<div class="akhir-ringkas" style="margin:6px 0 12px">' +
              '<div class="uji-total-item"><span>Total Skor: <strong>' + totalSkor + '</strong></span></div>' +
              '<div class="uji-total-item"><span>Total Bintang: <strong>' + totalBintang + ' / 18</strong></span></div>' +
            '</div>' +
            '<div class="lencana-grid" style="margin:10px 0">' + buatDaftarLencanaHtml() + '</div>' +
            '<div class="hasil-aksi" style="margin-top:12px">' +
              '<button type="button" id="btn-unduh-sertifikat" class="btn btn-coral btn-kecil">Unduh Sertifikat Mini</button>' +
              '<button type="button" id="btn-ulangi-semua" class="btn btn-ungu btn-kecil">Ulangi Semua</button>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="sertifikat-form" style="margin-bottom:10px">' +
              '<label for="sertifikat-nama" class="sertifikat-label">Nama Siswa:</label>' +
              '<input type="text" id="sertifikat-nama" class="sertifikat-input" placeholder="Ketik namamu di sini">' +
            '</div>' +
            '<div id="sertifikat-cetak" class="sertifikat-kotak" style="padding:18px">' +
              '<p class="sertifikat-sub">Penghargaan Media Belajar IPAS Kelas 5 SD</p>' +
              '<h2 class="sertifikat-judul" style="font-size:1.55rem">Sertifikat Detektif Pencernaan</h2>' +
              '<p style="margin:4px 0">Diberikan kepada:</p>' +
              '<p id="sertifikat-nama-tampil" class="sertifikat-nama-tampil">Siswa Hebat</p>' +
              '<p style="margin:4px 0;font-size:0.96rem">Telah menyelesaikan petualangan sistem pencernaan dengan total skor <strong>' + totalSkor + '</strong> dan <strong>' + totalBintang + ' bintang</strong>.</p>' +
              '<p class="sertifikat-tanggal">Tanggal: ' + tanggalHariIni + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const inputNama = document.getElementById('sertifikat-nama');
    const tampilNama = document.getElementById('sertifikat-nama-tampil');
    if (inputNama && tampilNama) {
      inputNama.addEventListener('input', function () {
        const isi = inputNama.value.trim();
        tampilNama.textContent = isi || 'Siswa Hebat';
      });
    }

    const btnCetak = document.getElementById('btn-unduh-sertifikat');
    if (btnCetak) {
      btnCetak.addEventListener('click', function () {
        window.print();
      });
    }

    const btnUlangi = document.getElementById('btn-ulangi-semua');
    if (btnUlangi) {
      btnUlangi.addEventListener('click', function () {
        if (typeof window.tampilkanModalKonfirmasi === 'function') {
          window.tampilkanModalKonfirmasi(
            'Ulangi Semua Game?',
            'Semua skor game, bintang, lencana, dan progres materi akan dihapus untuk mulai dari awal.',
            function () {
              if (typeof window.hapusSemuaProgres === 'function') {
                window.hapusSemuaProgres();
              }
            }
          );
        }
      });
    }

    const btnHub = document.getElementById('btn-akhir-hub');
    if (btnHub) {
      btnHub.addEventListener('click', renderHub);
    }
  }

  function renderHub() {
    const wadah = document.getElementById('uji-wadah');
    if (!wadah || typeof APP_DATA === 'undefined' || !APP_DATA.uji) return;
    hentikanGameAktif();

    const semuaSkor = muatSemuaSkor();
    let totalSkor = 0;
    let totalBintang = 0;
    let jumlahDimainkan = 0;
    Object.keys(semuaSkor).forEach(function (k) {
      totalSkor += semuaSkor[k].skor || 0;
      totalBintang += semuaSkor[k].bintang || 0;
      if (semuaSkor[k].dimainkan) jumlahDimainkan += 1;
    });
    const persenGame = Math.min(100, Math.round((jumlahDimainkan / 6) * 100));

    const kartuHtml = APP_DATA.uji.daftarGame.map(function (g) {
      const dataSkor = semuaSkor[g.id] || { skor: 0, bintang: 0 };
      const terkunci = !g.aktif;
      return (
        '<article class="kartu-game kartu-game-' + g.warna + (terkunci ? ' terkunci' : '') + '">' +
          '<div class="game-kartu-atas">' +
            buatIkonGame(g.id, terkunci) +
            '<div class="game-bintang-mini" aria-label="Bintang terbaik: ' + dataSkor.bintang + ' dari 3">' +
              buatDeretBintangSvg(dataSkor.bintang, 22) +
            '</div>' +
          '</div>' +
          '<h2 style="margin:0;font-size:1.3rem">' + g.judul + '</h2>' +
          '<p style="margin:0;color:var(--teks-lunak);font-size:1rem">' + g.deskripsi + '</p>' +
          (terkunci
            ? '<span class="badge-segera">Segera hadir</span>'
            : '<button type="button" class="btn btn-coral btn-kecil btn-mulai-game" data-game-id="' + g.id + '">Main Sekarang</button>'
          ) +
        '</article>'
      );
    }).join('');

    wadah.innerHTML =
      '<div class="uji-kepala" style="align-items:center">' +
        '<div style="display:flex;align-items:center;gap:14px">' +
          '<h1 id="judul-uji" style="margin:0;font-size:1.75rem">Uji Pemahaman: Main dan Buktikan!</h1>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:12px">' +
          '<div class="uji-total-kotak" style="flex-direction:row;padding:8px 14px;gap:16px">' +
            '<div class="uji-total-item"><span>Total Bintang: <strong>' + totalBintang + ' / 18</strong></span></div>' +
            '<div class="uji-total-item"><span>Total Skor: <strong>' + totalSkor + '</strong></span></div>' +
          '</div>' +
          (jumlahDimainkan >= 6
            ? '<button type="button" id="btn-hasil-akhir" class="btn btn-ungu btn-kecil btn-denyut">Lihat Hasil Akhir</button>'
            : '') +
        '</div>' +
      '</div>' +
      '<section class="panel-perjalanan" aria-labelledby="judul-perjalananmu">' +
        '<div class="perjalanan-atas" style="margin-bottom:8px">' +
          '<h2 id="judul-perjalananmu" style="margin:0;font-size:1.15rem">Perjalananmu &amp; Lencana</h2>' +
          '<span class="perjalanan-info" style="font-size:0.95rem">' + jumlahDimainkan + ' dari 6 game dimainkan (' + persenGame + '%)</span>' +
        '</div>' +
        '<div class="lencana-grid">' + buatDaftarLencanaHtml() + '</div>' +
      '</section>' +
      '<div class="game-hub-grid">' + kartuHtml + '</div>';

    if (typeof window.aturBarBawah === 'function') {
      window.aturBarBawah({
        status: 'Uji Pemahaman (' + jumlahDimainkan + '/6 Game)',
        onKembali: function () { window.location.hash = '#materi'; },
        labelLanjut: jumlahDimainkan >= 6 ? 'LIHAT HASIL AKHIR &#9654;' : 'KE PROFIL &#9654;',
        onLanjut: function () {
          if (jumlahDimainkan >= 6) tampilkanLayarAkhir(wadah);
          else window.location.hash = '#profil';
        }
      });
    }

    const btnHasilAkhir = document.getElementById('btn-hasil-akhir');
    if (btnHasilAkhir) {
      btnHasilAkhir.addEventListener('click', function () {
        tampilkanLayarAkhir(wadah);
      });
    }

    wadah.querySelectorAll('.btn-mulai-game').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-game-id');
        if (modul[id]) {
          if (typeof window.aturBarBawah === 'function') {
            window.aturBarBawah({ sembunyi: true });
          }
          gameAktif = modul[id];
          gameAktif.mulai(wadah, renderHub);
        }
      });
    });
  }

  return {
    siap: true,
    modul: modul,
    renderHub: renderHub,
    hentikan: hentikanGameAktif,
    hitungDimainkan: hitungDimainkan,
    resetSkor: resetSkor
  };
})();
