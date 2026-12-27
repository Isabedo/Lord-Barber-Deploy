(function () {
  'use strict';

  const reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Animaciones de entrada.
  const revealElements = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealElements.forEach((element) => revealObserver.observe(element));
  }

  // Menú móvil.
  const toggle = document.querySelector('.nav-toggle');
  const linksContainer = document.querySelector('.nav-links');
  const closeMobileMenu = () => {
    if (!toggle || !linksContainer) return;
    linksContainer.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  if (toggle && linksContainer) {
    toggle.addEventListener('click', () => {
      const open = !linksContainer.classList.contains('open');
      linksContainer.classList.toggle('open', open);
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    linksContainer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
    document.addEventListener('click', (event) => {
      if (!toggle.contains(event.target) && !linksContainer.contains(event.target)) closeMobileMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMobileMenu();
    });
  }

  // Navegación activa entre páginas.
  const pageName = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const clearActive = () => navLinks.forEach((link) => {
    link.classList.remove('active');
    link.removeAttribute('aria-current');
  });
  const markActive = (link) => {
    clearActive();
    if (link) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  };

  navLinks.forEach((link) => {
    const rawHref = link.getAttribute('href');
    if (!rawHref) return;
    let url;
    try { url = new URL(rawHref, window.location.href); } catch (_) { return; }
    const targetPage = url.pathname.split('/').pop() || 'index.html';
    if (targetPage === pageName && !url.hash && pageName !== 'index.html') markActive(link);
    if (pageName === 'index.html' && targetPage === 'index.html' && url.hash === '#home') {
      link.addEventListener('click', () => markActive(link));
    }
  });

  // En la landing, resaltar Servicios / Nosotros / Ubicación según la sección visible.
  if (pageName === 'index.html' && 'IntersectionObserver' in window) {
    const sectionLinks = navLinks.filter((link) => {
      const href = link.getAttribute('href') || '';
      return href.startsWith('#') && document.querySelector(href);
    });
    const sectionMap = new Map(sectionLinks.map((link) => [link.getAttribute('href').slice(1), link]));
    const sections = Array.from(sectionMap.keys()).map((id) => document.getElementById(id)).filter(Boolean);
    if (sections.length) {
      const sectionObserver = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) markActive(sectionMap.get(visible.target.id));
      }, { rootMargin: '-22% 0px -58% 0px', threshold: [0, 0.1, 0.25, 0.5] });
      sections.forEach((section) => sectionObserver.observe(section));
    }
  }

  // Enlaces desde otras páginas hacia secciones de la landing.
  navLinks.forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (pageName !== 'index.html' && href.includes('index.html#')) {
      const section = href.split('#')[1];
      if (section && window.location.hash === `#${section}`) markActive(link);
    }
  });

  // Cierre suave y desplazamiento de anclas locales.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const selector = link.getAttribute('href');
      if (!selector || selector === '#') return;
      const target = document.querySelector(selector);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', selector);
      markActive(link);
    });
  });

  // Año automático.
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  // Botón volver arriba.
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    const updateBackToTop = () => backToTop.classList.toggle('show', window.scrollY > 400);
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    updateBackToTop();
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  }

  // El formulario de contacto se gestiona en contact.html.
})();
