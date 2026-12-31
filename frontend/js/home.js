(() => {
  const photo = document.querySelector('.mm-photo');
  const image = photo.querySelector('img');
  const textOnly = () => { photo.hidden = true; };
  image.addEventListener('error', textOnly);
  if (image.complete && !image.naturalWidth) textOnly();

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      }
    });
    observer.observe(document.querySelector('.mm-columns'));
  }
  document.addEventListener('mm:themechange', () => {
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
  });
})();
