const toggle = document.querySelector('.nav-toggle');
const header = toggle.closest('header');
const mobile = matchMedia('(max-width: 860px)');
function closeMenu() { toggle.setAttribute('aria-expanded', 'false'); header.classList.remove('menu-open'); }
function syncNavigation() { closeMenu(); toggle.hidden = !mobile.matches; }
header.classList.add('nav-enhanced');
toggle.addEventListener('click', () => {
  const open = header.classList.toggle('menu-open');
  toggle.setAttribute('aria-expanded', String(open));
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) {
    closeMenu();
    toggle.focus();
  }
});
mobile.addEventListener('change', syncNavigation);
syncNavigation();
