// Loads the 360-degree rooms only when a visitor gets near them.
const box = document.querySelector('#home360');
if (box) new IntersectionObserver(async (seen, o) => { if (!seen[0].isIntersecting) return; o.disconnect(); const still = box.innerHTML; try { const { home360 } = await import('./home360/home360.js'); await home360(box, 'home360/rooms/home.json'); } catch { box.classList.remove('h360'); box.innerHTML = still; } }, { rootMargin: '500px' }).observe(box);
