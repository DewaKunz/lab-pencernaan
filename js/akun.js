/* Masuk siswa (nama dan kelas), pengiriman hasil, dan ruang guru */
const Akun = (function () {
  const KUNCI_SISWA = 'pencernaan_siswa';
  const KUNCI_ANTREAN = 'pencernaan_antrean';
  const cadangan = {};
  let dataGuru = null;
  let kelasDipilih = '';
  let penunda = null;
  let sedangKirim = false;
  const terakhirDikirim = {};

  const GAME = [
    ['kuis-pintar', 'Kuis Pintar'], ['benar-salah', 'Benar/Salah'], ['cocokkan-organ', 'Cocokkan'],
    ['susun-jalur', 'Susun Jalur'], ['siapa-aku', 'Siapa Aku'], ['misi-sehat', 'Misi Sehat']
  ];

  function baca(kunci) {
    try {
      return JSON.parse(window.localStorage.getItem(kunci)) || cadangan[kunci] || null;
    } catch (e) {
      return cadangan[kunci] || null;
    }
  }

  function tulis(kunci, nilai) {
    cadangan[kunci] = nilai;
    try {
      window.localStorage.setItem(kunci, JSON.stringify(nilai));
    } catch (e) {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }
  }

  function aman(teks) {
    return String(teks).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function siswa() {
    const s = baca(KUNCI_SISWA);
    return s && s.aktif ? s : null;
  }

  function buatId() {
    const acak = new Uint8Array(16);
    window.crypto.getRandomValues(acak);
    return Array.from(acak, function (n) { return n.toString(16).padStart(2, '0'); }).join('');
  }

  function rapikan(teks) {
    return teks.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
  }

  function masuk(nama, kelas) {
    const lama = baca(KUNCI_SISWA);
    const sama = lama && lama.nama.toLowerCase() === nama.toLowerCase() && lama.kelas === kelas;
    if (sama) {
      lama.aktif = true;
      tulis(KUNCI_SISWA, lama);
    } else {
      // Anak lain di perangkat yang sama mulai dari awal
      window.hapusSemuaProgres();
      tulis(KUNCI_SISWA, { id: buatId(), nama: nama, kelas: kelas, aktif: true });
    }
    catat();
  }

  function keluar() {
    catat();
    kirimAntrean();
    const s = baca(KUNCI_SISWA);
    if (s) {
      s.aktif = false;
      tulis(KUNCI_SISWA, s);
    }
    window.location.hash = '#masuk';
  }

  /* ---------- Pengiriman hasil: disimpan di antrean sampai internet tersedia ---------- */
  function catat() {
    const s = siswa();
    if (!s || window.location.protocol === 'file:') return;
    const data = Object.assign({ id: s.id, nama: s.nama, kelas: s.kelas }, window.ringkasanBelajar());
    const isi = JSON.stringify(data);
    if (terakhirDikirim[s.id] === isi) return;
    const antrean = baca(KUNCI_ANTREAN) || {};
    antrean[s.id] = data;
    tulis(KUNCI_ANTREAN, antrean);
    window.clearTimeout(penunda);
    penunda = window.setTimeout(kirimAntrean, 1200);
  }

  async function kirimAntrean() {
    if (sedangKirim || window.location.protocol === 'file:') return;
    sedangKirim = true;
    const antrean = baca(KUNCI_ANTREAN) || {};
    for (const id of Object.keys(antrean)) {
      const isi = JSON.stringify(antrean[id]);
      try {
        const jawaban = await window.fetch('/api/hasil', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: isi,
          keepalive: true
        });
        if (!jawaban.ok && jawaban.status !== 400) break;
        terakhirDikirim[id] = isi;
        const kini = baca(KUNCI_ANTREAN) || {};
        // Hasil yang lebih baru mungkin masuk saat pengiriman berjalan
        if (JSON.stringify(kini[id]) === isi) {
          delete kini[id];
          tulis(KUNCI_ANTREAN, kini);
        }
      } catch (e) {
        break;
      }
    }
    sedangKirim = false;
  }

  /* ---------- Halaman masuk ---------- */
  function renderMasuk() {
    const wadah = document.getElementById('masuk-wadah');
    const lama = baca(KUNCI_SISWA);
    wadah.innerHTML =
      '<img src="assets/img/anak-budi-melambai.webp" alt="" class="tokoh masuk-tokoh" width="210" height="326">' +
      '<form class="masuk-kartu" id="form-masuk" autocomplete="off">' +
        '<img src="assets/img/logo.webp" alt="" class="masuk-logo" width="120" height="120">' +
        '<h1 id="judul-masuk">Petualangan Sistem Pencernaan</h1>' +
        '<label for="masuk-nama">Siapa namamu?</label>' +
        '<input id="masuk-nama" class="masuk-input" maxlength="40" placeholder="Tulis namamu" value="' + (lama ? aman(lama.nama) : '') + '">' +
        '<label for="masuk-kelas">Kelas berapa?</label>' +
        '<input id="masuk-kelas" class="masuk-input" maxlength="12" placeholder="Contoh: 5A" value="' + (lama ? aman(lama.kelas) : '') + '">' +
        '<p id="masuk-pesan" class="masuk-pesan" role="alert"></p>' +
        '<button type="submit" class="btn btn-coral btn-mulai-besar">Ayo Masuk!</button>' +
        '<p class="masuk-catatan">Gurumu bisa melihat nama, kelas, dan hasil belajarmu.</p>' +
        '<a href="#guru" class="masuk-tautan-guru">Masuk sebagai guru</a>' +
      '</form>' +
      '<img src="assets/img/anak-aisyah-melambai.webp" alt="" class="tokoh masuk-tokoh" width="210" height="291">';
    document.getElementById('form-masuk').addEventListener('submit', function (e) {
      e.preventDefault();
      const nama = rapikan(document.getElementById('masuk-nama').value);
      const kelas = rapikan(document.getElementById('masuk-kelas').value).toUpperCase();
      const pesan = document.getElementById('masuk-pesan');
      if (nama.length < 2) {
        pesan.textContent = 'Tulis namamu dulu, ya!';
        document.getElementById('masuk-nama').focus();
      } else if (!kelas) {
        pesan.textContent = 'Kelasmu belum diisi, nih!';
        document.getElementById('masuk-kelas').focus();
      } else {
        masuk(nama, kelas);
        window.bukaHalaman('beranda');
      }
    });
  }

  /* ---------- Ruang guru ---------- */
  function renderGuru() {
    if (dataGuru) renderRekap();
    else renderMasukGuru();
  }

  function renderMasukGuru() {
    const wadah = document.getElementById('guru-wadah');
    wadah.className = 'masuk-panggung';
    wadah.innerHTML =
      '<img src="assets/img/guru-melambai.webp" alt="" class="tokoh masuk-tokoh" width="230" height="320">' +
      '<form class="masuk-kartu" id="form-guru">' +
        '<h1 id="judul-guru">Ruang Guru</h1>' +
        '<label for="guru-sandi">Kata sandi guru</label>' +
        '<input id="guru-sandi" class="masuk-input" type="password" autocomplete="current-password">' +
        '<p id="guru-pesan" class="masuk-pesan" role="alert"></p>' +
        '<button type="submit" class="btn btn-ungu btn-mulai-besar">Masuk</button>' +
        '<a href="#masuk" class="masuk-tautan-guru">Kembali ke masuk siswa</a>' +
      '</form>';
    document.getElementById('form-guru').addEventListener('submit', async function (e) {
      e.preventDefault();
      const pesan = document.getElementById('guru-pesan');
      const tombol = e.target.querySelector('button');
      tombol.disabled = true;
      pesan.textContent = 'Sebentar, sedang diperiksa...';
      try {
        const jawaban = await window.fetch('/api/guru', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sandi: document.getElementById('guru-sandi').value })
        });
        const isi = await jawaban.json();
        if (!jawaban.ok) throw new Error(isi.pesan);
        dataGuru = isi.siswa.sort(function (a, b) {
          return a.kelas.localeCompare(b.kelas, 'id', { numeric: true }) || a.nama.localeCompare(b.nama, 'id', { numeric: true });
        });
        kelasDipilih = '';
        renderRekap();
      } catch (err) {
        tombol.disabled = false;
        pesan.textContent = err instanceof TypeError || err instanceof SyntaxError
          ? 'Ruang guru perlu internet dan hanya bisa dibuka dari alamat web.'
          : err.message;
      }
    });
  }

  function siswaTampil() {
    return dataGuru.filter(function (s) { return !kelasDipilih || s.kelas === kelasDipilih; });
  }

  function barisRekap(s, i) {
    const bintang = GAME.reduce(function (n, g) { return n + (s.game[g[0]] ? s.game[g[0]].bintang : 0); }, 0);
    return [String(i + 1), s.nama, s.kelas, s.asesmen === null ? '-' : s.asesmen + '/5', s.materi + '/7']
      .concat(GAME.map(function (g) { return s.game[g[0]] ? String(s.game[g[0]].skor) : '-'; }))
      .concat([bintang + '/18', new Date(s.waktu).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })]);
  }

  const JUDUL_KOLOM = ['No', 'Nama', 'Kelas', 'Asesmen', 'Materi'].concat(GAME.map(function (g) { return g[1]; }), ['Bintang', 'Terakhir']);

  function renderRekap() {
    const wadah = document.getElementById('guru-wadah');
    const daftarKelas = Array.from(new Set(dataGuru.map(function (s) { return s.kelas; })));
    const tampil = siswaTampil();
    wadah.className = 'guru-rekap kartu';
    wadah.innerHTML =
      '<div class="guru-kepala">' +
        '<h1 id="judul-guru">Hasil Belajar Siswa</h1>' +
        '<label>Kelas <select id="guru-kelas" class="masuk-input"><option value="">Semua kelas</option>' +
          daftarKelas.map(function (k) { return '<option' + (k === kelasDipilih ? ' selected' : '') + '>' + aman(k) + '</option>'; }).join('') +
        '</select></label>' +
        '<button type="button" id="btn-unduh-rekap" class="btn btn-coral btn-kecil"' + (tampil.length ? '' : ' disabled') + '>Unduh PDF</button>' +
        '<button type="button" id="btn-keluar-guru" class="btn btn-kuning btn-kecil">Keluar</button>' +
      '</div>' +
      '<p>' + tampil.length + ' siswa. Angka asesmen adalah hasil pertama, skor game adalah yang terbaik.</p>' +
      '<div class="guru-tabel-wrap" tabindex="0" aria-label="Tabel hasil siswa"><table class="guru-tabel"><thead><tr>' +
        JUDUL_KOLOM.map(function (j) { return '<th scope="col">' + j + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
        (tampil.map(function (s, i) {
          return '<tr>' + barisRekap(s, i).map(function (n) { return '<td>' + aman(n) + '</td>'; }).join('') + '</tr>';
        }).join('') || '<tr><td colspan="' + JUDUL_KOLOM.length + '">Belum ada hasil siswa.</td></tr>') +
      '</tbody></table></div>';
    document.getElementById('guru-kelas').addEventListener('change', function (e) {
      kelasDipilih = e.target.value;
      renderRekap();
    });
    document.getElementById('btn-unduh-rekap').addEventListener('click', unduhPdf);
    document.getElementById('btn-keluar-guru').addEventListener('click', function () {
      dataGuru = null;
      window.location.hash = '#masuk';
    });
  }

  /* ---------- Pembuat PDF sederhana (A4 mendatar) tanpa library ---------- */
  function buatPdf(baris, keterangan) {
    const LEBAR = [26, 150, 46, 52, 44, 56, 62, 54, 60, 54, 58, 48, 62];
    const KIRI = 35;
    const TINGGI = 20;
    const PER_HALAMAN = 21;
    const kanvas = document.createElement('canvas').getContext('2d');

    function lebarTeks(teks, ukuran, tebal) {
      kanvas.font = (tebal ? 'bold ' : '') + ukuran + 'px Helvetica, Arial, sans-serif';
      return kanvas.measureText(teks).width;
    }
    // Huruf bawaan PDF hanya mengenal aksara Latin
    function latin(teks) {
      return Array.from(teks).map(function (c) {
        if (c.charCodeAt(0) < 256) return c;
        const dasar = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return dasar.length === 1 && dasar.charCodeAt(0) < 256 ? dasar : '?';
      }).join('');
    }
    function tulisTeks(x, y, teks, ukuran, tebal, warna) {
      return 'BT /' + (tebal ? 'F2' : 'F1') + ' ' + ukuran + ' Tf ' + (warna || '0.18 0.19 0.28') + ' rg ' + x.toFixed(1) + ' ' + y + ' Td (' +
        latin(teks).replace(/[\\()]/g, '\\$&') + ') Tj ET\n';
    }
    function barisTabel(kolom, y, tebal, warna) {
      let x = KIRI;
      return kolom.map(function (teks, i) {
        let t = teks;
        while (lebarTeks(t, 9, tebal) > LEBAR[i] - 8) t = t.replace(/\.\.\.$/, '').slice(0, -1) + '...';
        const posisi = i === 1 ? x + 4 : x + (LEBAR[i] - lebarTeks(t, 9, tebal)) / 2;
        x += LEBAR[i];
        return tulisTeks(posisi, y, t, 9, tebal, warna);
      }).join('');
    }

    const total = LEBAR.reduce(function (a, b) { return a + b; }, 0);
    const jumlahHalaman = Math.ceil(baris.length / PER_HALAMAN);
    const objek = ['<< /Type /Catalog /Pages 2 0 R >>', '',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
    const halaman = [];
    for (let h = 0; h < jumlahHalaman; h += 1) {
      let isi = tulisTeks(KIRI, 550, 'Hasil Belajar: Petualangan Sistem Pencernaan', 17, true);
      isi += tulisTeks(KIRI, 531, keterangan, 10);
      let y = 498;
      isi += '0.37 0.31 0.88 rg ' + KIRI + ' ' + y + ' ' + total + ' ' + TINGGI + ' re f\n' + barisTabel(JUDUL_KOLOM, y + 6, true, '1 1 1');
      baris.slice(h * PER_HALAMAN, (h + 1) * PER_HALAMAN).forEach(function (kolom, i) {
        y -= TINGGI;
        if (i % 2 === 0) isi += '1 0.97 0.89 rg ' + KIRI + ' ' + y + ' ' + total + ' ' + TINGGI + ' re f\n';
        isi += barisTabel(kolom, y + 6, false);
      });
      isi += tulisTeks(KIRI, 30, 'Asesmen: hasil pertama. Skor game: nilai terbaik. Tanda - berarti belum dikerjakan.', 9);
      isi += tulisTeks(KIRI + total - 75, 30, 'Halaman ' + (h + 1) + ' dari ' + jumlahHalaman, 9);
      halaman.push(objek.length + 1);
      objek.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (objek.length + 2) + ' 0 R >>');
      objek.push('<< /Length ' + isi.length + ' >>\nstream\n' + isi + 'endstream');
    }
    objek[1] = '<< /Type /Pages /Count ' + jumlahHalaman + ' /Kids [' + halaman.map(function (n) { return n + ' 0 R'; }).join(' ') + '] >>';

    let pdf = '%PDF-1.4\n';
    const posisi = objek.map(function (o, i) {
      const awal = pdf.length;
      pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n';
      return awal;
    });
    const awalXref = pdf.length;
    pdf += 'xref\n0 ' + (objek.length + 1) + '\n0000000000 65535 f \n' +
      posisi.map(function (p) { return String(p).padStart(10, '0') + ' 00000 n \n'; }).join('') +
      'trailer\n<< /Size ' + (objek.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + awalXref + '\n%%EOF';
    return new Blob([Uint8Array.from(pdf, function (c) { return c.charCodeAt(0); })], { type: 'application/pdf' });
  }

  function unduhPdf() {
    const tampil = siswaTampil();
    const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const pdf = buatPdf(tampil.map(barisRekap), (kelasDipilih ? 'Kelas ' + kelasDipilih : 'Semua kelas') + '  |  ' + tampil.length + ' siswa  |  Diunduh ' + tanggal);
    const tautan = document.createElement('a');
    tautan.href = URL.createObjectURL(pdf);
    tautan.download = 'hasil-belajar-' + (kelasDipilih || 'semua-kelas').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.pdf';
    document.body.appendChild(tautan);
    tautan.click();
    tautan.remove();
    window.setTimeout(function () { URL.revokeObjectURL(tautan.href); }, 10000);
  }

  /* Nama siswa di bagian atas, sekaligus tombol ganti siswa */
  function perbaruiChip() {
    const chip = document.getElementById('btn-siswa');
    const s = siswa();
    chip.hidden = !s;
    if (s) {
      chip.querySelector('span').textContent = s.nama + ' (' + s.kelas + ')';
      chip.setAttribute('aria-label', s.nama + ' kelas ' + s.kelas + ', ganti siswa');
    }
  }

  function pasang() {
    document.getElementById('btn-siswa').addEventListener('click', function () {
      window.tampilkanModalKonfirmasi('Ganti Siswa?', 'Hasil belajarmu sudah disimpan. Teman lain bisa masuk setelah ini.', keluar);
    });
    window.addEventListener('online', kirimAntrean);
    window.addEventListener('pagehide', kirimAntrean);
    kirimAntrean();
  }

  return { siswa: siswa, catat: catat, renderMasuk: renderMasuk, renderGuru: renderGuru, perbaruiChip: perbaruiChip, pasang: pasang };
})();
