// This site has no server of its own, so the form fills in an email for the person to send.
const form = document.querySelector('#inquiry'), status = document.querySelector('#inquiry-status'), params = new URLSearchParams(location.search);
for (const key of ['plan', 'service', 'trade', 'reason']) {
  const value = params.get(key);
  if (value && Array.from(form.elements[key].options).some((option) => option.value === value)) form.elements[key].value = value;
}
const labels = { name: 'Name', company: 'Company', email: 'Email', phone: 'Phone', role: 'Role', trade: 'Trade', plan: 'Interested in', service: 'Service', reason: 'Reason' };
const shown = (key) => { const field = form.elements[key]; return field.tagName === 'SELECT' ? field.value && field.selectedOptions[0].text : field.value.trim(); };
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (form.elements.website.value) return;
  const lines = Object.entries(labels).map(([key, label]) => [label, shown(key)]).filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  const body = `${form.elements.message.value.trim()}\n\n${lines.join('\n')}`.slice(0, 1800);
  location.href = `mailto:tradeflow@dualautomation.com?subject=${encodeURIComponent(`TradeFlow: ${shown('company')}`)}&body=${encodeURIComponent(body)}`;
  status.textContent = 'Your email app should open now. Press send there to finish. If nothing opens, use the address below.';
});
