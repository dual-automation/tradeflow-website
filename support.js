import { knowledge } from './support-knowledge.js';

const widget = document.createElement('aside');
widget.className = 'tradeflow-support';
widget.setAttribute('aria-label', 'TradeFlow AI 360 support');
widget.innerHTML = `<details><summary class="btn">TradeFlow support</summary>
<div class="support-panel"><h2>TradeFlow AI 360 Support</h2>
<p>Find quick answers or contact our team. This guide covers public product information.</p>
<div class="support-topics" aria-label="Support topics"></div>
<form><label for="support-question">Ask a product question</label><div><input id="support-question" maxlength="250" required><button class="btn" type="submit">Ask</button></div></form>
<div class="support-answer" aria-live="polite"></div>
<a href="contact.html">Contact human support</a></div></details>`;
document.body.append(widget);
const answer = widget.querySelector('.support-answer');
function show(entry) {
  const message = document.createElement('p');
  message.textContent = entry?.answer ?? 'This guide has no match. Contact our team for help with your question.';
  answer.replaceChildren(message);
  if (entry) {
    const link = document.createElement('a');
    link.href = entry.source;
    link.textContent = 'View details';
    answer.append(link);
  }
}
for (const entry of knowledge) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn secondary';
  button.textContent = entry.label;
  button.addEventListener('click', () => show(entry));
  widget.querySelector('.support-topics').append(button);
}
widget.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  const query = widget.querySelector('input').value.toLowerCase();
  const matches = knowledge.map(entry => ({
    entry, score: entry.words.filter(word => new RegExp(`\\b${word}\\b`).test(query)).length,
  })).sort((left, right) => right.score - left.score);
  show(matches[0].score ? matches[0].entry : undefined);
});
