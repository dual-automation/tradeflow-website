const form = document.querySelector('#inquiry');
const status = document.querySelector('#inquiry-status');
const submit = form.querySelector('button[type="submit"]');
const params = new URLSearchParams(location.search);
for (const key of ['plan', 'service', 'trade', 'reason']) {
  const value = params.get(key);
  if (value && Array.from(form.elements[key].options).some(option => option.value === value)) {
    form.elements[key].value = value;
  }
}
fetch('/api/contact-status', { cache: 'no-store' })
  .then(response => response.ok ? response.json() : null)
  .then(readiness => {
    if (readiness?.configured === true) {
      submit.disabled = false;
      status.textContent = '';
    }
  })
  .catch(() => {});
form.addEventListener('submit', async event => {
  event.preventDefault();
  submit.disabled = true;
  status.textContent = 'Submitting your inquiry…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (!response.ok) {
      const failure = await response.json().catch(() => ({}));
      status.textContent = failure.error ?? 'We could not submit your inquiry. Please use direct email below.';
      return;
    }
    const result = await response.json();
    if (result.accepted !== true) throw new Error('Unconfirmed');
    form.reset();
    status.textContent = `Your inquiry was accepted for delivery. Reference ${result.reference}.`;
  } catch {
    status.textContent = 'We could not confirm submission. Please use direct email below.';
  } finally {
    submit.disabled = false;
  }
});
