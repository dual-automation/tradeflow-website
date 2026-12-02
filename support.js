import { knowledge } from './support-knowledge.js';

const widget = document.createElement('aside');
widget.className = 'tradeflow-support';
widget.setAttribute('aria-label', 'TradeFlow AI 360 support');
widget.innerHTML = `<details><summary class="btn">Ask TradeFlow</summary>
<div class="support-panel"><h2>TradeFlow AI 360 Support</h2>
<p>Ask about plans, electrical estimating, or project workflows. Keep private project details out of the chat.</p>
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
  const query = widget.querySelector('input').value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (!query) return show();
  const matches = knowledge.map(entry => ({
    entry, score: entry.words.filter(word => new RegExp(`\\b${word}(?:s|es)?\\b`).test(query))
      .reduce((score, word) => score + word.split(' ').length ** 2, 0),
  })).sort((left, right) => right.score - left.score);
  show(matches[0].score > (matches[1]?.score ?? 0) ? matches[0].entry : undefined);
});
