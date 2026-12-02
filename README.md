# TradeFlow AI 360 commercial review

This package contains the unpublished Professional and Growth marketing-site preview. On Windows with Node.js 22 or later installed, extract the ZIP and open **Start Preview.cmd**. It serves the site at http://127.0.0.1:4173. Keep the preview window open while reviewing, then close it to stop the local server. You can also run `node server.mjs` and open http://localhost:4173.

## Launch dependencies

- The marketing site requires a first-party HTTPS runtime for `POST /api/contact`. GitHub Pages alone serves static files. Set `CONTACT_ORIGIN` to the exact public origin. Configure `CONTACT_TENANT_ID`, `CONTACT_CLIENT_ID`, `CONTACT_CLIENT_SECRET`, and `CONTACT_SENDER` through server-side secret settings. Use an Exchange Online application identity scoped to the intended sender mailbox. The handler uses a fixed recipient of tradeflow@dualautomation.com. Keep one process for the included rate limits and use trusted proxy configuration if needed.
- The preview uses no live sending identity. Verify actual inbox receipt with a matching submission reference before claiming the form is operational. A Microsoft Graph 202 response confirms acceptance for processing.
- Match the app's entitlement configuration against the website before launch: one business workspace per plan, 3/5 included users, $19/month additional users, 1/2 concurrent estimating jobs, optional technical review on either plan, and common core platform features. Confirm scope and applicable AI fair-use, storage, cancellation and disclosure terms before paid activation.
- Growth opportunity sourcing and external distribution require confirmed commercial redistribution rights and operational readiness. Website language keeps those capabilities conditional.
- The public support guide runs in the visitor's browser with the modular, rules-based knowledge in `support-knowledge.js`.
