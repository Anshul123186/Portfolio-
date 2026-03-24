/* ============================================
   PORTFOLIO – Anshul Kumar
   script.js — Animations, Canvas, Interactivity
   ============================================ */

(function () {
  'use strict';

  /* ------------------------------------------------
     1. ANIMATED STAR BACKGROUND (Canvas)
     ------------------------------------------------ */
  const canvas = document.getElementById('star-canvas');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let mouseX = 0;
  let mouseY = 0;
  const STAR_COUNT = 220;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createStars() {
    stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.8 + 0.3,
        alpha: Math.random() * 0.8 + 0.2,
        speed: Math.random() * 0.3 + 0.05,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinkleDir: Math.random() > 0.5 ? 1 : -1,
      });
    }
  }

  function drawStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const parallaxX = (mouseX - canvas.width / 2) * 0.008;
    const parallaxY = (mouseY - canvas.height / 2) * 0.008;

    for (const star of stars) {
      // Twinkle
      star.alpha += star.twinkleSpeed * star.twinkleDir;
      if (star.alpha >= 1) { star.alpha = 1; star.twinkleDir = -1; }
      if (star.alpha <= 0.15) { star.alpha = 0.15; star.twinkleDir = 1; }

      // Slow drift
      star.y -= star.speed;
      if (star.y < -5) {
        star.y = canvas.height + 5;
        star.x = Math.random() * canvas.width;
      }

      const px = star.x + parallaxX * star.radius;
      const py = star.y + parallaxY * star.radius;

      ctx.beginPath();
      ctx.arc(px, py, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 220, 255, ${star.alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(drawStars);
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    createStars();
  });

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  resizeCanvas();
  createStars();
  drawStars();

  /* ------------------------------------------------
     2. SCROLL FADE-IN ANIMATION
     ------------------------------------------------ */
  const fadeElements = document.querySelectorAll('.fade-in');

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.15,
  };

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  fadeElements.forEach((el) => fadeObserver.observe(el));

  /* ------------------------------------------------
     2b. TIMELINE ITEMS SLIDE-IN
     ------------------------------------------------ */
  const timelineItems = document.querySelectorAll('.timeline-item');

  const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        timelineObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  timelineItems.forEach((el) => timelineObserver.observe(el));

  /* ------------------------------------------------
     2c. STAGGERED REVEAL FOR GRID CHILDREN
     ------------------------------------------------ */
  function staggerGridChildren() {
    const grids = document.querySelectorAll(
      '.skills-grid, .projects-grid, .cert-grid, .achievements-grid, .extra-grid, .gallery-grid'
    );

    grids.forEach((grid) => {
      const children = grid.children;
      for (let i = 0; i < children.length; i++) {
        children[i].style.transitionDelay = `${i * 0.08}s`;
      }
    });
  }
  staggerGridChildren();

  /* ------------------------------------------------
     3. NAVBAR – Mobile Hamburger Toggle
     ------------------------------------------------ */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close nav on link click (mobile)
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  /* ------------------------------------------------
     4. ANIMATED COUNTERS
     ------------------------------------------------ */
  const counters = document.querySelectorAll('.counter-value');
  let countersAnimated = false;

  function animateCounters() {
    if (countersAnimated) return;

    counters.forEach((counter) => {
      const target = parseInt(counter.getAttribute('data-target'), 10);
      const duration = 2000; // ms
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        counter.textContent = '#' + current;
        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = '#' + target;
          // Trigger pulse animation when done
          counter.classList.add('counted');
        }
      }

      requestAnimationFrame(updateCounter);
    });

    countersAnimated = true;
  }

  // Trigger counters when achievements section is in view
  const achievementsSection = document.getElementById('achievements');
  if (achievementsSection) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounters();
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    counterObserver.observe(achievementsSection);
  }

  /* ------------------------------------------------
     5. SCREENSHOT MODAL
     ------------------------------------------------ */
  const modal = document.getElementById('modal');
  const modalImg = document.getElementById('modalImg');
  const modalClose = document.getElementById('modalClose');
  const galleryItems = document.querySelectorAll('.gallery-item');

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const imgSrc = item.getAttribute('data-img');
      if (imgSrc) {
        modalImg.src = imgSrc;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => { modalImg.src = ''; }, 350);
  }

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });

  /* ------------------------------------------------
     6. CONTACT FORM (Frontend-only)
     ------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = contactForm.querySelector('button');
    const originalText = btn.textContent;
    btn.textContent = 'Message Sent ✓';
    btn.style.pointerEvents = 'none';

    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.pointerEvents = '';
      contactForm.reset();
    }, 2500);
  });

  /* ------------------------------------------------
     7. NAVBAR SCROLL EFFECT + SCROLL PROGRESS BAR
     ------------------------------------------------ */
  const navbar = document.querySelector('.navbar');

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progressPercent = maxScroll > 0 ? (currentScroll / maxScroll) * 100 : 0;

    // Update scroll progress bar
    document.documentElement.style.setProperty('--scroll-progress', progressPercent + '%');

    // Navbar background opacity
    if (currentScroll > 80) {
      navbar.style.background = 'rgba(11, 15, 26, 0.88)';
    } else {
      navbar.style.background = 'rgba(11, 15, 26, 0.65)';
    }
  });

  /* ------------------------------------------------
     8. TYPING ANIMATION
     ------------------------------------------------ */
  const typingEl = document.getElementById('typingText');
  const roles = [
    'Ethical Hacker',
    'Full Stack Developer',
    'CTF Player',
    'Freelancer',
    'Security Researcher',
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const TYPE_SPEED = 80;
  const DELETE_SPEED = 40;
  const PAUSE_BEFORE_DELETE = 2000;
  const PAUSE_BEFORE_TYPE = 500;

  function typeRole() {
    const currentRole = roles[roleIndex];

    if (!isDeleting) {
      // Typing
      typingEl.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;

      if (charIndex === currentRole.length) {
        // Finished typing, pause then delete
        setTimeout(() => {
          isDeleting = true;
          typeRole();
        }, PAUSE_BEFORE_DELETE);
        return;
      }

      setTimeout(typeRole, TYPE_SPEED);
    } else {
      // Deleting
      typingEl.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(typeRole, PAUSE_BEFORE_TYPE);
        return;
      }

      setTimeout(typeRole, DELETE_SPEED);
    }
  }

  // Start typing animation
  if (typingEl) {
    setTimeout(typeRole, 1000);
  }

  /* ------------------------------------------------
     9. 3D TILT EFFECT ON CARDS
     ------------------------------------------------ */
  const tiltCards = document.querySelectorAll('.tilt-card');

  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5; // max 5deg
      const rotateY = ((x - centerX) / centerX) * 5;  // max 5deg

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
  });

  /* ------------------------------------------------
     10. ACTIVE NAV LINK HIGHLIGHTING
     ------------------------------------------------ */
  const sections = document.querySelectorAll('section[id]');
  const navLinkList = document.querySelectorAll('.nav-links a');

  function highlightNav() {
    const scrollPos = window.scrollY + 120;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinkList.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', highlightNav);
  highlightNav();

})();
