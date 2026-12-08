const toggle = document.querySelector('.nav-toggle');
const header = toggle.closest('header');
const mobile = matchMedia('(max-width: 1180px)');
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
header.querySelectorAll('nav a, .nav-actions a').forEach(link => link.addEventListener('click', closeMenu));
mobile.addEventListener('change', syncNavigation);
syncNavigation();

// Shared back-to-top control, kept separate from the support assistant.
(() => {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'tf-back-top'; button.hidden = true;
  button.setAttribute('aria-label', 'Back to top'); button.title = 'Back to top';
  button.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><path d="M5 14l7-7 7 7M12 7v12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const style = document.createElement('style'); style.textContent = '.tf-back-top{position:fixed;bottom:calc(1rem + env(safe-area-inset-bottom,0px));left:calc(1rem + env(safe-area-inset-left,0px));z-index:19;width:44px;height:44px;padding:0;display:grid;place-items:center;border:1px solid #79baff;border-radius:12px;background:#193c65;color:#fff;box-shadow:0 3px 14px #327bc140;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s}.tf-back-top[hidden]{display:none}.tf-back-top:focus-visible{outline:3px solid #79baff;outline-offset:3px}.tf-back-top:active{transform:scale(.96)}@media(hover:hover){.tf-back-top:hover{transform:translateY(-3px);background:#245487;box-shadow:0 5px 18px #327bc177}}@media(prefers-reduced-motion:reduce){.tf-back-top{transition:none;transform:none!important}}';
  document.head.append(style); document.body.append(button);
  const sync = () => { const support = document.querySelector('.tradeflow-support'); button.hidden = window.scrollY < 360 || Boolean(support && support.open); };
  window.addEventListener('scroll', sync, {passive:true}); document.addEventListener('toggle', sync, true);
  button.addEventListener('click', () => {window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}); sync();
})();
