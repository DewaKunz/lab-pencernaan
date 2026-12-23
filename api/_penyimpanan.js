/* Penghubung ke database Redis (Upstash) lewat REST, tanpa library tambahan */
// Vercel bisa menambah awalan pada nama variabel, jadi dicocokkan dari akhirannya
function cariEnv(akhiran) {
  const nama = Object.keys(process.env).find(function (k) { return akhiran.test(k); });
  return nama && process.env[nama];
}
const url = cariEnv(/(KV_REST_API|REDIS_REST)_URL$/);
const token = cariEnv(/(KV_REST_API|REDIS_REST)_TOKEN$/);

exports.KUNCI_HASIL = 'hasil-siswa';

/* Menjalankan beberapa perintah Redis sekaligus dan mengembalikan daftar hasilnya */
exports.jalankan = async function (perintah) {
  if (!url || !token) throw new Error('Database belum dihubungkan');
  const jawaban = await fetch(url + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(perintah)
  });
  if (!jawaban.ok) throw new Error('Database menjawab ' + jawaban.status);
  return (await jawaban.json()).map(function (h) {
    if (h.error) throw new Error(h.error);
    return h.result;
  });
};

exports.alamat = function (req) {
  return String(req.headers['x-real-ip'] || 'tanpa-alamat');
};
