/* POST /api/guru: memberi daftar hasil semua siswa jika kata sandi guru benar.
   Kata sandi disimpan di pengaturan Vercel (GURU_SANDI), tidak pernah di kode. */
const crypto = require('crypto');
const { jalankan, alamat, KUNCI_HASIL } = require('./_penyimpanan');

const MAKS_GAGAL = 20;

function sidik(teks) {
  return crypto.createHash('sha256').update(String(teks)).digest();
}

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ pesan: 'Gunakan POST' });

  const sandiBenar = process.env.GURU_SANDI || '';
  if (sandiBenar.length < 8) {
    return res.status(503).json({ pesan: 'Kata sandi guru belum diatur di Vercel.' });
  }
  let sandi;
  try { sandi = (req.body || {}).sandi; } catch (e) { return res.status(400).json({ pesan: 'Data tidak terbaca' }); }

  try {
    const kunciGagal = 'gagal-guru:' + alamat(req);
    // Dihitung sebelum diperiksa supaya tebakan yang dikirim serentak tetap terhitung
    const [, percobaan] = await jalankan([['SET', kunciGagal, 0, 'EX', 900, 'NX'], ['INCR', kunciGagal]]);
    if (percobaan > MAKS_GAGAL) {
      return res.status(429).json({ pesan: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' });
    }
    if (!crypto.timingSafeEqual(sidik(sandi), sidik(sandiBenar))) {
      return res.status(401).json({ pesan: 'Kata sandi belum tepat.' });
    }
    const [semua] = await jalankan([['HVALS', KUNCI_HASIL], ['DEL', kunciGagal]]);
    return res.status(200).json({ siswa: semua.map(function (s) { return JSON.parse(s); }) });
  } catch (e) {
    console.error('Gagal membaca hasil:', e.message);
    return res.status(503).json({ pesan: 'Database belum siap. Periksa pengaturan di Vercel.' });
  }
};
