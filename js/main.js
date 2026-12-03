/* ==========================================================================
   PRAVEEN KUMAR S — AWWWARDS MOTION & INTERACTION ENGINE
   Powered by GSAP 3 + ScrollTrigger + Lenis Smooth Scroll
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';

  if (hasGSAP && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* --------------------------------------------------------------------------
     1. LENIS SMOOTH VERTICAL SCROLLING
     -------------------------------------------------------------------------- */
  let lenis = null;
  if (hasLenis) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.8
    });

    if (hasScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
    }

    if (hasGSAP) {
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  /* --------------------------------------------------------------------------
     2. SMOOTH ANCHOR LINK NAVIGATION
     -------------------------------------------------------------------------- */
  const mobileDrawer = document.getElementById('mobile-drawer');
  const menuToggleBtn = document.getElementById('mobile-menu-toggle');

  const closeMobileDrawer = () => {
    if (mobileDrawer) mobileDrawer.classList.remove('is-open');
    if (menuToggleBtn) menuToggleBtn.setAttribute('aria-expanded', 'false');
  };

  if (menuToggleBtn && mobileDrawer) {
    menuToggleBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      menuToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        closeMobileDrawer();
        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -64, duration: 1.25 });
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  /* --------------------------------------------------------------------------
     3. HEADER STICKY & SCROLL PROGRESS BAR
     -------------------------------------------------------------------------- */
  const siteHeader = document.getElementById('site-header');
  const scrollLine = document.getElementById('scroll-progress-line');

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 40);
    }
    if (scrollLine) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollLine.style.width = `${pct}%`;
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* --------------------------------------------------------------------------
     4. PINK HEARTS CURSOR TRAIL (MOVE, IDLE & CLICK)
     -------------------------------------------------------------------------- */
  const heartPalette = ['#FF6B9E', '#FF8FB1', '#FF4D88', '#FFA3C4'];
  let lastHeartX = -999;
  let lastHeartY = -999;
  let lastHeartTime = 0;
  let pointerX = -999;
  let pointerY = -999;
  let pointerInside = false;

  const spawnPinkHeart = (x, y, isBurst = false) => {
    const heart = document.createElement('span');
    heart.className = 'pink-heart-particle';
    const size = isBurst ? 14 + Math.random() * 6 : 12 + Math.random() * 5;
    const color = heartPalette[Math.floor(Math.random() * heartPalette.length)];
    const angle = isBurst ? Math.random() * Math.PI * 2 : (-Math.PI / 2) + (Math.random() - 0.5) * 1.1;
    const dist = isBurst ? 22 + Math.random() * 28 : 18 + Math.random() * 18;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - (isBurst ? 10 : 12);
    const rot = (Math.random() - 0.5) * 28;
    const rotEnd = rot + (Math.random() - 0.5) * 32;
    const dur = isBurst ? 680 + Math.random() * 240 : 660 + Math.random() * 240;

    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    heart.style.width = `${size}px`;
    heart.style.height = `${size}px`;
    heart.style.setProperty('--heart-dx', `${dx.toFixed(1)}px`);
    heart.style.setProperty('--heart-dy', `${dy.toFixed(1)}px`);
    heart.style.setProperty('--heart-rot', `${rot.toFixed(1)}deg`);
    heart.style.setProperty('--heart-rot-end', `${rotEnd.toFixed(1)}deg`);
    heart.style.setProperty('--heart-scale', isBurst ? '1.15' : '1');
    heart.style.setProperty('--heart-dur', `${dur.toFixed(0)}ms`);

    heart.innerHTML = `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="${color}" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
    document.body.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, dur + 40);
  };

  window.addEventListener('mousemove', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerInside = true;
    const now = performance.now();
    const dist = Math.hypot(e.clientX - lastHeartX, e.clientY - lastHeartY);
    if (now - lastHeartTime > 38 && dist > 12) {
      lastHeartX = e.clientX;
      lastHeartY = e.clientY;
      lastHeartTime = now;
      spawnPinkHeart(e.clientX, e.clientY, false);
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    pointerInside = false;
  });

  // Keep subtle pink hearts floating even when cursor stays stationary
  setInterval(() => {
    if (!pointerInside || pointerX < 0 || pointerY < 0) return;
    if (performance.now() - lastHeartTime > 200) {
      const jitterX = (Math.random() - 0.5) * 10;
      const jitterY = (Math.random() - 0.5) * 10;
      spawnPinkHeart(pointerX + jitterX, pointerY + jitterY, false);
    }
  }, 260);

  window.addEventListener('pointerdown', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    const count = 6;
    for (let i = 0; i < count; i++) {
      spawnPinkHeart(e.clientX, e.clientY, true);
    }
  }, { passive: true });

  /* --------------------------------------------------------------------------
     5. PRELOADER & HERO ENTRANCE CHOREOGRAPHY
     -------------------------------------------------------------------------- */
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloader-bar');

  const runHeroEntrance = () => {
    if (!hasGSAP) {
      if (preloader) preloader.style.display = 'none';
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

    if (preloader && preloaderBar) {
      tl.to(preloaderBar, { width: '100%', duration: 0.55, ease: 'power2.inOut' })
        .to(preloader, { yPercent: -100, duration: 0.75, ease: 'expo.inOut' })
        .set(preloader, { display: 'none' });
    }

    const heroLines = document.querySelectorAll('.hero-section .clip-line');
    if (heroLines.length) {
      const chars = [];
      heroLines.forEach((line) => {
        const square = line.querySelector('.red-square');
        const text = line.textContent.trim();
        line.textContent = '';
        for (const ch of text) {
          const span = document.createElement('span');
          span.className = 'hero-char';
          span.textContent = ch === ' ' ? '\u00A0' : ch;
          line.appendChild(span);
          chars.push(span);
        }
        if (square) line.appendChild(square);
      });

      gsap.set(chars, { yPercent: 120, rotateX: -35, opacity: 0 });
      tl.to(chars, {
        yPercent: 0,
        rotateX: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.032,
        ease: 'power4.out',
        clearProps: 'transform,opacity'
      }, '-=0.35');

      const heroSquare = document.querySelector('.hero-display-name .red-square');
      if (heroSquare) {
        gsap.set(heroSquare, { scale: 0, opacity: 0 });
        tl.to(heroSquare, {
          scale: 1,
          opacity: 1,
          duration: 0.55,
          ease: 'back.out(2.2)',
          clearProps: 'transform,opacity'
        }, '-=0.45');
      }
    }

    const heroFadeEls = document.querySelectorAll('.hero-stagger');
    if (heroFadeEls.length) {
      gsap.set(heroFadeEls, { opacity: 0, y: 24 });
      tl.to(heroFadeEls, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.08,
        clearProps: 'transform'
      }, '-=0.7');
    }

    const heroPortrait = document.querySelector('.hero-portrait-frame');
    if (heroPortrait) {
      gsap.set(heroPortrait, { clipPath: 'inset(100% 0% 0% 0%)' });
      tl.to(heroPortrait, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.15,
        ease: 'expo.inOut',
        clearProps: 'clipPath'
      }, '-=0.95');
    }
  };

  runHeroEntrance();

  /* --------------------------------------------------------------------------
     6. SVG SUBTLE PORTRAIT DISTORTION DRIFT ON HOVER
     -------------------------------------------------------------------------- */
  const heroFrame = document.querySelector('.hero-portrait-frame');
  const turbEl = document.getElementById('crimson-turbulence');
  if (heroFrame && turbEl && hasGSAP) {
    heroFrame.addEventListener('mouseenter', () => {
      gsap.to(turbEl, {
        attr: { baseFrequency: '0.018 0.042' },
        duration: 0.6,
        ease: 'power2.out'
      });
    });
    heroFrame.addEventListener('mouseleave', () => {
      gsap.to(turbEl, {
        attr: { baseFrequency: '0.008 0.015' },
        duration: 0.7,
        ease: 'power2.out'
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. GSAP SCROLLTRIGGER PARALLAX, MASK REVEALS & COUNTERS
     -------------------------------------------------------------------------- */
  if (hasGSAP && hasScrollTrigger) {
    // Hero portrait vertical parallax on scroll
    const heroImg = document.querySelector('.hero-portrait-img');
    if (heroImg) {
      gsap.to(heroImg, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    // Clipped headings across sections
    document.querySelectorAll('.reveal-heading').forEach((heading) => {
      const lines = heading.querySelectorAll('.clip-line');
      if (!lines.length) return;
      gsap.from(lines, {
        yPercent: 115,
        duration: 0.95,
        stagger: 0.1,
        ease: 'power4.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: heading,
          start: 'top 86%',
          once: true
        }
      });
    });

    // Generic editorial staggered fade-up reveals
    document.querySelectorAll('.gsap-reveal').forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });

    // Section 2: Horizontal Scroll Thumbnail Track Scrub
    const marqueeTrack = document.getElementById('thumb-marquee-track');
    if (marqueeTrack) {
      gsap.to(marqueeTrack, {
        x: () => -Math.min(340, marqueeTrack.scrollWidth * 0.22),
        ease: 'none',
        scrollTrigger: {
          trigger: '.thumb-marquee-wrapper',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1
        }
      });
    }

    // Section 3: Purpose & Impact subtle image zoom
    const purposeImg = document.querySelector('.purpose-media img');
    if (purposeImg) {
      gsap.fromTo(
        purposeImg,
        { scale: 1.14 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.purpose-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }

    // Editorial list rows stagger (Projects Archive page)
    const processRows = document.querySelectorAll('.process-row');
    if (processRows.length) {
      gsap.from(processRows, {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.process-list',
          start: 'top 85%',
          once: true
        }
      });
    }

    // Section 5: Selected Projects asymmetrical cards reveal
    document.querySelectorAll('.project-editorial-card').forEach((card) => {
      gsap.from(card, {
        y: 50,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: card,
          start: 'top 86%',
          once: true
        }
      });
    });

    // Section 6: Oversized Experience Counters (e.g. 02, 07, 10)
    document.querySelectorAll('.counter-value').forEach((numEl) => {
      const target = parseInt(numEl.getAttribute('data-target') || '0', 10);
      const pad = numEl.getAttribute('data-pad') !== 'false';
      const state = { val: 0 };

      gsap.to(state, {
        val: target,
        duration: 1.5,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: numEl,
          start: 'top 88%',
          once: true
        },
        onUpdate: () => {
          const rounded = Math.round(state.val);
          numEl.textContent = pad && rounded < 10 ? `0${rounded}` : `${rounded}`;
        }
      });
    });

    // Section 7: Services grid tiles stagger
    const serviceTiles = document.querySelectorAll('.service-tile');
    if (serviceTiles.length) {
      gsap.from(serviceTiles, {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.services-grid',
          start: 'top 85%',
          once: true
        }
      });
    }

    // Section 10: Finale Cinematic Portrait & Brand Scale + Fade
    const finaleImg = document.querySelector('.finale-bg-portrait');
    const finaleTitle = document.querySelector('.finale-brand-wrap');
    if (finaleImg && finaleTitle) {
      gsap.fromTo(
        finaleImg,
        { scale: 1.15, opacity: 0.55 },
        {
          scale: 1.0,
          opacity: 0.92,
          ease: 'none',
          scrollTrigger: {
            trigger: '.finale-section',
            start: 'top bottom',
            end: 'center center',
            scrub: true
          }
        }
      );

      gsap.from(finaleTitle, {
        y: 60,
        opacity: 0,
        duration: 1.1,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: '.finale-section',
          start: 'top 65%',
          once: true
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     8. CREDENTIALS VAULT MODAL (CERTIFICATES, MARKSHEETS & RESUME)
     -------------------------------------------------------------------------- */
  const vaultModal = document.getElementById('credentials-vault-modal');
  const vaultCloseBtn = document.getElementById('vault-close-btn');
  const vaultOpenBtns = document.querySelectorAll('[data-open-vault]');

  const toggleVault = (open) => {
    if (!vaultModal) return;
    vaultModal.classList.toggle('is-open', open);
    vaultModal.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) {
      const dialog = vaultModal.querySelector('.vault-dialog');
      if (dialog) dialog.scrollTop = 0;
    }
    if (lenis) {
      open ? lenis.stop() : lenis.start();
    }
  };

  vaultOpenBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleVault(true);
    });
  });

  if (vaultCloseBtn) {
    vaultCloseBtn.addEventListener('click', () => toggleVault(false));
  }

  if (vaultModal) {
    vaultModal.addEventListener('click', (e) => {
      if (e.target === vaultModal) toggleVault(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && vaultModal.classList.contains('is-open')) {
        toggleVault(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     10. SECTION 9 — WEB3FORMS EDITORIAL CONTACT FORM SUBMISSION
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById('editorial-contact-form');
  const statusBanner = document.getElementById('form-status-banner');
  const submitBtn = document.getElementById('editorial-submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameVal = (document.getElementById('contact-name')?.value || '').trim();
      const emailVal = (document.getElementById('contact-email')?.value || '').trim();
      const messageVal = (document.getElementById('contact-message')?.value || '').trim();

      if (!nameVal || !emailVal || !messageVal) {
        if (statusBanner) {
          statusBanner.textContent = 'Please complete Name, Email, and Message fields.';
          statusBanner.classList.add('is-visible');
        }
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'TRANSMITTING...';
      }

      try {
        const formData = new FormData(contactForm);
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        });
        const data = await res.json();

        if (data.success) {
          contactForm.reset();
          if (statusBanner) {
            statusBanner.textContent = '✓ TRANSMISSION RECEIVED — Praveen will respond within 24 hours.';
            statusBanner.classList.add('is-visible');
          }
        } else {
          throw new Error(data.message || 'Submission failed');
        }
      } catch (err) {
        if (statusBanner) {
          statusBanner.textContent = 'Unable to send right now. Please email praveen542spk@gmail.com directly.';
          statusBanner.classList.add('is-visible');
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'SEND INQUIRY <span>→</span>';
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
     10. ONE-BY-ONE INTERACTIVE CERTIFICATE SPOTLIGHT DECK
     -------------------------------------------------------------------------- */
  const certCard = document.getElementById('cert-spotlight-card');
  const certContent = document.getElementById('cert-spotlight-content');
  const certTag = document.getElementById('cert-spotlight-tag');
  const certTitle = document.getElementById('cert-spotlight-title');
  const certIssuer = document.getElementById('cert-spotlight-issuer');
  const certDesc = document.getElementById('cert-spotlight-desc');
  const certPdfBtn = document.getElementById('cert-spotlight-pdf');
  const certBadgeBtn = document.getElementById('cert-spotlight-badge');
  const certWatermark = document.getElementById('cert-spotlight-watermark');
  const certPrevBtn = document.getElementById('cert-prev-btn');
  const certNextBtn = document.getElementById('cert-next-btn');
  const certCounter = document.getElementById('cert-counter-readout');
  const certPipsWrap = document.getElementById('cert-progress-pips');

  const certificatesList = [
    {
      tag: '2026 · INTERNSHIP',
      title: 'CodeAlpha — Full-Stack Development',
      issuer: 'CodeAlpha · Online Internship Completion',
      desc: 'Engineered and deployed full-stack JavaScript & Node.js applications — Social Media Platform & Community Hub — earning an official internship completion certificate.',
      pdf: 'assets/certificates/codealpha-certificate.pdf'
    },
    {
      tag: '2025 · INTERNSHIP',
      title: 'CodSoft — Web Development',
      issuer: 'CodSoft · Online Internship Completion',
      desc: 'Developed responsive web interfaces and user-focused frontend components using HTML5, CSS3, and modern JavaScript.',
      pdf: 'assets/certificates/codsoft-certificate.pdf'
    },
    {
      tag: 'JUN 2026 · INTERNSHIP',
      title: 'Thiranex — Web Developer Intern',
      issuer: 'Thiranex · Online Internship Completion',
      desc: 'Delivered frontend engineering tasks and accessible web components in a remote team workflow.',
      pdf: 'assets/certificates/thiranex-certificate.pdf'
    },
    {
      tag: '2026 · CERTIFICATION',
      title: 'CodeTantra — C++ Programming',
      issuer: 'CodeTantra Learning Platform · Verified Assessment',
      desc: 'Certified in C++ fundamentals, Object-Oriented Programming (OOP), pointers, memory management, and Standard Template Library (STL).',
      pdf: 'assets/certificates/codetantra-cpp.pdf'
    },
    {
      tag: '2026 · CERTIFICATION',
      title: 'CodeTantra — Data Structures & Algorithms',
      issuer: 'CodeTantra Learning Platform · Verified Assessment',
      desc: 'Certified in Data Structures & Algorithms covering arrays, linked lists, stacks, queues, trees, graphs, sorting, and algorithmic complexity.',
      pdf: 'assets/certificates/codetantra-dsa.pdf'
    },
    {
      tag: '2026 · CERTIFICATION',
      title: 'CodeTantra — Java Programming',
      issuer: 'CodeTantra Learning Platform · Verified Assessment',
      desc: 'Certified in Core Java syntax, Object-Oriented Programming, exception handling, collection frameworks, and multithreading.',
      pdf: 'assets/certificates/codetantra-java.pdf'
    },
    {
      tag: '2026 · CERTIFICATION',
      title: 'CodeTantra — Skill Development Program (SDP)',
      issuer: 'CodeTantra Learning Platform · Verified Assessment',
      desc: 'Completed comprehensive Skill Development Program (SDP) focused on practical software engineering and core programming mastery.',
      pdf: 'assets/certificates/codetantra-sdp.pdf'
    },
    {
      tag: 'JUL 2026 · CREDLY',
      title: 'MongoDB — Basics for Students',
      issuer: 'MongoDB Inc. · Credly Verified Credential',
      desc: 'Certified in MongoDB NoSQL document database architecture, CRUD operations, indexing strategies, and schema modeling.',
      pdf: 'assets/certificates/mongodb-basics.pdf',
      badge: 'https://www.credly.com/badges/b2bb85c0-ebb3-4523-b217-8527dd15af56'
    },
    {
      tag: 'JUL 2026 · CREDLY',
      title: 'MongoDB — AI & Resilient Strategy',
      issuer: 'MongoDB Inc. · Credly Verified Credential',
      desc: 'Certified in leveraging MongoDB for resilient AI data strategies, vector search indexing, and scalable AI application architectures.',
      pdf: 'assets/certificates/mongodb-ai-strategy.pdf',
      badge: 'https://www.credly.com/go/PxnAZG7R'
    },
    {
      tag: 'NOV 2025 · CERTIFICATION',
      title: 'Infosys Springboard — CSS3',
      issuer: 'Infosys Ltd. · Verified Assessment',
      desc: 'Mastered CSS3 layout models, Flexbox, CSS Grid architecture, keyframe animations, and multi-viewport responsiveness.',
      pdf: 'assets/certificates/infosys-css3.pdf'
    },
    {
      tag: 'FEB 2026 · CERTIFICATION',
      title: 'Infosys Springboard — Java Programming',
      issuer: 'Infosys Ltd. · Verified Assessment',
      desc: 'Certified in Java OOP architecture, collections framework, exception handling, and algorithmic problem solving.',
      pdf: 'assets/certificates/infosys-java.pdf'
    },
    {
      tag: 'AUG 2026 · CERTIFICATION',
      title: 'HP LIFE — AI for Beginners',
      issuer: 'HP Foundation · Serial: fa62729a-7e94-4dd9-94ca-d200efa4099f',
      desc: 'Studied artificial intelligence fundamentals, modern enterprise data workflows, and responsible AI implementation.',
      pdf: 'assets/certificates/hp-life-ai-beginners.pdf'
    },
    {
      tag: 'JUL–OCT 2026 · IIT / NPTEL',
      title: 'NPTEL — Cloud Computing',
      issuer: 'NPTEL · 12-Week Course · 4 Credits (Roll: NPTEL26CS150S585126007)',
      desc: 'Completed 12-week NPTEL Cloud Computing certification with 60% consolidated score covering cloud architecture, virtualization, and distributed systems.',
      pdf: 'assets/certificates/nptel-cc.pdf'
    },
    {
      tag: '2025 · IIT / NPTEL',
      title: 'NPTEL — Soft Skills Development',
      issuer: 'National Programme on Technology Enhanced Learning',
      desc: 'Completed structured coursework in workplace communication, technical leadership, and executive presentation delivery.',
      pdf: 'assets/certificates/nptel-certificate.pdf'
    }
  ];

  if (certCard && certContent) {
    let activeCertIdx = 0;
    let isSwitching = false;

    const buildPips = () => {
      if (!certPipsWrap) return;
      certPipsWrap.innerHTML = '';
      certificatesList.forEach((_, idx) => {
        const pip = document.createElement('button');
        pip.type = 'button';
        pip.className = `cert-pip ${idx === activeCertIdx ? 'is-active' : ''}`;
        pip.setAttribute('aria-label', `Certificate ${idx + 1}`);
        pip.addEventListener('click', () => showCert(idx));
        certPipsWrap.appendChild(pip);
      });
    };

    const showCert = (nextIdx) => {
      const normalized = (nextIdx + certificatesList.length) % certificatesList.length;
      if (isSwitching || normalized === activeCertIdx) return;
      isSwitching = true;
      activeCertIdx = normalized;

      certContent.classList.add('is-switching');
      setTimeout(() => {
        const item = certificatesList[activeCertIdx];
        const numLabel = activeCertIdx + 1 < 10 ? `0${activeCertIdx + 1}` : `${activeCertIdx + 1}`;

        if (certTag) certTag.textContent = item.tag;
        if (certTitle) certTitle.textContent = item.title;
        if (certIssuer) certIssuer.textContent = item.issuer;
        if (certDesc) certDesc.textContent = item.desc;
        if (certPdfBtn) certPdfBtn.href = item.pdf;
        if (certWatermark) certWatermark.textContent = numLabel;
        if (certCounter) certCounter.textContent = `${numLabel} / ${certificatesList.length}`;

        if (certBadgeBtn) {
          if (item.badge) {
            certBadgeBtn.href = item.badge;
            certBadgeBtn.style.display = 'inline-flex';
          } else {
            certBadgeBtn.style.display = 'none';
          }
        }

        if (certPipsWrap) {
          certPipsWrap.querySelectorAll('.cert-pip').forEach((pip, idx) => {
            pip.classList.toggle('is-active', idx === activeCertIdx);
          });
        }

        certContent.classList.remove('is-switching');
        isSwitching = false;
      }, 190);
    };

    buildPips();

    // Tap/click anywhere on the spotlight card (excluding action links) to show next certificate
    certCard.addEventListener('click', (e) => {
      if (e.target.closest('a') || e.target.closest('button')) return;
      showCert(activeCertIdx + 1);
    });

    certCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        showCert(activeCertIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showCert(activeCertIdx - 1);
      }
    });

    if (certPrevBtn) certPrevBtn.addEventListener('click', () => showCert(activeCertIdx - 1));
    if (certNextBtn) certNextBtn.addEventListener('click', () => showCert(activeCertIdx + 1));

    // Touch swipe support for mobile users
    let touchStartX = 0;
    certCard.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    certCard.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 45) {
        showCert(diff < 0 ? activeCertIdx + 1 : activeCertIdx - 1);
      }
    }, { passive: true });
  }
});