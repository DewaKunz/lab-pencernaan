/* POST /api/hasil: menyimpan ringkasan hasil belajar satu siswa */
const { jalankan, alamat, KUNCI_HASIL } = require('./_penyimpanan');

const GAME = ['kuis-pintar', 'benar-salah', 'cocokkan-organ', 'susun-jalur', 'siapa-aku', 'misi-sehat'];
const MAKS_SISWA = 3000;

function angka(nilai, maks) {
  const n = Math.round(Number(nilai));
  return Number.isFinite(n) ? Math.min(maks, Math.max(0, n)) : 0;
}

function teks(nilai, maks) {
  return typeof nilai === 'string' ? nilai.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, maks) : '';
}

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ pesan: 'Gunakan POST' });

  let b;
  try { b = req.body || {}; } catch (e) { return res.status(400).json({ pesan: 'Data tidak terbaca' }); }
  const id = String(b.id || '');
  const nama = teks(b.nama, 40);
  const kelas = teks(b.kelas, 12).toUpperCase();
  if (!/^[a-z0-9-]{16,40}$/i.test(id) || nama.length < 2 || !kelas) {
    return res.status(400).json({ pesan: 'Nama atau kelas belum benar' });
  }

  try {
    // Satu sekolah sering memakai satu alamat internet, jadi batasnya longgar
    const kunciBatas = 'batas-hasil:' + alamat(req);
    const [lamaMentah, jumlah, , kiriman] = await jalankan([
      ['HGET', KUNCI_HASIL, id],
      ['HLEN', KUNCI_HASIL],
      ['SET', kunciBatas, 0, 'EX', 600, 'NX'],
      ['INCR', kunciBatas]
    ]);
    if (kiriman > 3000 || (!lamaMentah && jumlah >= MAKS_SISWA)) {
      return res.status(429).json({ pesan: 'Terlalu banyak kiriman, coba lagi nanti' });
    }

    // Guru melihat asesmen pertama dan skor terbaik, walau siswa mengulang dari awal
    const lama = lamaMentah ? JSON.parse(lamaMentah) : { asesmen: null, materi: 0, game: {} };
    const skorKiriman = b.game && typeof b.game === 'object' ? b.game : {};
    const game = {};
    GAME.forEach(function (g) {
      const baru = skorKiriman[g];
      const sebelum = lama.game[g];
      if (!baru && !sebelum) return;
      game[g] = {
        skor: Math.max(sebelum ? sebelum.skor : 0, angka(baru && baru.skor, 105)),
        bintang: Math.max(sebelum ? sebelum.bintang : 0, angka(baru && baru.bintang, 3))
      };
    });
    const adaAsesmen = b.asesmen !== null && b.asesmen !== undefined;
    const data = {
      nama: nama,
      kelas: kelas,
      asesmen: lama.asesmen !== null ? lama.asesmen : (adaAsesmen ? angka(b.asesmen, 5) : null),
      materi: Math.max(lama.materi, angka(b.materi, 7)),
      game: game,
      waktu: new Date().toISOString()
    };
    await jalankan([['HSET', KUNCI_HASIL, id, JSON.stringify(data)]]);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Gagal menyimpan hasil:', e.message);
    return res.status(503).json({ pesan: 'Penyimpanan belum siap' });
  }
};
