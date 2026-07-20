/* ==========================================================================
   DEELTJES-ACHTERGROND (canvas)
   Tekent bewegende puntjes die met dunne lijntjes verbinden zodra ze dicht
   genoeg bij elkaar zijn — zoals het "Particles"-effect op coolbackgrounds.io.

   Alles wat je waarschijnlijk wilt aanpassen staat hieronder als constante:
   ========================================================================== */

(() => {
  const canvas = document.getElementById('bg-particles');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  const PARTICLE_COUNT = 70;        // hoeveel puntjes er op het scherm staan
  const MAX_LINE_DISTANCE = 140;    // vanaf welke afstand (px) een lijn niet meer getekend wordt
  const PARTICLE_SPEED = 0.3;       // hoe snel de puntjes bewegen
  const PARTICLE_RADIUS = 2;        // grootte van de puntjes
  const PARTICLE_COLOR = 'rgba(255, 255, 255, 0.7)';
  const LINE_COLOR = '255, 255, 255'; // RGB-waarden (zonder alpha) voor de verbindingslijnen

  const MOUSE_RADIUS = 160;         // hoe ver de invloed van de cursor reikt
  const MOUSE_REPEL_STRENGTH = 6;   // hoe hard puntjes worden weggeduwd (0 = uit)
  const MOUSE_LINE_DISTANCE = 180;  // tot hoever lijntjes naar de cursor getekend worden

  let particles = [];
  const mouse = { x: null, y: null, active: false };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });

  window.addEventListener('mouseleave', () => {
    mouse.active = false;
  });

  // Ook op mobiel/touch: vinger telt als "cursor"
  window.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    if (!touch) return;
    mouse.x = touch.clientX;
    mouse.y = touch.clientY;
    mouse.active = true;
  }, { passive: true });

  window.addEventListener('touchend', () => {
    mouse.active = false;
  });

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * PARTICLE_SPEED,
      vy: (Math.random() - 0.5) * PARTICLE_SPEED,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Posities bijwerken en van de randen laten terugkaatsen
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x <= 0 || p.x >= canvas.width) p.vx *= -1;
      if (p.y <= 0 || p.y >= canvas.height) p.vy *= -1;

      // Zachtjes wegduwen bij de cursor in de buurt
      if (mouse.active && MOUSE_REPEL_STRENGTH > 0) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < MOUSE_RADIUS && distance > 0) {
          const force = (MOUSE_RADIUS - distance) / MOUSE_RADIUS;
          p.x += (dx / distance) * force * MOUSE_REPEL_STRENGTH;
          p.y += (dy / distance) * force * MOUSE_REPEL_STRENGTH;
        }
      }
    }

    // Lijnen tekenen tussen dichtbijzijnde puntjes
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < MAX_LINE_DISTANCE) {
          const opacity = 1 - distance / MAX_LINE_DISTANCE;
          ctx.strokeStyle = `rgba(${LINE_COLOR}, ${opacity * 0.5})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Lijntjes van de cursor naar dichtbijzijnde puntjes
    if (mouse.active) {
      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < MOUSE_LINE_DISTANCE) {
          const opacity = 1 - distance / MOUSE_LINE_DISTANCE;
          ctx.strokeStyle = `rgba(${LINE_COLOR}, ${opacity * 0.6})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      }
    }

    // Puntjes zelf tekenen (boven op de lijnen)
    ctx.fillStyle = PARTICLE_COLOR;
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, PARTICLE_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(step);
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    createParticles();
  });

  resizeCanvas();
  createParticles();
  step();
})();


/* ==========================================================================
   HAMBURGER-MENU (mobiele sidebar)
   Zelfde logica als in js/script.js, hier los toegevoegd omdat about.html
   zijn eigen script laadt i.p.v. script.js.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('hamburger-toggle');
  const navLinks = document.getElementById('nav-links');
  const overlay = document.getElementById('nav-overlay');

  if (!toggle || !navLinks || !overlay) return;

  const openMenu = () => {
    navLinks.classList.add('is-open');
    toggle.classList.add('is-active');
    overlay.classList.add('is-active');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    navLinks.classList.remove('is-open');
    toggle.classList.remove('is-active');
    overlay.classList.remove('is-active');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  overlay.addEventListener('click', closeMenu);

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
});

/* ==========================================================================
   ABOUT-PAGINA — SCROLL-REVEAL (js/about.js)
   Elk tekstblok in de rechterkolom (Helloo, I'm Joey, elke alinea, de
   handtekening) én elk tijdlijn-item verschijnt appart zodra het de viewport
   in scrolt — niet allemaal tegelijk. De bijbehorende animatie-CSS
   (.reveal-on-scroll / .is-visible) staat in css/about.css.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const contentCol = document.querySelector('.about-page-content-col');
  const timelineItems = document.querySelectorAll('.about-page-timeline-item');

  // Directe kind-elementen van de tekstkolom worden los aangesproken,
  // zodat elk blok (alinea, kopje, handtekening, ...) apart animeert.
  const contentItems = contentCol ? Array.from(contentCol.children) : [];
  const elements = [...contentItems, ...timelineItems];

  if (!elements.length) return;

  // Vanaf hoeveel % van een element in beeld moet zijn voordat het verschijnt
  const VISIBLE_THRESHOLD = 0.15;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // eenmalig, niet steeds opnieuw animeren
      }
    });
  }, { threshold: VISIBLE_THRESHOLD });

  elements.forEach((el) => {
    el.classList.add('reveal-on-scroll');
    observer.observe(el);
  });
});