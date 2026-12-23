// Fade cards in as they scroll into view. Content stays visible without JavaScript.
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}
