const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Star field generation (3 parallax layers) ----------
function seedStars(layerId, count, sizeMin, sizeMax, opacity) {
  const layer = document.getElementById(layerId);
  if (!layer) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    const size = (sizeMin + Math.random() * (sizeMax - sizeMin)).toFixed(1);
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.left = (Math.random() * 100).toFixed(2) + '%';
    s.style.top = (Math.random() * 100).toFixed(2) + '%';
    s.style.opacity = opacity;
    s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
    s.style.animationDuration = (3 + Math.random() * 4).toFixed(2) + 's';
    frag.appendChild(s);
  }
  layer.appendChild(frag);
}

seedStars('starsFar', 70, 1, 1.6, 0.4);
seedStars('starsMid', 45, 1.6, 2.4, 0.6);
seedStars('starsNear', 22, 2.4, 3.4, 0.85);

// ---------- Scroll-driven motion (parallax stars, moon arc, can rotation) ----------
const starsFar = document.getElementById('starsFar');
const starsMid = document.getElementById('starsMid');
const starsNear = document.getElementById('starsNear');
const moon = document.getElementById('moonTraveller');
const heroCan = document.getElementById('heroCan');

let ticking = false;

function onScroll() {
  if (ticking || prefersReducedMotion) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docH > 0 ? y / docH : 0;

    // Parallax: deeper layers drift slower
    starsFar.style.transform = `translateY(${y * 0.04}px)`;
    starsMid.style.transform = `translateY(${y * 0.09}px)`;
    starsNear.style.transform = `translateY(${y * 0.16}px)`;

    // Moon arcs across the sky over the full page scroll
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const moonX = 0.08 * vw + progress * 0.78 * vw;
    const arc = Math.sin(progress * Math.PI); // rises then sets
    const moonY = 0.30 * vh - arc * 0.18 * vh;
    moon.style.transform = `translate(${moonX}px, ${moonY}px) rotate(${progress * 20}deg)`;

    // Can tilts gently as its section scrolls through
    if (heroCan) {
      const rect = heroCan.getBoundingClientRect();
      const mid = rect.top + rect.height / 2;
      const offset = (mid - vh / 2) / vh; // -0.5..0.5-ish
      heroCan.style.rotate = `${offset * -14}deg`;
    }

    ticking = false;
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Reveal on scroll (staggered) ----------
const reveals = document.querySelectorAll('.reveal');

if (prefersReducedMotion) {
  reveals.forEach(el => el.classList.add('is-visible'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger siblings that enter together
        const delay = (entry.target.dataset.revealIndex || 0) * 70;
        setTimeout(() => entry.target.classList.add('is-visible'), delay);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });

  // Assign stagger indexes within each parent group
  const groups = new Map();
  reveals.forEach(el => {
    const parent = el.parentElement;
    const idx = groups.get(parent) || 0;
    el.dataset.revealIndex = idx;
    groups.set(parent, idx + 1);
    io.observe(el);
  });
}

// ---------- FAQ accordion ----------
const accordionItems = document.querySelectorAll('.accordion-item');
accordionItems.forEach(item => {
  const trigger = item.querySelector('.accordion-trigger');
  const panel = item.querySelector('.accordion-panel');
  trigger.addEventListener('click', () => {
    const isOpen = item.classList.contains('is-open');
    accordionItems.forEach(i => {
      i.classList.remove('is-open');
      i.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
      i.querySelector('.accordion-panel').setAttribute('aria-hidden', 'true');
    });
    if (!isOpen) {
      item.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      panel.setAttribute('aria-hidden', 'false');
    }
  });
});
