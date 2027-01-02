// Interest in walking a plan in person. data-send is the address that saves it in the dashboard. Until that is switched on,
// the form fills in an email for the person to send, like the contact page.
(() => {
  const form = document.querySelector('#interest'); if (!form) return;
  const f = form.elements, status = form.querySelector('[data-status]'), say = t => { status.textContent = t; }, words = Object.fromEntries(['contact', 'share'].map(k => [k, f[k].closest('label').textContent.trim()]));
  const need = () => { f.contact.setCustomValidity(f.email.value.trim() && !f.contact.checked ? 'Tick this box so we can contact you, or clear the email.' : ''); f.email.setCustomValidity((f.contact.checked || f.share.checked) && !f.email.value.trim() ? 'Add an email, or clear the boxes.' : ''); };
  form.addEventListener('input', need); form.querySelector('.btn').addEventListener('click', need);
  form.addEventListener('invalid', e => { const d = e.target.closest('details'); if (d) d.open = true; }, true);
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (f.website.value) return; const has = f.email.value.trim();
    const v = { zip: f.zip.value.trim(), role: f.role.value, ...(has ? { name: f.name.value.trim(), email: has, contact: f.contact.checked, share: f.share.checked, words } : {}) };
    if (!form.dataset.send) { const lines = ['I would like to walk a floor plan at full size near me.', '', 'ZIP code: ' + v.zip, 'I am: ' + f.role.selectedOptions[0].text, ...(has ? [...(v.name ? ['Name: ' + v.name] : []), 'Email: ' + v.email, 'Agreed: ' + words.contact, 'Share with a studio near me: ' + (v.share ? 'Yes. ' + words.share : 'No')] : ['Please do not contact me. Count my area only.'])].filter(x => x || x === '');
      location.href = 'mailto:tradeflow@dualautomation.com?subject=' + encodeURIComponent('In-person walkthrough interest: ' + v.zip) + '&body=' + encodeURIComponent(lines.join('\n')); return say('Your email app should open now. Press send there to finish.'); }
    const b = form.querySelector('.btn'); b.disabled = true; say('Sending…');
    try { const r = await fetch(form.dataset.send, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message); form.querySelectorAll('.pair,details,.btn').forEach(x => { x.hidden = true; }); say(has ? 'Thank you. We will email you if a studio near you is available.' : 'Thank you. Your area has been counted.'); }
    catch (x) { b.disabled = false; say(x.message && x.message !== 'Failed to fetch' ? x.message : 'That did not send. Please try again.'); }
  });
})();
