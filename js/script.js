/* ==========================================================================
   NAVBAR SCROLLGEDRAG
   - Krijgt een donkere achtergrond zodra je voorbij de hero-sectie scrolt.
   - Verdwijnt bij het scrollen naar beneden, verschijnt weer bij scrollen
     naar boven (net als bij veel moderne sites).
   Wil je de gevoeligheid aanpassen? Zie SCROLL_THRESHOLD hieronder.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero');

  if (!header || !hero) return;

  // Minimale scrollafstand (in pixels) voordat de navbar reageert.
  // Hoger = minder gevoelig, lager = reageert sneller.
  const SCROLL_THRESHOLD = 10;

  let lastScrollY = window.scrollY;

  const handleScroll = () => {
    const currentScrollY = window.scrollY;
    const heroHeight = hero.offsetHeight;

    // 1. Donkere achtergrond zodra de hero (bijna) uit beeld is
    if (currentScrollY > heroHeight - 100) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }

    // 2. Verbergen bij scrollen naar beneden, tonen bij scrollen naar boven
    const scrollDelta = currentScrollY - lastScrollY;

    if (Math.abs(scrollDelta) > SCROLL_THRESHOLD) {
      const scrollingDown = scrollDelta > 0;
      const pastHeader = currentScrollY > header.offsetHeight;

      if (scrollingDown && pastHeader) {
        header.classList.add('is-hidden');
      } else {
        header.classList.remove('is-hidden');
      }

      lastScrollY = currentScrollY;
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
});

/* ==========================================================================
   HAMBURGER-MENU (mobiele sidebar)
   - Klik op het hamburger-icoon: sidebar schuift in vanaf rechts + icoon
     verandert in een kruis + donkere overlay verschijnt achter de sidebar.
   - Sluit bij: nogmaals klikken op het icoon, klik op de overlay, klik op
     een link in het menu, of de Escape-toets.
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
    document.body.style.overflow = 'hidden'; // voorkomt scrollen van de pagina achter de sidebar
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
   TYPEWRITER-EFFECT VOOR DE HERO-TITEL
   Typt en verwijdert steeds de volgende zin uit TYPING_PHRASES.
   Zinnen toevoegen/wijzigen? Pas gewoon de array hieronder aan.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const target = document.querySelector('.typing-text');

  if (!target) return;

  const TYPING_PHRASES = ['Joey Blokland', 'a student', 'Web developer'];

  const TYPE_SPEED = 90;           // ms per letter tijdens het typen
  const DELETE_SPEED = 50;         // ms per letter tijdens het verwijderen
  const PAUSE_AFTER_TYPE = 1800;   // ms pauze nadat een zin helemaal getypt is
  const PAUSE_AFTER_DELETE = 400;  // ms pauze voordat de volgende zin start

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function tick() {
    const currentPhrase = TYPING_PHRASES[phraseIndex];
    charIndex += isDeleting ? -1 : 1;
    target.textContent = currentPhrase.substring(0, charIndex);

    let delay = isDeleting ? DELETE_SPEED : TYPE_SPEED;

    if (!isDeleting && charIndex === currentPhrase.length) {
      isDeleting = true;
      delay = PAUSE_AFTER_TYPE;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % TYPING_PHRASES.length;
      delay = PAUSE_AFTER_DELETE;
    }

    setTimeout(tick, delay);
  }

  tick();
});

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
   SCROLL-REVEAL VOOR SKILL-CARDS EN DE ROLES-TIMELINE
   Zodra een element in beeld scrolt, krijgt het de klasse .is-visible —
   de eigenlijke animatie (fade + verschuiven) staat in main.css bij
   .skill-card en .roles-item. Hier wordt alleen bepaald WANNEER dat gebeurt.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Voeg hier gerust meer selectors toe als je de animatie ergens anders ook wilt
  const elements = document.querySelectorAll('.skill-card, .roles-item');

  if (!elements.length) return;

  // Vanaf hoeveel % van het element in beeld moet zijn voordat het animeert
  const VISIBLE_THRESHOLD = 0.2;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // eenmalige animatie, niet steeds opnieuw
      }
    });
  }, { threshold: VISIBLE_THRESHOLD });

  elements.forEach((el) => observer.observe(el));
});
