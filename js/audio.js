/* Pengelola musik latar pentatonik lembut dan efek suara menggunakan Web Audio API */
const SFX = (function () {
  const KUNCI_AUDIO = 'pencernaan_pengaturan_audio';
  let ctx = null;
  let intervalMusik = null;
  let langkahMelodi = 0;

  let pengaturan = {
    musikAktif: false,
    semuaMati: false,
    volume: 0.4
  };

  function muatPengaturan() {
    try {
      const mentah = window.localStorage.getItem(KUNCI_AUDIO);
      if (!mentah) return;
      const data = JSON.parse(mentah);
      if (data && typeof data === 'object') {
        pengaturan.musikAktif = Boolean(data.musikAktif);
        pengaturan.semuaMati = Boolean(data.semuaMati);
        if (typeof data.volume === 'number' && data.volume >= 0 && data.volume <= 1) {
          pengaturan.volume = data.volume;
        }
      }
    } catch (e) {
      // Gunakan nilai awal bila penyimpanan lokal tidak tersedia
    }
  }

  function simpanPengaturan() {
    try {
      window.localStorage.setItem(KUNCI_AUDIO, JSON.stringify(pengaturan));
    } catch (e) {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }
  }

  function siapkanContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function mainkanNada(frekuensi, durasi, tipe, puncakGain, tunda) {
    if (pengaturan.semuaMati || pengaturan.volume <= 0) return;
    const audio = siapkanContext();
    if (!audio) return;

    const mulai = audio.currentTime + (tunda || 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const level = Math.max(0.001, (puncakGain || 0.12) * pengaturan.volume);

    osc.type = tipe || 'sine';
    osc.frequency.setValueAtTime(frekuensi, mulai);

    gain.gain.setValueAtTime(0.0001, mulai);
    gain.gain.exponentialRampToValueAtTime(level, mulai + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, mulai + durasi);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(mulai);
    osc.stop(mulai + durasi + 0.02);
  }

  function play(nama) {
    if (pengaturan.semuaMati || pengaturan.volume <= 0) return;
    if (nama === 'klik') {
      mainkanNada(520, 0.06, 'sine', 0.14, 0);
    } else if (nama === 'benar') {
      mainkanNada(523.25, 0.13, 'triangle', 0.18, 0);
      mainkanNada(659.25, 0.18, 'triangle', 0.2, 0.11);
    } else if (nama === 'salah') {
      mainkanNada(349.23, 0.16, 'sine', 0.14, 0);
      mainkanNada(293.66, 0.22, 'sine', 0.12, 0.13);
    } else if (nama === 'menang') {
      mainkanNada(523.25, 0.14, 'triangle', 0.18, 0);
      mainkanNada(659.25, 0.14, 'triangle', 0.18, 0.12);
      mainkanNada(783.99, 0.16, 'triangle', 0.2, 0.24);
      mainkanNada(1046.5, 0.34, 'triangle', 0.22, 0.38);
    } else if (nama === 'bintang') {
      mainkanNada(880, 0.12, 'sine', 0.16, 0);
      mainkanNada(1174.66, 0.24, 'sine', 0.16, 0.09);
    } else if (nama === 'geser') {
      const audio = siapkanContext();
      if (!audio) return;
      const mulai = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, mulai);
      osc.frequency.exponentialRampToValueAtTime(480, mulai + 0.14);
      gain.gain.setValueAtTime(0.0001, mulai);
      gain.gain.exponentialRampToValueAtTime(0.08 * pengaturan.volume, mulai + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, mulai + 0.15);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(mulai);
      osc.stop(mulai + 0.17);
    }
  }

  /* Melodi pentatonik C mayor lembut ala marimba/lonceng */
  const melodiPentatonik = [
    523.25, 659.25, 783.99, 659.25,
    880.00, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 783.99,
    659.25, 587.33, 523.25, 0
  ];

  function mulaiLoopMusik() {
    if (intervalMusik || !pengaturan.musikAktif || pengaturan.semuaMati) return;
    siapkanContext();
    intervalMusik = window.setInterval(function () {
      if (document.hidden || !pengaturan.musikAktif || pengaturan.semuaMati) return;
      const nada = melodiPentatonik[langkahMelodi % melodiPentatonik.length];
      langkahMelodi += 1;
      if (nada > 0) {
        mainkanNada(nada, 0.28, 'sine', 0.075, 0);
      }
    }, 430);
  }

  function hentikanLoopMusik() {
    if (intervalMusik) {
      window.clearInterval(intervalMusik);
      intervalMusik = null;
    }
  }

  function toggleMusic() {
    pengaturan.musikAktif = !pengaturan.musikAktif;
    pengaturan.semuaMati = !pengaturan.musikAktif;
    simpanPengaturan();
    if (pengaturan.musikAktif) {
      mulaiLoopMusik();
    } else {
      hentikanLoopMusik();
    }
    return pengaturan.musikAktif;
  }

  function startMusicOnUserAction() {
    if (!pengaturan.musikAktif) {
      pengaturan.musikAktif = true;
      pengaturan.semuaMati = false;
      simpanPengaturan();
      mulaiLoopMusik();
    } else if (!pengaturan.semuaMati) {
      mulaiLoopMusik();
    }
    return pengaturan.musikAktif;
  }

  function setVolume(nilai) {
    const v = Math.max(0, Math.min(1, Number(nilai)));
    pengaturan.volume = Number.isNaN(v) ? 0.4 : v;
    simpanPengaturan();
    return pengaturan.volume;
  }

  function toggleMuteAll() {
    pengaturan.semuaMati = !pengaturan.semuaMati;
    simpanPengaturan();
    if (pengaturan.semuaMati) {
      hentikanLoopMusik();
    } else if (pengaturan.musikAktif) {
      mulaiLoopMusik();
    }
    return pengaturan.semuaMati;
  }

  function getStatus() {
    return Object.assign({}, pengaturan);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      hentikanLoopMusik();
    } else if (pengaturan.musikAktif && !pengaturan.semuaMati) {
      mulaiLoopMusik();
    }
  });

  muatPengaturan();
  // Browser baru mengizinkan suara setelah pengguna menyentuh halaman
  document.addEventListener('pointerdown', mulaiLoopMusik, { once: true });

  return {
    play: play,
    toggleMusic: toggleMusic,
    startMusicOnUserAction: startMusicOnUserAction,
    setVolume: setVolume,
    toggleMuteAll: toggleMuteAll,
    getStatus: getStatus
  };
})();
