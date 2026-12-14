// SiarDana — Efek dekoratif: latar 3D bergeser mengikuti kursor dan hero miring tipis.
// Tidak memengaruhi fungsi apa pun; dimatikan di layar sentuh dan saat "kurangi gerakan" aktif.
'use strict';

(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover)').matches;
  if (calm) return;

  // Paralaks: posisi kursor (-0,5 … 0,5) diteruskan ke CSS sebagai --mx dan --my
  const bg = $('bg3d');
  let frame = 0;
  addEventListener('pointermove', (e) => {
    if (frame || !bg) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      bg.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
      bg.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
    });
  }, { passive: true });

  // Hero miring mengikuti kursor, maksimal 3 derajat
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const MAX_TILT = 3;
  hero.addEventListener('pointermove', (e) => {
    const box = hero.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    hero.style.setProperty('--ry', (x * MAX_TILT * 2).toFixed(2) + 'deg');
    hero.style.setProperty('--rx', (-y * MAX_TILT * 2).toFixed(2) + 'deg');
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.setProperty('--rx', '0deg');
    hero.style.setProperty('--ry', '0deg');
  });
})();
