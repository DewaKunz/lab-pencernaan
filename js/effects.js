/* Efek visual: konfeti canvas, animasi bintang/getar/pop, dan ekspresi SVG Lambi */
const Effects = (function () {
  function gerakMinimalAktif() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function confetti() {
    if (gerakMinimalAktif()) return;

    const warna = ['#FF7A59', '#FFC93C', '#2EC4B6', '#7B6CF6', '#FF8FAB', '#2BB673'];
    const canvas = document.createElement('canvas');
    canvas.className = 'konfeti-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }

    const partikel = [];
    for (let i = 0; i < 65; i += 1) {
      partikel.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 160,
        w: 8 + Math.random() * 6,
        h: 10 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 4,
        vy: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        warna: warna[i % warna.length]
      });
    }

    let frame = 0;
    const maksFrame = 150;

    function gambar() {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      partikel.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.warna;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      if (frame < maksFrame) {
        window.requestAnimationFrame(gambar);
      } else {
        canvas.remove();
      }
    }

    window.requestAnimationFrame(gambar);
  }

  function terapkanKelasSementara(el, namaKelas, durasi) {
    if (!el || gerakMinimalAktif()) return;
    el.classList.remove(namaKelas);
    void el.offsetWidth;
    el.classList.add(namaKelas);
    window.setTimeout(function () {
      el.classList.remove(namaKelas);
    }, durasi || 450);
  }

  function bintangBerkilau(el) {
    terapkanKelasSementara(el, 'efek-bintang-kilau', 650);
  }

  function getarSalah(el) {
    terapkanKelasSementara(el, 'efek-getar-halus', 420);
  }

  function popKlik(el) {
    terapkanKelasSementara(el, 'efek-pop', 220);
  }

  function lambiSvg(ekspresi, ukuran) {
    const size = ukuran || 74;
    let mata = '<circle cx="96" cy="96" r="11" fill="#2D3047"/><circle cx="134" cy="96" r="11" fill="#2D3047"/><circle cx="100" cy="91" r="4" fill="#FFFFFF"/><circle cx="138" cy="91" r="4" fill="#FFFFFF"/>';
    let mulut = '<path d="M100 116c7 11 23 11 30 0" fill="none" stroke="#2D3047" stroke-width="5" stroke-linecap="round"/>';
    let kelasAnim = '';

    if (ekspresi === 'senang') {
      mata = '<path d="M84 98c4-9 18-9 22 0M124 98c4-9 18-9 22 0" fill="none" stroke="#2D3047" stroke-width="5.5" stroke-linecap="round"/>';
      mulut = '<path d="M97 114c8 15 28 15 36 0z" fill="#EF476F" stroke="#2D3047" stroke-width="4" stroke-linejoin="round"/>';
    } else if (ekspresi === 'menyemangati') {
      mata = '<circle cx="96" cy="96" r="10" fill="#2D3047"/><circle cx="134" cy="96" r="10" fill="#2D3047"/><circle cx="100" cy="92" r="3.5" fill="#FFFFFF"/><circle cx="138" cy="92" r="3.5" fill="#FFFFFF"/>';
      mulut = '<path d="M103 118c6 6 18 6 24 0" fill="none" stroke="#2D3047" stroke-width="4.5" stroke-linecap="round"/>';
    } else if (ekspresi === 'menari') {
      mata = '<path d="M84 98c4-9 18-9 22 0M124 98c4-9 18-9 22 0" fill="none" stroke="#2D3047" stroke-width="5.5" stroke-linecap="round"/>';
      mulut = '<path d="M97 114c8 15 28 15 36 0z" fill="#EF476F" stroke="#2D3047" stroke-width="4" stroke-linejoin="round"/>';
      kelasAnim = ' lambi-menari';
    }

    return (
      '<svg class="lambi-ikon' + kelasAnim + '" viewBox="0 0 220 220" width="' + size + '" height="' + size + '" aria-label="Maskot Lambi ' + (ekspresi || '') + '">' +
        '<path d="M84 30c0-10 7-17 16-17s16 7 16 17v14c33 3 60 27 63 63 3 39-24 72-66 72-31 0-55-14-66-35-7-13-4-29 8-36 10-6 21-1 25 10 4 11 14 17 28 17 20 0 34-14 34-31 0-20-17-34-41-34-10 0-17-7-17-17V30z" fill="#FF8FAB" stroke="#2D3047" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M52 108c-16-12-26-26-22-39 3-9 13-10 18-3 5 8 7 19 14 27" fill="#FF8FAB" stroke="#2D3047" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M174 112c14 8 22 20 17 30-4 8-14 8-20 1" fill="#FF8FAB" stroke="#2D3047" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        mata +
        '<ellipse cx="80" cy="112" rx="9" ry="5" fill="#FF7A59" opacity="0.65"/>' +
        '<ellipse cx="150" cy="112" rx="9" ry="5" fill="#FF7A59" opacity="0.65"/>' +
        mulut +
      '</svg>'
    );
  }

  return {
    confetti: confetti,
    bintangBerkilau: bintangBerkilau,
    getarSalah: getarSalah,
    popKlik: popKlik,
    lambiSvg: lambiSvg
  };
})();

const EfekVisual = {
  siap: true,
  konfeti: Effects.confetti
};
