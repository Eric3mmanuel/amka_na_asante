(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress span');
  const backToTop = document.querySelector('.back-to-top');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Current year
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Accessible mobile navigation
  const closeMenu = () => {
    nav?.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
  };
  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    nav?.classList.toggle('open', !isOpen);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', event => {
    if (nav?.classList.contains('open') && !nav.contains(event.target) && !menuButton?.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeMenu(); closeLightbox(); } });

  // Reveal content as it enters the viewport
  const revealItems = document.querySelectorAll('.reveal, .department-card, .programme-row, .poster');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: '0px 0px -25px 0px' });
    revealItems.forEach((item, index) => {
      item.classList.add('reveal');
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`;
      revealObserver.observe(item);
    });
  } else revealItems.forEach(item => item.classList.add('visible'));

  // Scroll progress, sticky header state and back-to-top
  let scrollTicking = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
    document.documentElement.style.setProperty('--scroll', `${percent}%`);
    header?.classList.toggle('scrolled', window.scrollY > 24);
    backToTop?.classList.toggle('visible', window.scrollY > 520);
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) { window.requestAnimationFrame(updateScroll); scrollTicking = true; }
  }, { passive: true });
  updateScroll();
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  // Highlight the navigation item for the section currently in view
  const navLinks = [...(nav?.querySelectorAll('a[href^="#"]') || [])];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      }
    }), { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Programme rows expand into a direct invitation to connect
  document.querySelectorAll('.programme-row').forEach(row => {
    row.setAttribute('tabindex', '0');
    row.setAttribute('role', 'button');
    row.setAttribute('aria-expanded', 'false');
    const title = row.querySelector('h3')?.textContent?.trim() || 'this programme';
    const toggleRow = () => {
      const expanded = row.classList.toggle('expanded');
      row.setAttribute('aria-expanded', String(expanded));
      let extra = row.querySelector('.programme-extra');
      if (expanded && !extra) {
        extra = document.createElement('div');
        extra.className = 'programme-extra';
        extra.innerHTML = `<span>Interested in ${title}? We would love to hear from you.</span><a href="#connect">Connect with us ↗</a>`;
        row.appendChild(extra);
        extra.querySelector('a').addEventListener('click', event => event.stopPropagation());
      } else if (!expanded && extra) extra.remove();
    };
    row.addEventListener('click', event => { if (!event.target.closest('a')) toggleRow(); });
    row.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleRow(); }
    });
  });

  // Poster gallery lightbox
  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = document.querySelector('.lightbox-image');
  const lightboxCaption = document.querySelector('.lightbox-caption');
  const lightboxClose = document.querySelector('.lightbox-close');
  let previousFocus = null;
  function openLightbox(image, caption) {
    if (!lightbox || !lightboxImage) return;
    previousFocus = document.activeElement;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || caption;
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    lightboxImage?.removeAttribute('src');
    previousFocus?.focus?.();
  }
  document.querySelectorAll('.poster').forEach(poster => {
    const image = poster.querySelector('img');
    const caption = poster.querySelector('figcaption')?.textContent?.replace(/\s+/g, ' ').trim() || image?.alt || 'Campaign poster';
    if (!image) return;
    poster.setAttribute('tabindex', '0');
    poster.setAttribute('role', 'button');
    poster.setAttribute('aria-label', `View poster: ${caption}`);
    poster.addEventListener('click', () => openLightbox(image, caption));
    poster.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openLightbox(image, caption); } });
  });
  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });

  // Floating appointment booking widget (WhatsApp + direct call)
  const appointmentTrigger = document.querySelector('.appointment-trigger');
  const appointmentPanel = document.querySelector('#appointment-panel');
  const appointmentClose = document.querySelector('.appointment-close');
  const setAppointmentOpen = open => {
    if (!appointmentTrigger || !appointmentPanel) return;
    appointmentPanel.hidden = !open;
    appointmentTrigger.setAttribute('aria-expanded', String(open));
    appointmentTrigger.querySelector('.appointment-trigger-label').textContent = open ? 'Appointment options' : 'Book an appointment';
    if (open) appointmentClose?.focus();
  };
  appointmentTrigger?.addEventListener('click', () => {
    setAppointmentOpen(appointmentTrigger.getAttribute('aria-expanded') !== 'true');
  });
  appointmentClose?.addEventListener('click', () => {
    setAppointmentOpen(false);
    appointmentTrigger?.focus();
  });
  document.addEventListener('click', event => {
    if (appointmentPanel && !appointmentPanel.hidden && !event.target.closest('#appointment-widget')) setAppointmentOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && appointmentPanel && !appointmentPanel.hidden) {
      setAppointmentOpen(false);
      appointmentTrigger?.focus();
    }
  });

  // Keep the fixed booking control from covering the founder's portrait on phones.
  const heroVisualSection = document.querySelector('.hero-visual');
  const appointmentWidget = document.querySelector('#appointment-widget');
  if (heroVisualSection && appointmentWidget && 'IntersectionObserver' in window) {
    const mobilePortraitObserver = new IntersectionObserver(entries => {
      if (window.matchMedia('(max-width: 700px)').matches) {
        appointmentWidget.classList.toggle('mobile-portrait-clear', entries[0].isIntersecting);
      } else {
        appointmentWidget.classList.remove('mobile-portrait-clear');
      }
    }, { threshold: 0.18 });
    mobilePortraitObserver.observe(heroVisualSection);
    window.addEventListener('resize', () => {
      if (!window.matchMedia('(max-width: 700px)').matches) {
        appointmentWidget.classList.remove('mobile-portrait-clear');
      }
    }, { passive: true });
  }

  // Subtle pointer-follow movement on the hero portrait (desktop only)
  const heroVisual = document.querySelector('.hero-visual');
  const heroFrame = document.querySelector('.photo-frame');
  if (heroVisual && heroFrame && window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
    heroVisual.addEventListener('pointermove', event => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroFrame.style.transform = `rotate(${2 + x * 2}deg) translate(${x * 9}px, ${y * 9}px)`;
    });
    heroVisual.addEventListener('pointerleave', () => { heroFrame.style.transform = 'rotate(2deg)'; });
  }
})();
