// Hero film: silent, plays by itself unless the visitor prefers less motion, and can always be paused.
const film = document.getElementById('film'), button = document.getElementById('film-toggle');
if (film) {
  const draw = () => { button.innerHTML = film.paused ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'; button.setAttribute('aria-label', film.paused ? 'Play video' : 'Pause video'); };
  film.addEventListener('play', draw); film.addEventListener('pause', draw); button.addEventListener('click', () => film.paused ? film.play() : film.pause()); draw();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) film.play().catch(() => {});
}
// Overview film on the contractor and builder pages.
for (const box of document.querySelectorAll('.film')) {
  const v = box.querySelector('video'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const sound = () => { box.classList.add('on'); v.muted = false; v.loop = false; v.controls = true; v.currentTime = 0; v.play(); };
  box.querySelector('button').addEventListener('click', sound); v.addEventListener('click', e => { if (!box.classList.contains('on')) { e.preventDefault(); sound(); } });
  if (!calm) new IntersectionObserver(([e]) => { if (box.classList.contains('on')) return; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: .35 }).observe(v);
}
// Sign-in menu, on every page.
const signin = document.querySelector('.signin'); document.addEventListener('click', e => { if (!signin.contains(e.target)) signin.open = false; });
signin.addEventListener('keydown', e => { if (e.key === 'Escape') { signin.open = false; signin.querySelector('summary').focus(); } });
