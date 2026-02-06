(() => {
  const $ = (s, el=document) => el.querySelector(s);
  const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));

  // Year
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Header solid on scroll
  const header = $('[data-header]');
  const setHeader = () => {
    if (!header) return;
    const solid = window.scrollY > 30;
    header.classList.toggle('is-solid', solid);
  };
  setHeader();
  window.addEventListener('scroll', setHeader, { passive: true });

  // Drawer
  const burger = $('[data-burger]');
  const drawer = $('[data-drawer]');
  const closeBtn = $('[data-drawer-close]');

  const openDrawer = () => {
    if (!drawer) return;
    drawer.hidden = false;
    burger?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };
  const closeDrawer = () => {
    if (!drawer) return;
    drawer.hidden = true;
    burger?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  burger?.addEventListener('click', () => {
    const expanded = burger.getAttribute('aria-expanded') === 'true';
    expanded ? closeDrawer() : openDrawer();
  });
  closeBtn?.addEventListener('click', closeDrawer);
  drawer?.addEventListener('click', (e) => { if (e.target === drawer) closeDrawer(); });
  $$('[data-drawer-link]').forEach(a => a.addEventListener('click', closeDrawer));

  // Smooth scroll
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 74;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  // Hero background rotation
  const hero = $('[data-hero]');
  const bg = hero?.querySelector('.hero__bg');
  const heroImgs = [
    '/assets/img/hero-1.png',
    '/assets/img/hero-2.jpg',
    '/assets/img/hero-3.png',
  ];
  let heroIdx = 0;

  const setHero = (idx) => {
    if (!bg) return;
    bg.style.opacity = '0';
    window.setTimeout(() => {
      bg.style.backgroundImage = `url('${heroImgs[idx]}')`;
      bg.style.opacity = '1';
    }, 220);
  };
  if (bg) {
    bg.style.backgroundImage = `url('${heroImgs[0]}')`;
    window.setInterval(() => {
      heroIdx = (heroIdx + 1) % heroImgs.length;
      setHero(heroIdx);
    }, 6500);
  }

  // Simple slider factory (dots + next/prev with swipe)
  function mountSlider(root, slides, renderSlide) {
    const track = root.querySelector('[data-track]');
    const dotsWrap = root.querySelector('[data-dots]');
    if (!track || !dotsWrap) return;

    track.innerHTML = '';
    dotsWrap.innerHTML = '';

    slides.forEach((s, i) => {
      const el = renderSlide(s);
      el.classList.add('slide');
      track.appendChild(el);

      const dot = document.createElement('button');
      dot.className = 'dot';
      dot.type = 'button';
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => go(i));
      dotsWrap.appendChild(dot);
    });

    let idx = 0;
    const dots = Array.from(dotsWrap.children);

    const go = (i) => {
      idx = Math.max(0, Math.min(i, slides.length - 1));
      track.style.transform = `translateX(${-idx * 100}%)`;
      dots.forEach((d, di) => d.classList.toggle('is-active', di === idx));
    };

    // initial
    go(0);

    // swipe
    let startX = 0, currentX = 0, isDown = false;
    const onDown = (x) => { isDown = true; startX = x; currentX = x; };
    const onMove = (x) => { if (!isDown) return; currentX = x; };
    const onUp = () => {
      if (!isDown) return;
      const dx = currentX - startX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) go(idx + 1);
        else go(idx - 1);
      }
      isDown = false;
    };

    track.addEventListener('pointerdown', (e) => { track.setPointerCapture(e.pointerId); onDown(e.clientX); });
    track.addEventListener('pointermove', (e) => onMove(e.clientX));
    track.addEventListener('pointerup', onUp);
    track.addEventListener('pointercancel', onUp);

    // auto
    window.setInterval(() => go((idx + 1) % slides.length), 8000);
  }

  // Testimonials data
  const testimonials = [
    {
      text: "The snow and ice storm brought us tree damage to our roof, so I called OnPoint to come help us through the process. They made the dealings with our insurance carrier more manageable and helped us every step of the way. We decided to replace the entire roof, and their work was top notch. I highly recommend these guys. We are going to call them back for some other renovation work in the future. You should call them, too.",
      who: "Andrew Ivey",
      stars: 5
    },
    {
      text: "Great communication, fair pricing, and the crew kept everything clean. The new roof looks amazing.",
      who: "Local Homeowner",
      stars: 5
    },
    {
      text: "They documented everything clearly and walked us through options without pressure. Highly recommend.",
      who: "Georgia Customer",
      stars: 5
    }
  ];

  const tRoot = document.querySelector('[data-slider="testimonials"]');
  if (tRoot) {
    mountSlider(tRoot, testimonials, (t) => {
      const el = document.createElement('div');
      const stars = '★★★★★'.slice(0, t.stars);
      el.innerHTML = `
        <p>${t.text}</p>
        <div class="who">
          <span>${t.who}</span>
          <span class="stars" aria-label="${t.stars} stars">${stars}</span>
        </div>`;
      return el;
    });
  }

  // FAQ data
  const faqs = [
    { q: "What areas do you service?", a: "We proudly serve residential and commercial customers throughout Georgia." },
    { q: "Do you offer warranties?", a: "Yes — warranty options vary by material and scope. We’ll explain coverage with your quote." },
    { q: "Do you help with insurance claims?", a: "Absolutely. We document storm damage and help you navigate the claim process." },
    { q: "How fast can you come out?", a: "Most inspections can be scheduled within 24–48 hours depending on demand and weather." },
    { q: "Can you do both roofing and renovations?", a: "Yes — we handle roofing plus interior/exterior renovation projects." },
  ];

  const fRoot = document.querySelector('[data-slider="faq"]');
  if (fRoot) {
    mountSlider(fRoot, faqs, (item) => {
      const el = document.createElement('div');
      el.innerHTML = `
        <h3 style="margin:0 0 10px; font-size:22px;">
          <span style="color:#ef4444; font-weight:900; margin-right:10px;">?</span>${item.q}
        </h3>
        <div style="display:flex; gap:10px; align-items:flex-start; color:#5b6473; font-size:18px; line-height:1.6;">
          <span style="color:#16a34a; font-weight:900;">✓</span>
          <span>${item.a}</span>
        </div>`;
      return el;
    });
  }
})();
