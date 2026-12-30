// Scroll, reveal and tilt animations. All content stays visible without JavaScript.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !still) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({isIntersecting, target}) => {
      if (!isIntersecting) return;
      target.classList.add('in');
      // Shorter transition afterwards so hover tilt feels immediate
      setTimeout(() => target.classList.add('done'), 800);
      const num = target.querySelector('[data-count]');
      if (num) countUp(num);
      observer.unobserve(target);
    });
  }, {threshold: .15});
  document.querySelectorAll('.reveal, h2').forEach((el) => observer.observe(el));
}

function countUp(el) {
  const end = Number(el.dataset.count), start = performance.now();
  (function step(now) {
    const t = Math.max(0, Math.min((now - start) / 1200, 1));
    el.textContent = Math.round(end * (1 - (1 - t) ** 3)).toLocaleString('en-US');
    if (t < 1) requestAnimationFrame(step);
  })(start);
}

const bar = document.querySelector('.progress');
const stack = document.querySelector('.stack');
const cards = [...document.querySelectorAll('.project')];

// Stack project cards only when each one fits on the screen
function layout() {
  const tallest = Math.max(...cards.map((c) => c.offsetHeight));
  stack.classList.toggle('stacking', !still && tallest + 140 < innerHeight);
  onScroll();
}

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  const stacking = stack.classList.contains('stacking');
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    let p = 0;
    if (stacking && next) {
      // How far the next card has slid over this one
      const gap = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
      p = Math.max(0, Math.min(1, 1 - gap / card.offsetHeight));
    }
    card.style.transform = p ? `scale(${1 - p * .06})` : '';
    card.style.filter = p ? `brightness(${1 - p * .45})` : '';
  });
}

addEventListener('scroll', onScroll, {passive: true});
addEventListener('resize', layout);
document.fonts.ready.then(layout);

if (!still && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 10}deg`);
      el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - .5) * -10}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    });
  });
}
