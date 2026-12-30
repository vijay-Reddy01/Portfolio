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
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}

addEventListener('scroll', onScroll, {passive: true});
onScroll();
document.fonts.ready.then(buildDeck);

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

// Project deck: cards stack on each other, slide sideways on their own and can be moved by hand
function buildDeck() {
  const stack = document.querySelector('.stack');
  const cards = [...stack.querySelectorAll('.project')];
  const track = document.createElement('div');
  track.append(...cards);
  stack.append(track);
  stack.classList.add('deck');
  stack.tabIndex = 0;
  stack.setAttribute('role', 'region');
  stack.setAttribute('aria-label', 'Projects, scroll sideways to see more');

  let step = 0, paused = still, hovering = false, holdUntil = 0, timer;
  const current = () => Math.round(stack.scrollLeft / step) || 0;
  const go = (i) => stack.scrollTo({left: i * step, behavior: still ? 'auto' : 'smooth'});
  const hold = () => { holdUntil = Date.now() + 8000; };
  const move = (by) => { hold(); go((current() + by + cards.length) % cards.length); };

  const controls = document.createElement('div');
  controls.className = 'controls';
  const button = (text, label, onClick) => {
    const b = document.createElement('button');
    b.textContent = text;
    if (label) b.setAttribute('aria-label', label);
    b.onclick = onClick;
    controls.append(b);
    return b;
  };
  button('←', 'Previous project', () => move(-1));
  const dots = cards.map((card, i) => {
    const marker = document.createElement('i');
    marker.className = 'snap';
    track.append(marker);
    const dot = button('', `Show ${card.querySelector('h3').textContent}`, () => { hold(); go(i); });
    dot.className = 'dot';
    return dot;
  });
  button('→', 'Next project', () => move(1));
  const toggle = button('', '', () => { paused = !paused; holdUntil = 0; label(); });
  const label = () => { toggle.textContent = paused ? '▶ Play' : '❚❚ Pause'; };
  label();
  stack.after(controls);

  function update() {
    cards.forEach((card, i) => {
      // p goes from 0 to 1 as the next card slides over this one
      const p = i < cards.length - 1 ? Math.max(0, Math.min(1, stack.scrollLeft / step - i)) : 0;
      card.style.transform = p && !still ? `scale(${1 - p * .06})` : '';
      card.style.filter = p ? `brightness(${1 - p * .3})` : '';
    });
    dots.forEach((dot, i) => dot.setAttribute('aria-current', i === current()));
  }

  function size() {
    const index = step ? current() : 0;
    // 14px of every earlier card stays visible at the edge
    const card = stack.clientWidth - 14 * (cards.length - 1);
    step = card - 14;
    stack.style.setProperty('--card', `${card}px`);
    track.querySelectorAll('.snap').forEach((m, i) => { m.style.left = `${i * step}px`; });
    stack.scrollLeft = index * step;
    update();
  }

  stack.addEventListener('scroll', update, {passive: true});
  ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'].forEach((type) =>
    stack.addEventListener(type, hold, {passive: true}));
  stack.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovering = true; });
  stack.addEventListener('pointerleave', () => { hovering = false; });

  // Mouse users can drag; touch screens swipe natively
  let startX = null;
  stack.addEventListener('pointerdown', (e) => { startX = e.pointerType === 'mouse' ? e.clientX : null; });
  addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) go(Math.max(0, Math.min(cards.length - 1, current() + (dx < 0 ? 1 : -1))));
  });

  new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    if (entry.intersectionRatio >= .5) timer = setInterval(() => {
      if (paused || hovering || document.hidden || Date.now() < holdUntil) return;
      go((current() + 1) % cards.length);
    }, 3500);
  }, {threshold: [0, .5]}).observe(stack);

  addEventListener('resize', size);
  size();
}
