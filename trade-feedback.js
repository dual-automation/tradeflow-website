const feedback = document.querySelector('#trade-feedback-form');
const trade = document.querySelector('#feedback-trade');
const status = document.querySelector('#trade-feedback-status');
const suggested = new URLSearchParams(location.search).get('trade');
if (Array.from(trade.options).some(option => option.value === suggested)) trade.value = suggested;
function build() {
  const fields = new FormData(feedback);
  const pain = String(fields.get('pain') || '').trim();
  if (!pain) {
    document.querySelector('#feedback-pain').setCustomValidity('Please describe one thing that slows you down.');
    feedback.reportValidity();
    return null;
  }
  const tradeLabel = trade.options[trade.selectedIndex].text;
  return {
    subject: 'TradeFlow AI 360 feedback: ' + tradeLabel,
    body: 'Trade: ' + tradeLabel + '\n\nWhat slows us down:\n' + pain + '\n\nInterested in beta updates: ' + (fields.has('beta') ? 'Yes' : 'No')
  };
}
document.querySelector('#feedback-pain').addEventListener('input', event => event.currentTarget.setCustomValidity(''));
feedback.addEventListener('submit', event => {
  event.preventDefault();
  const entry = build();
  if (!entry) return;
  status.textContent = 'Email draft requested. Review it and tap Send in your email app.';
  location.href = 'mailto:tradeflow@dualautomation.com?subject=' + encodeURIComponent(entry.subject) + '&body=' + encodeURIComponent(entry.body);
});
document.querySelector('#copy-trade-feedback').addEventListener('click', async () => {
  if (!feedback.reportValidity()) return;
  const entry = build();
  if (!entry) return;
  try {
    await navigator.clipboard.writeText(entry.subject + '\n\n' + entry.body);
    status.textContent = 'Copied. Paste this into an email to tradeflow@dualautomation.com.';
  } catch {
    status.textContent = 'Copy is not available here. You can still open an email draft.';
  }
});
