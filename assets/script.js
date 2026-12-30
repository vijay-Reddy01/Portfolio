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

// Project deck: cards stack on each other, advance on their own and can be scrolled by hand
function buildDeck() {
  const stack = document.querySelector('.stack');
  const cards = [...stack.querySelectorAll('.project')];
  const track = document.createElement('div');
  track.append(...cards);
  stack.append(track);
  stack.tabIndex = 0;
  stack.setAttribute('role', 'region');
  stack.setAttribute('aria-label', 'Projects, scroll to see more');

  const controls = document.createElement('div');
  controls.className = 'controls';
  const dots = cards.map((card, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot';
    dot.setAttribute('aria-label', `Show ${card.querySelector('h3').textContent}`);
    dot.onclick = () => { hold(); go(i); };
    controls.append(dot);
    const marker = document.createElement('i');
    marker.className = 'snap';
    track.append(marker);
    return dot;
  });
  const toggle = document.createElement('button');
  toggle.className = 'toggle';
  controls.append(toggle);
  stack.after(controls);

  let height = 0, paused = still, hovering = false, visible = false, holdUntil = 0, timer;
  const current = () => Math.round(stack.scrollTop / height) || 0;
  const go = (i) => stack.scrollTo({top: i * height, behavior: still ? 'auto' : 'smooth'});
  const hold = () => { holdUntil = Date.now() + 8000; };

  function update() {
    cards.forEach((card, i) => {
      // p goes from 0 to 1 as the next card slides over this one
      const p = i < cards.length - 1 ? Math.max(0, Math.min(1, stack.scrollTop / height - i)) : 0;
      card.style.transform = p && !still ? `scale(${1 - p * .08})` : '';
      card.style.filter = p ? `brightness(${1 - p * .3})` : '';
    });
    dots.forEach((dot, i) => dot.setAttribute('aria-current', i === current()));
  }

  function size() {
    const index = height ? current() : 0;
    stack.classList.remove('deck');
    const tallest = Math.ceil(Math.max(...cards.map((c) => c.offsetHeight)));
    // Very short screens (phone held sideways) get a plain list instead
    const fits = tallest + 126 < innerHeight;
    controls.hidden = !fits;
    if (!fits) {
      height = 0;
      cards.forEach((c) => { c.style.transform = c.style.filter = ''; });
      return;
    }
    // Each step leaves an 18px edge of the card underneath showing
    height = tallest - 18;
    stack.style.setProperty('--card', `${tallest}px`);
    stack.classList.add('deck');
    [...track.querySelectorAll('.snap')].forEach((m, i) => { m.style.top = `${i * height}px`; });
    stack.scrollTop = index * height;
    update();
  }

  function label() { toggle.textContent = paused ? '▶ Play' : '❚❚ Pause'; }
  toggle.onclick = () => { paused = !paused; holdUntil = 0; label(); };
  label();

  stack.addEventListener('scroll', () => height && update(), {passive: true});
  ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'].forEach((type) =>
    stack.addEventListener(type, hold, {passive: true}));
  stack.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovering = true; });
  stack.addEventListener('pointerleave', () => { hovering = false; });

  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio > .6;
    clearInterval(timer);
    if (visible) timer = setInterval(() => {
      if (!height || paused || hovering || document.hidden || Date.now() < holdUntil) return;
      go((current() + 1) % cards.length);
    }, 3500);
  }, {threshold: [0, .6, 1]}).observe(stack);

  let width = innerWidth;
  // Ignore height-only resizes, which phones fire when the address bar hides
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; size(); } });
  size();
}
