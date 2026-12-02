# tradeflow-website
TradeFlow AI 360 — Official Commercial Website | Powered by DualAutomation Technologies

## Review preview and contact delivery

Run `node server.mjs` from this directory with Node.js 22+ and open http://localhost:4173. Use the server for the preview so the contact endpoint and support modules can load.

The static GitHub Pages site cannot run the contact endpoint. Production requires same-origin routing of `POST /api/contact` to an authorized server-side runtime. Set `CONTACT_ORIGIN` to the exact public origin, and inject `CONTACT_TENANT_ID`, `CONTACT_CLIENT_ID`, `CONTACT_CLIENT_SECRET` and `CONTACT_SENDER` through the server's secret configuration. Grant only the intended sender mailbox's application send permission. Use the persistent contact limiter described below.

A Graph 202 means accepted for processing. Verify receipt in tradeflow@dualautomation.com by matching the inquiry reference before launch. Direct email is available for the unconfigured preview. No provider is required for the support guide. Its public answers are maintained in `support-knowledge.js`.

## Separate generative support upgrade

The public launch guide uses the curated entries in `support-knowledge.js` and routes unanswered questions to the TradeFlow contact form. A future generative upgrade can reuse that public dataset and escalation link through a separate server-side endpoint. Keep the data source limited to an explicit allowlist of published product, pricing, and onboarding material. The endpoint needs its own approved provider project and budget, server-side credentials, request limits, retention settings, and tests for unsupported answers, requests for private data, and human escalation before activation.

### Persistent contact limits

Configure `CONTACT_RATE_DB` as an absolute SQLite path on a protected, durable local volume, shared by all Node processes on the one approved host. Configure a stable, private `CONTACT_RATE_KEY` of at least 32 bytes. Delivery fails closed if this limiter is unavailable. The shared database applies rolling 15-minute limits of six attempts per peer address and 35 globally, plus four concurrent delivery leases. Node uses the socket peer and ignores forwarded headers. A proxy may therefore share one address limit across its visitors. Validate that behavior through the approved ingress before activation. A multi-host rollout needs a shared transactional limiter and separate approval. Keep the database outside writable content and preserve it across process restarts.
