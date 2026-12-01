# tradeflow-website
TradeFlow AI 360 — Official Commercial Website | Powered by DualAutomation Technologies

## Review preview and contact delivery

Run `node server.mjs` from this directory with Node.js 22+ and open http://localhost:4173. Use the server for the preview so the contact endpoint and support modules can load.

The static GitHub Pages site cannot run the contact endpoint. Production requires same-origin routing of `POST /api/contact` to an authorized server-side runtime. Set `CONTACT_ORIGIN` to the exact public origin, and inject `CONTACT_TENANT_ID`, `CONTACT_CLIENT_ID`, `CONTACT_CLIENT_SECRET` and `CONTACT_SENDER` through the server's secret configuration. Grant only the intended sender mailbox's application send permission. Keep the endpoint on one process for the included IP and global rate limits. If using a reverse proxy, preserve the safe shared limits or configure trusted client-IP identification using the proxy. Never trust arbitrary forwarded-IP headers.

A Graph 202 means accepted for processing. Verify receipt in tradeflow@dualautomation.com by matching the inquiry reference before launch. Direct email is available for the unconfigured preview. No provider is required for the support guide. Its public answers are maintained in `support-knowledge.js`.

## Separate generative support upgrade

The public launch guide uses the curated entries in `support-knowledge.js` and routes unanswered questions to the TradeFlow contact form. A future generative upgrade can reuse that public dataset and escalation link through a separate server-side endpoint. Keep the data source limited to an explicit allowlist of published product, pricing, and onboarding material. The endpoint needs its own approved provider project and budget, server-side credentials, request limits, retention settings, and tests for unsupported answers, requests for private data, and human escalation before activation.
