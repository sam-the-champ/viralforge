/* ============================================================
   ViralForge – script.js
   Scroll reveals, navbar, form handling, countdown, confetti
   ============================================================ */

(function () {
  'use strict';

  /* ── Navbar scroll behaviour ── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  /* ── Hamburger / Mobile menu ── */
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Scroll Reveal ── */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ── Counter Animation ── */
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1800;
    const step = 16;
    const increment = target / (duration / step);
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = prefix + (Number.isInteger(target) ? Math.floor(current) : current.toFixed(1)) + suffix;
    }, step);
  }
  const counterEls = document.querySelectorAll('.stat-num[data-target]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        counterObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counterEls.forEach(el => counterObserver.observe(el));

  /* ── Trust ticker duplication (seamless loop) ── */
  const ticker = document.querySelector('.trust-ticker');
  if (ticker) {
    const clone = ticker.cloneNode(true);
    ticker.parentElement.appendChild(clone);
  }

  /* ── Countdown Timer ── */
  function initCountdown(endTime) {
    const update = () => {
      const diff = endTime - Date.now();
      if (diff <= 0) { clearInterval(iv); return; }
      const h  = Math.floor(diff / 3600000);
      const m  = Math.floor((diff % 3600000) / 60000);
      const s  = Math.floor((diff % 60000) / 1000);
      const pad = n => String(n).padStart(2, '0');
      const el = document.getElementById('cd-hours');  if (el) el.textContent = pad(h);
      const em = document.getElementById('cd-mins');   if (em) em.textContent = pad(m);
      const es = document.getElementById('cd-secs');   if (es) es.textContent = pad(s);
    };
    const iv = setInterval(update, 1000);
    update();
  }
  // Run for 4 hours from page load
  initCountdown(Date.now() + 0.5 * 3600000);

  /* ── Order Form Validation & Submission ── */
  const orderForm = document.getElementById('order-form');
  if (orderForm) {
    orderForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      let valid = true;
      const required = orderForm.querySelectorAll('[required]');

      required.forEach(field => {
        const group = field.closest('.form-group');
        if (!field.value.trim()) {
          valid = false;
          group && group.classList.add('error');
        } else {
          group && group.classList.remove('error');
        }
      });

      // Phone validation
      const phone = orderForm.querySelector('[name="phone"]');
      if (phone && phone.value) {
        const cleaned = phone.value.replace(/\s/g, '');
        if (!/^(\+?234|0)[789]\d{9}$/.test(cleaned)) {
          phone.closest('.form-group').classList.add('error');
          const errEl = phone.closest('.form-group').querySelector('.form-error');
          if (errEl) errEl.textContent = 'Enter a valid Nigerian phone number';
          valid = false;
        }
      }

      if (!valid) {
        orderForm.querySelector('.error .form-control')?.focus();
        return;
      }

      const submitBtn = orderForm.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

      try {
        const formData = new FormData(orderForm);
        await fetch(orderForm.action, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });
      } catch (err) {
        // Even on error, redirect (FormSubmit may block CORS)
        console.warn('Form submit note:', err.message);
      } finally {
        window.location.href = 'thank-you.html';
      }
    });

    // Live validation clear
    orderForm.querySelectorAll('.form-control').forEach(field => {
      field.addEventListener('input', () => {
        field.closest('.form-group')?.classList.remove('error');
      });
    });
  }

  /* ── Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ── Confetti on Thank You page ── */
  const canvas = document.getElementById('confetti-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    });

    const COLORS = ['#FFB800','#FF4500','#00C853','#FFFFFF','#FFD54F','#69F0AE'];
    const pieces = [];
    const PIECE_COUNT = 160;

    function rand(a, b) { return a + Math.random() * (b - a); }

    for (let i = 0; i < PIECE_COUNT; i++) {
      pieces.push({
        x: rand(0, canvas.width),
        y: rand(-canvas.height, 0),
        w: rand(8, 18), h: rand(4, 10),
        r: rand(0, Math.PI * 2),
        dr: rand(-0.08, 0.08),
        vx: rand(-2, 2), vy: rand(2, 6),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        opacity: 1
      });
    }

    let frame = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
        ctx.rotate(p.r);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        p.x += p.vx; p.y += p.vy; p.r += p.dr;
        if (p.y > canvas.height) {
          p.y = -20; p.x = rand(0, canvas.width);
        }
        if (frame > 200) p.opacity = Math.max(0, p.opacity - 0.003);
      });
      frame++;
      if (frame < 350) requestAnimationFrame(draw);
    }
    draw();
  }

  /* ── Pricing package highlight on form ── */
  const pkgSelect = document.querySelector('[name="package"]');
  if (pkgSelect) {
    pkgSelect.addEventListener('change', function () {
      document.querySelectorAll('.pricing-card').forEach(card => card.classList.remove('selected'));
      const selected = document.querySelector(`.pricing-card[data-pkg="${this.value}"]`);
      if (selected) selected.style.borderColor = 'var(--gold)';
    });
  }

  /* ── Floating WA button tooltip dismiss on scroll ── */
  const waBtn = document.querySelector('.whatsapp-float');
  if (waBtn) {
    window.addEventListener('scroll', () => {
      // keep visible
    }, { passive: true });
  }

})();
