/* ==========================================================================
   Maths Manthan | 3D Cylindrical Google Maps Reviews Carousel
   ========================================================================== */

(function () {
  'use strict';

  const REVIEWS = [
    {
      initials: 'BM',
      name: 'Bimla Malik',
      rating: 5,
      quote: 'Sir teaches very good he explains every concept related to real life examples',
      timing: '2 weeks ago'
    },
    {
      initials: 'NS',
      name: 'Neetu Singh',
      rating: 5,
      quote: "This tuition is honestly one of the best places to learn and grow! The teachers are highly dedicated, supportive, and knowledgeable, and they explain every concept in a simple and easy-to-understand way. The learning environment is positive, friendly, and motivating, which helps students feel confident and perform better in their studies. They focus not only on completing the syllabus but also on making sure every student understands the concepts clearly. The regular guidance, personal attention, and effective teaching methods make learning much easier and more enjoyable. Overall, this tuition is an excellent choice for students who want to improve their knowledge, strengthen their basics, and achieve great results. It's truly a place where education meets dedication and excellence!",
      timing: '6 weeks ago'
    },
    {
      initials: '91',
      name: '910 019',
      rating: 5,
      quote: "This tuition is amazing! The teachers are supportive, hardworking, and explain every topic clearly. The learning environment is friendly and motivating, making studies easier and more enjoyable. It's truly a great place to learn and improve!",
      timing: '6 weeks ago'
    },
    {
      initials: 'MR',
      name: 'Mukrand Rana',
      rating: 5,
      quote: 'The teachers explain every topic clearly and make learning easy and interesting. They are supportive, helpful, and provide excellent guidance to students.',
      timing: '6 weeks ago'
    },
    {
      initials: 'AV',
      name: 'Abhiraj Verma',
      rating: 5,
      quote: 'The art of explaining is next level',
      timing: '6 weeks ago'
    },
    {
      initials: 'BC',
      name: 'BANTI CHAUHAN',
      rating: 5,
      quote: 'Excellent Maths tuition! The teacher explains every concept in a very simple and clear way. Doubts are properly cleared, and regular practice helps improve confidence and understanding. The teaching method is very supportive and effective. Highly recommended for students looking for good Maths tuition.',
      timing: '10 weeks ago'
    },
    {
      initials: 'SM',
      name: 'Shrankhla Manik',
      rating: 5,
      quote: 'Best ...classes ever',
      timing: '10 weeks ago'
    },
    {
      initials: 'SV',
      name: 'Saiyog Verma',
      rating: 5,
      quote: 'A way of explanation is very nice every tpoic look easy after this man ( Sir) explain',
      timing: '12 weeks ago'
    },
    {
      initials: 'ST',
      name: 'Shivam Thakur',
      rating: 5,
      quote: 'Explains each topic very deeply...best experience',
      timing: '14 weeks ago'
    },
    {
      initials: 'AP',
      name: 'aadi panwar',
      rating: 5,
      quote: 'Superb coaching for math .....',
      timing: '15 weeks ago'
    },
    {
      initials: 'AS',
      name: 'Arjun Singh',
      rating: 5,
      quote: 'My maths teacher explains every topic in a very easy and simple way. They clear all my doubts and help me improve my maths skills. The teaching style is excellent, and the learning environment is very good. Highly recommended for students who want to improve in mathematics!',
      timing: 'Recent Batch'
    },
    {
      initials: 'NS',
      name: 'Nipun Kumar Sahrawat',
      rating: 5,
      quote: 'An incredibly friendly and patient math teacher who makes learning stress-free and fun. Their supportive style completely boosted my confidence!',
      timing: 'Recent Batch'
    }
  ];

  function wrap180(deg) {
    return (((deg + 180) % 360) + 360) % 360 - 180;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initReviewsCylinder() {
    const stage = document.getElementById('reviewsCylinderStage');
    const track = document.getElementById('reviewsCylinderTrack');
    const prevBtn = document.getElementById('reviewsPrevBtn');
    const nextBtn = document.getElementById('reviewsNextBtn');
    const dotsContainer = document.getElementById('reviewsDots');
    const section = document.getElementById('reviews');

    if (!stage || !track || REVIEWS.length === 0) return;

    // Minimum cylinder count guard (ensure at least 6 slots for a full continuous cylinder)
    const slots = [];
    while (slots.length < 6) {
      REVIEWS.forEach((rev, idx) => {
        slots.push({ ...rev, uniqueIndex: idx });
      });
    }
    const totalSlots = slots.length;
    const STEP_DEG = 360 / totalSlots;

    // Populate 3D cards
    track.innerHTML = slots.map((rev, i) => {
      const stars = '★'.repeat(rev.rating || 5);
      return `
        <div class="review-card" data-slot="${i}" data-unique="${rev.uniqueIndex}" tabindex="0" role="group" aria-label="Review by ${escapeHtml(rev.name)}">
          <div class="review-header">
            <div class="reviewer-avatar">${escapeHtml(rev.initials)}</div>
            <div class="reviewer-meta">
              <h4 class="reviewer-name">${escapeHtml(rev.name)}</h4>
              <div class="review-stars-row">
                <span class="review-stars">${stars}</span>
                <span class="review-verified-badge">✔ Verified Review</span>
              </div>
            </div>
          </div>
          <p class="review-quote">"${escapeHtml(rev.quote)}"</p>
          <div class="review-footer">
            <span class="review-source">📍 Posted on Google Maps</span>
          </div>
        </div>
      `;
    }).join('');

    const cards = Array.from(track.querySelectorAll('.review-card'));

    // Populate pagination dots (mapped to unique reviews)
    let dots = [];
    if (dotsContainer) {
      dotsContainer.innerHTML = REVIEWS.map((rev, idx) => `
        <button type="button" class="reviews-dot${idx === 0 ? ' is-active' : ''}" data-index="${idx}" aria-label="Show review by ${escapeHtml(rev.name)}"></button>
      `).join('');
      dots = Array.from(dotsContainer.querySelectorAll('.reviews-dot'));
    }

    // Continuous unclamped angles
    let currentAngle = 0;
    let targetAngle = 0;
    let isHovered = false;
    let isFocused = false;
    let isDragging = false;
    let pauseUntil = 0;
    let activeSlot = 0;

    // Pointer drag state
    let startX = 0;
    let lastX = 0;
    let lastTime = 0;
    let dragVelocity = 0;
    let didDrag = false;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const AUTO_SPIN_DEG_PER_SEC = 14;

    function goToSlotDelta(delta) {
      targetAngle = Math.round((currentAngle - delta) / STEP_DEG) * STEP_DEG;
      pauseUntil = performance.now() + 1800;
    }

    function stepBy(direction) {
      // direction: +1 = next (spin right-to-left), -1 = prev
      const nearest = Math.round(targetAngle / STEP_DEG) * STEP_DEG;
      targetAngle = nearest - direction * STEP_DEG;
      pauseUntil = performance.now() + 1800;
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => stepBy(-1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => stepBy(1));
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const targetUnique = parseInt(dot.dataset.index, 10);
        // Find closest slot matching targetUnique
        let bestDelta = Infinity;
        cards.forEach((card, i) => {
          if (parseInt(card.dataset.unique, 10) === targetUnique) {
            const d = wrap180(i * STEP_DEG + currentAngle);
            if (Math.abs(d) < Math.abs(bestDelta)) {
              bestDelta = d;
            }
          }
        });
        if (bestDelta !== Infinity) {
          goToSlotDelta(bestDelta);
        }
      });
    });

    cards.forEach((card, i) => {
      card.addEventListener('click', () => {
        if (didDrag) return;
        const delta = wrap180(i * STEP_DEG + currentAngle);
        if (Math.abs(delta) > 2) {
          goToSlotDelta(delta);
        }
      });
    });

    // Hover & focus pause
    stage.addEventListener('mouseenter', () => { isHovered = true; });
    stage.addEventListener('mouseleave', () => { isHovered = false; });

    if (section) {
      section.addEventListener('focusin', () => { isFocused = true; });
      section.addEventListener('focusout', (e) => {
        if (!section.contains(e.relatedTarget)) {
          isFocused = false;
        }
      });
    }

    // Pointer Events for Drag / Touch Swipe with Momentum
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      didDrag = false;
      startX = e.clientX;
      lastX = e.clientX;
      lastTime = performance.now();
      dragVelocity = 0;
      stage.classList.add('is-dragging');
      stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dt = Math.max(1, now - lastTime);
      if (Math.abs(e.clientX - startX) > 6) {
        didDrag = true;
      }
      const degPerPx = 0.22;
      const dAngle = dx * degPerPx;
      currentAngle += dAngle;
      targetAngle = currentAngle;
      dragVelocity = dAngle / dt; // deg per ms
      lastX = e.clientX;
      lastTime = now;
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      stage.classList.remove('is-dragging');
      try {
        stage.releasePointerCapture(e.pointerId);
      } catch (_) {}

      // Apply momentum throw & snap to nearest card
      const momentumDeg = dragVelocity * 240;
      targetAngle = Math.round((currentAngle + momentumDeg) / STEP_DEG) * STEP_DEG;
      pauseUntil = performance.now() + 1800;
    }

    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    // Main 3D Cylinder Animation Loop
    let lastFrameTime = performance.now();

    function tick(now) {
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      if (!prefersReducedMotion && !isDragging && !isHovered && !isFocused && now >= pauseUntil) {
        targetAngle -= AUTO_SPIN_DEG_PER_SEC * dt;
      }

      if (!isDragging) {
        currentAngle += (targetAngle - currentAngle) * Math.min(1, dt * 8.5);
      }

      const stageWidth = stage.clientWidth || 1000;
      const isMobile = window.innerWidth < 640;
      const R = isMobile
        ? 540
        : Math.min(Math.max(stageWidth * 0.62, 680), 760);

      const isLight = document.documentElement.getAttribute('data-theme') === 'light';

      let closestSlot = 0;
      let minAbsDelta = Infinity;

      for (let i = 0; i < totalSlots; i++) {
        const delta = wrap180(i * STEP_DEG + currentAngle);
        const absDelta = Math.abs(delta);
        if (absDelta < minAbsDelta) {
          minAbsDelta = absDelta;
          closestSlot = i;
        }

        const rad = (delta * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);

        const x = R * sin;
        const z = R * (cos - 1);
        const rotY = delta;
        const frontFactor = Math.max(0, cos);
        const fadeOut = absDelta <= 66 ? 1 : Math.max(0, 1 - (absDelta - 66) / 28);
        const opacity = fadeOut * (0.35 + 0.65 * frontFactor);
        const scale = 0.86 + 0.14 * frontFactor;
        const zIndex = Math.round(100 + cos * 100);
        const brightness = isLight
          ? (0.86 + 0.14 * frontFactor)
          : (0.38 + 0.62 * Math.pow(frontFactor, 0.75));

        const card = cards[i];
        card.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(zIndex);
        card.style.filter = `brightness(${brightness.toFixed(3)})`;
        card.style.pointerEvents = opacity < 0.1 ? 'none' : 'auto';
      }

      if (closestSlot !== activeSlot) {
        cards[activeSlot]?.classList.remove('is-active');
        cards[closestSlot]?.classList.add('is-active');
        activeSlot = closestSlot;

        const activeUnique = parseInt(cards[closestSlot].dataset.unique, 10);
        dots.forEach((d, idx) => {
          d.classList.toggle('is-active', idx === activeUnique);
        });
      } else if (!cards[activeSlot]?.classList.contains('is-active')) {
        cards[activeSlot]?.classList.add('is-active');
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReviewsCylinder);
  } else {
    initReviewsCylinder();
  }
})();
