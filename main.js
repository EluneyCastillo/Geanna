/* ══════════════════════════════════════
   PÉTALOS — Canvas 2D
══════════════════════════════════════ */
(function initPetals() {
  const canvas = document.getElementById('petals');
  const ctx    = canvas.getContext('2d');

  const COLORS = ['#C97B84', '#D9949A', '#E8B4B8', '#F2D9DC', '#ECC8CC'];
  const COUNT  = 28;

  let petals = [];
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randomPetal(initial) {
    const size  = Math.random() * 5 + 4;
    const delay = initial ? Math.random() * H : -size;
    return {
      x:      Math.random() * W,
      y:      delay,
      size,
      color:  COLORS[Math.floor(Math.random() * COLORS.length)],
      speed:  Math.random() * 0.6 + 0.35,
      drift:  (Math.random() - 0.5) * 0.4,
      angle:  Math.random() * Math.PI * 2,
      spin:   (Math.random() - 0.5) * 0.03,
      alpha:  Math.random() * 0.4 + 0.25,
      round:  Math.random() > 0.5, // circle or diamond
    };
  }

  function init() {
    resize();
    petals = Array.from({ length: COUNT }, () => randomPetal(true));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    for (const p of petals) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;

      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Petal shape (soft diamond)
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.quadraticCurveTo(p.size * 0.6,  0, 0,  p.size);
        ctx.quadraticCurveTo(-p.size * 0.6, 0, 0, -p.size);
        ctx.fill();
      }

      ctx.restore();

      // Move
      p.y    += p.speed;
      p.x    += p.drift;
      p.angle += p.spin;

      // Recycle when they fall off screen
      if (p.y > H + 20) {
        Object.assign(p, randomPetal(false));
        p.y = -p.size;
      }
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  init();
  draw();
})();


/* ══════════════════════════════════════
   SLIDER — Navegación entre slides
══════════════════════════════════════ */
(function initSlider() {
  const slides    = Array.from(document.querySelectorAll('.slide'));
  const dotsEl    = document.getElementById('dots');
  const btnPrev   = document.getElementById('btn-prev');
  const btnNext   = document.getElementById('btn-next');
  const bar       = document.getElementById('progress-bar');
  const labelEl   = document.getElementById('slide-label');

  // Slide names (shown in the top label)
  const LABELS = ['Cover', 'A letter', 'Memories', 'Why', 'The end'];

  let current   = 0;
  let animating = false;

  // ── Create dots ──
  slides.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.className   = 'dot' + (i === 0 ? ' active' : '');
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-label', `Go to ${LABELS[i]}`);
    btn.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(btn);
  });

  // ── Update UI ──
  function updateUI() {
    const dots = dotsEl.querySelectorAll('.dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === current));

    btnPrev.disabled = current === 0;
    btnNext.disabled = current === slides.length - 1;

    const pct = slides.length <= 1 ? 100 : (current / (slides.length - 1)) * 100;
    bar.style.width = pct + '%';

    const n = String(current + 1).padStart(2, '0');
    const t = String(slides.length).padStart(2, '0');
    labelEl.textContent = `${n} / ${t}  ${LABELS[current] || ''}`;
  }

  // ── Go to a slide ──
  function goTo(idx) {
    if (idx === current || animating) return;
    animating = true;

    const prev = slides[current];
    const next = slides[idx];

    // Prepare next slide off-screen
    next.classList.remove('active', 'exit-up');
    next.classList.add('enter-below');

    // Force reflow so transition plays
    void next.offsetHeight;

    // Remove current slide
    prev.classList.add('exit-up');
    prev.classList.remove('active');

    // Activate next slide
    next.classList.remove('enter-below');
    next.classList.add('active');

    current = idx;
    updateUI();

    // Clean up classes after transition
    const duration = 650; // must match --duration in CSS
    setTimeout(() => {
      prev.classList.remove('exit-up');
      animating = false;
    }, duration);
  }

  // ── Buttons ──
  btnPrev.addEventListener('click', () => goTo(current - 1));
  btnNext.addEventListener('click', () => goTo(current + 1));

  // ── Keyboard ──
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goTo(current + 1);
    if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   goTo(current - 1);
  });

  // ── Touch swipe ──
  let touchStartX = 0;
  let touchStartY = 0;

  document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    const dx = touchStartX - e.changedTouches[0].clientX;
    const dy = touchStartY - e.changedTouches[0].clientY;
    // Only if swipe is more horizontal than vertical
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      dx > 0 ? goTo(current + 1) : goTo(current - 1);
    }
  }, { passive: true });

  // ── Initial state ──
  slides[0].classList.add('active');
  updateUI();
})();
