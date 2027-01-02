// Free registration for the contractor network. data-send is the address that saves it in the dashboard. Until that is switched on,
// the form fills in an email for the contractor to send.
(() => {
  const form = document.querySelector('#join'); if (!form) return;
  const f = form.elements, status = form.querySelector('[data-status]'), say = t => { status.textContent = t; }, box = form.querySelector('#licenses'), val = k => f[k].value.trim();
  const ticks = [...form.querySelectorAll('[name=trades]')], picked = () => ticks.filter(x => x.checked), need = () => ticks[0].setCustomValidity(picked().length ? '' : 'Choose at least one trade.'); form.addEventListener('input', need); need();
  const words = Object.fromEntries(['terms', 'truth'].map(k => [k, f[k].closest('label').textContent.trim()]));
  form.querySelector('.more').addEventListener('click', () => { const l = box.querySelectorAll('.lic'); if (l.length >= 20) return; const n = l[0].cloneNode(true); n.querySelectorAll('input,select').forEach(x => { x.value = ''; }); box.append(n); n.querySelector('select').focus(); });
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (f.website2.value) return;
    const v = { name: val('name'), person: val('person'), email: val('email'), phone: val('phone'), trades: picked().map(x => x.value), zip: val('zip'), miles: Number(val('miles')), licenses: [...box.querySelectorAll('.lic')].map(x => ({ state: x.querySelector('select').value, number: x.querySelector('input').value.trim() })), terms: f.terms.checked, truth: f.truth.checked, words };
    if (!form.dataset.send) { const lines = ['Please add my company to the Preferred Contractor Network.', '', 'Company: ' + v.name, 'Name: ' + v.person, 'Email: ' + v.email, 'Phone: ' + v.phone, 'Trades: ' + picked().map(x => x.closest('label').textContent.trim()).join(', '), 'Base ZIP code: ' + v.zip, 'Miles we travel: ' + v.miles, ...v.licenses.map(l => 'License: ' + l.state + ' ' + l.number), '', 'Agreed: ' + words.terms, 'Agreed: ' + words.truth];
      location.href = 'mailto:tradeflow@dualautomation.com?subject=' + encodeURIComponent('Contractor network: ' + v.name) + '&body=' + encodeURIComponent(lines.join('\n')); return say('Your email app should open now. Press send there to finish.'); }
    const b = form.querySelector('.btn'); b.disabled = true; say('Sending…');
    try { const r = await fetch(form.dataset.send, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message); form.querySelectorAll('label,fieldset,button').forEach(x => { x.hidden = true; }); say('Thank you. We will check your license and email you.'); }
    catch (x) { b.disabled = false; say(x.message && x.message !== 'Failed to fetch' ? x.message : 'That did not send. Please try again.'); }
  });
})();
