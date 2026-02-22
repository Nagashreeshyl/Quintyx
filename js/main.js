/* ============================================
   QUINTYX CAPITAL — SHARED JAVASCRIPT
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Navbar scroll effect ── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const onScroll = () => {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run on load
  }

  /* ── Active nav link ── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-links a, .mobile-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ── Hamburger / Mobile menu ── */
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Scroll Reveal (AOS-like, zero dependency) ── */
  const revealEls = document.querySelectorAll('[data-aos]');
  if (revealEls.length) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('aos-animate');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach((el, i) => {
      const delay = el.dataset.aosDelay || 0;
      const anim  = el.dataset.aos || 'fade-up';
      el.style.transitionDelay = `${delay}ms`;
      el.classList.add('aos-init', `aos-${anim}`);
      revealObserver.observe(el);
    });
  }

  /* ── Back to top ── */
  const backBtn = document.querySelector('.back-to-top');
  if (backBtn) {
    window.addEventListener('scroll', () => {
      backBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── Cookie Banner ── */
  const cookieBanner = document.getElementById('cookieBanner');
  const cookieBtn    = document.getElementById('cookieAccept');
  if (cookieBanner && !localStorage.getItem('qcm_cookie_accepted')) {
    setTimeout(() => cookieBanner.classList.add('visible'), 1500);
  }
  if (cookieBtn) {
    cookieBtn.addEventListener('click', () => {
      localStorage.setItem('qcm_cookie_accepted', '1');
      cookieBanner.classList.remove('visible');
    });
  }

  /* ── Hero Particle Canvas ── */
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    initParticles(canvas);
  }

  /* ── Scroll indicator ── */
  const scrollInd = document.querySelector('.scroll-indicator');
  if (scrollInd) {
    scrollInd.addEventListener('click', () => {
      const next = document.querySelector('.section, section');
      if (next) next.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ── Legal sidebar active state ── */
  const legalSections = document.querySelectorAll('.legal-content section[id]');
  const sidebarLinks  = document.querySelectorAll('.legal-sidebar-nav a');
  if (legalSections.length && sidebarLinks.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          sidebarLinks.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    legalSections.forEach(s => sectionObserver.observe(s));
  }

});

/* ────────────────────────────────────
   Particle Canvas (Hero Background)
   ──────────────────────────────────── */
function initParticles(canvas) {
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;

  const PARTICLE_COUNT = Math.min(55, Math.floor(window.innerWidth / 22));
  const CYAN  = '0, 212, 255';
  const SLATE = '74, 111, 165';

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 5;
      this.r  = Math.random() * 1.5 + 0.5;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -(Math.random() * 0.4 + 0.1);
      this.alpha = Math.random() * 0.4 + 0.1;
      this.color = Math.random() > 0.5 ? CYAN : SLATE;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -10) this.reset(false);
      if (this.x < 0)   this.x = W;
      if (this.x > W)   this.x = 0;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
      ctx.fill();
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 120) {
          const alpha = (1 - dist/120) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${CYAN}, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    animId = requestAnimationFrame(loop);
  }

  function init() {
    resize();
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
    cancelAnimationFrame(animId);
    loop();
  }

  window.addEventListener('resize', () => { resize(); }, { passive: true });
  init();
}

/* ────────────────────────────────────
   AOS CSS Injection
   ──────────────────────────────────── */
(function injectAOSStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .aos-init { opacity: 0; }
    .aos-fade-up    { transform: translateY(30px); }
    .aos-fade-right { transform: translateX(-30px); }
    .aos-fade-left  { transform: translateX(30px); }
    .aos-zoom-in    { transform: scale(0.93); }
    .aos-init.aos-animate {
      opacity: 1 !important;
      transform: none !important;
      transition: opacity 0.7s cubic-bezier(0.4,0,0.2,1),
                  transform 0.7s cubic-bezier(0.4,0,0.2,1);
    }
  `;
  document.head.appendChild(style);
})();
