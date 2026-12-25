/* ==========================================================================
   NCTech Interactive Controller
   - Scroll progress bar & sticky header state
   - Accessible mobile menu drawer
   - Hero Pillar Tabs synchronized with real-time 3D orbital core
   - Hardware-accelerated 3D CSS perspective tilt & specular glare on cards
   - Services category filter, NIC accordion, copy-to-clipboard toast
   - Validated project inquiry form -> WhatsApp / Email
   - Scroll reveal & active nav tracking
   ========================================================================== */

(() => {
  'use strict';

  const PHONE_WA = '918849896384';
  const EMAIL_TO = 'hackersahil038@gmail.com';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- Dynamic Year ---------------- */
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- Toast ---------------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2800);
  }

  /* ---------------- Sticky Header & Scroll Progress ---------------- */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  function updateScrollUI() {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 18);
    if (progressBar) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, (y / docH) * 100) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
  }
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ---------------- Mobile Menu Drawer ---------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  function setMenuOpen(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.hidden = !open;
  }
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenuOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ---------------- Hero Tabs <-> 3D Core Sync ---------------- */
  const tabs = Array.from(document.querySelectorAll('.pillar-tab'));
  const panels = Array.from(document.querySelectorAll('.pillar-panel'));

  function activateTab(targetTab) {
    const mode = targetTab.getAttribute('data-pillar') || 'software';
    tabs.forEach((tab) => {
      const sel = tab === targetTab;
      tab.classList.toggle('is-active', sel);
      tab.setAttribute('aria-selected', String(sel));
      tab.setAttribute('tabindex', sel ? '0' : '-1');
    });
    const controlsId = targetTab.getAttribute('aria-controls');
    panels.forEach((panel) => {
      const match = panel.id === controlsId;
      panel.classList.toggle('is-active', match);
      panel.hidden = !match;
    });
    if (window.NCTech3D && typeof window.NCTech3D.setMode === 'function') {
      window.NCTech3D.setMode(mode);
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (index + 1) % tabs.length;
      if (e.key === 'ArrowLeft') nextIdx = (index - 1 + tabs.length) % tabs.length;
      if (nextIdx !== null) {
        e.preventDefault();
        tabs[nextIdx].focus();
        activateTab(tabs[nextIdx]);
      }
    });
  });

  /* ---------------- 3D Perspective Tilt + Specular Glare ---------------- */
  if (finePointer && !prefersReduced) {
    const MAX_TILT = 6.5;
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * (MAX_TILT * 2);
        const rotateX = (0.5 - y) * (MAX_TILT * 2);
        card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
        card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });

    // Dedicated deeper 3D interactive tilt for standalone transparent logos
    document.querySelectorAll('[data-tilt-logo]').forEach((wrap) => {
      const img = wrap.querySelector('img');
      if (!img) return;
      wrap.addEventListener('pointermove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const ry = (x - 0.5) * 26;
        const rx = (0.5 - y) * 20;
        img.style.animation = 'none';
        img.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(14px) scale(1.04)`;
      });
      wrap.addEventListener('pointerleave', () => {
        img.style.transform = '';
        img.style.animation = '';
      });
    });
  }

  /* ---------------- Services Filter ---------------- */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const serviceCards = Array.from(document.querySelectorAll('.service-card'));
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      serviceCards.forEach((card) => {
        const show = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------------- NIC Codes Accordion ---------------- */
  const nicToggle = document.getElementById('nic-toggle');
  const nicPanel = document.getElementById('nic-panel');
  if (nicToggle && nicPanel) {
    nicToggle.addEventListener('click', () => {
      const expanded = nicToggle.getAttribute('aria-expanded') === 'true';
      nicToggle.setAttribute('aria-expanded', String(!expanded));
      nicPanel.hidden = expanded;
    });
  }

  /* ---------------- Copy to Clipboard ---------------- */
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied: ${text}`);
      } catch {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast(`Copied: ${text}`);
      }
    });
  });

  /* ---------------- Inquiry Form Validation & Dispatch ---------------- */
  const form = document.getElementById('inquiry-form');
  const sendEmailBtn = document.getElementById('send-email-btn');
  const feedbackEl = document.getElementById('form-feedback');

  function clearErrors() {
    ['name', 'contact', 'service', 'message'].forEach((k) => {
      const err = document.getElementById(`err-${k}`);
      if (err) err.textContent = '';
    });
    form?.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    if (feedbackEl) feedbackEl.textContent = '';
  }

  function validateForm() {
    clearErrors();
    const nameEl = document.getElementById('client-name');
    const contactEl = document.getElementById('client-contact');
    const serviceEl = document.getElementById('service-select');
    const msgEl = document.getElementById('project-details');

    const values = {
      name: nameEl.value.trim(),
      contact: contactEl.value.trim(),
      service: serviceEl.value.trim(),
      message: msgEl.value.trim(),
    };

    let valid = true;
    if (values.name.length < 2) {
      document.getElementById('err-name').textContent = 'Please enter your name.';
      nameEl.classList.add('is-invalid');
      valid = false;
    }
    if (values.contact.length < 5) {
      document.getElementById('err-contact').textContent = 'Please enter a valid phone number or email.';
      contactEl.classList.add('is-invalid');
      valid = false;
    }
    if (!values.service) {
      document.getElementById('err-service').textContent = 'Please choose a service.';
      serviceEl.classList.add('is-invalid');
      valid = false;
    }
    if (values.message.length < 10) {
      document.getElementById('err-message').textContent = 'Please share a short project description (10+ characters).';
      msgEl.classList.add('is-invalid');
      valid = false;
    }
    return valid ? values : null;
  }

  function buildMessage(values) {
    return [
      'Hello NCTech,',
      '',
      `Name: ${values.name}`,
      `Contact: ${values.contact}`,
      `Service: ${values.service}`,
      '',
      'Project Details:',
      values.message,
    ].join('\n');
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const values = validateForm();
      if (!values) return;
      window.open(`https://wa.me/${PHONE_WA}?text=${encodeURIComponent(buildMessage(values))}`, '_blank', 'noopener,noreferrer');
      if (feedbackEl) feedbackEl.textContent = 'Opening WhatsApp with your project brief ready to send.';
      showToast('WhatsApp message prepared!');
    });
  }

  if (sendEmailBtn) {
    sendEmailBtn.addEventListener('click', () => {
      const values = validateForm();
      if (!values) return;
      const subject = encodeURIComponent(`Project Inquiry: ${values.service} — ${values.name}`);
      const body = encodeURIComponent(buildMessage(values));
      window.location.href = `mailto:${EMAIL_TO}?subject=${subject}&body=${body}`;
      if (feedbackEl) feedbackEl.textContent = 'Opening your email app with your project brief ready to send.';
      showToast('Email draft prepared!');
    });
  }

  /* ---------------- Scroll Reveal ---------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const obs = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -28px 0px' });
    revealEls.forEach((el) => obs.observe(el));
  }

  /* ---------------- Active Nav Link Highlight ---------------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link'));
  const sections = navLinks.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === id));
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    sections.forEach((s) => navObs.observe(s));
  }
})();
