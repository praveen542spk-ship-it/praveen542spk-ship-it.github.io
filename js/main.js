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
     4. SUBTLE EDITORIAL CURSOR INTERACTION
     -------------------------------------------------------------------------- */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  if (cursorDot && cursorRing && window.matchMedia('(hover: hover)').matches) {
    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
    }, { passive: true });

    const renderCursor = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);

    document.querySelectorAll('a, button, input, select, textarea, .process-row, .service-tile').forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hover'));
    });

    document.querySelectorAll('.project-media-box').forEach((card) => {
      card.addEventListener('mouseenter', () => cursorRing.classList.add('is-view'));
      card.addEventListener('mouseleave', () => cursorRing.classList.remove('is-view'));
    });
  }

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
      gsap.set(heroLines, { yPercent: 115 });
      tl.to(heroLines, {
        yPercent: 0,
        duration: 1.05,
        stagger: 0.11,
        clearProps: 'transform'
      }, '-=0.35');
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

    // Section 4: Creative Process portrait parallax + row stagger
    const processImg = document.querySelector('.process-portrait-sticky img');
    if (processImg) {
      gsap.to(processImg, {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: '.process-section',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    }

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
     8. SECTION 8 — TESTIMONIALS CAROUSEL SWITCHER
     -------------------------------------------------------------------------- */
  const testimonials = [
    {
      quote: 'Praveen approaches full-stack architecture with an uncommon eye for visual rhythm and user psychology. His ability to turn complex workflows into sharp, responsive interfaces stands out immediately.',
      author: 'Arjun Menon',
      role: 'Full-Stack Engineering Mentor · CodeAlpha Cohort'
    },
    {
      quote: 'From Kanban application tracking pipelines to Python voice automation, he consistently delivers production-ready builds with clean code discipline and unmistakable aesthetic precision.',
      author: 'Karthik Subramanian',
      role: 'Product Design Lead · Peer Collaboration'
    },
    {
      quote: 'A rare blend of computer science rigor and editorial art direction. Every component feels intentional, fast, and crafted to the pixel.',
      author: 'Divya Krishnan',
      role: 'Technical Project Reviewer · Web Systems'
    }
  ];

  let activeTestimonial = 0;
  const quoteEl = document.getElementById('testimonial-quote');
  const authorEl = document.getElementById('testimonial-author');
  const roleEl = document.getElementById('testimonial-role');
  const prevQuoteBtn = document.getElementById('testimonial-prev');
  const nextQuoteBtn = document.getElementById('testimonial-next');

  const renderTestimonial = (idx) => {
    if (!quoteEl || !authorEl || !roleEl) return;
    quoteEl.style.opacity = '0';
    setTimeout(() => {
      const item = testimonials[idx];
      quoteEl.textContent = item.quote;
      authorEl.textContent = item.author;
      roleEl.textContent = item.role;
      quoteEl.style.opacity = '1';
    }, 220);
  };

  if (prevQuoteBtn && nextQuoteBtn) {
    prevQuoteBtn.addEventListener('click', () => {
      activeTestimonial = (activeTestimonial - 1 + testimonials.length) % testimonials.length;
      renderTestimonial(activeTestimonial);
    });
    nextQuoteBtn.addEventListener('click', () => {
      activeTestimonial = (activeTestimonial + 1) % testimonials.length;
      renderTestimonial(activeTestimonial);
    });
  }

  /* --------------------------------------------------------------------------
     9. CREDENTIALS VAULT MODAL (CERTIFICATES, MARKSHEETS & RESUME)
     -------------------------------------------------------------------------- */
  const vaultModal = document.getElementById('credentials-vault-modal');
  const vaultCloseBtn = document.getElementById('vault-close-btn');
  const vaultOpenBtns = document.querySelectorAll('[data-open-vault]');

  const toggleVault = (open) => {
    if (!vaultModal) return;
    vaultModal.classList.toggle('is-open', open);
    vaultModal.setAttribute('aria-hidden', open ? 'false' : 'true');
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
});