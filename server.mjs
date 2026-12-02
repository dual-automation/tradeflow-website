import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const recipient = 'tradeflow@dualautomation.com';
const port = Number(process.env.PORT || 4173);
const origin = new URL(process.env.CONTACT_ORIGIN || `http://localhost:${port}`).origin;
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', xml: 'application/xml', txt: 'text/plain' };
const fields = { name: 100, company: 120, role: 100, email: 254, phone: 40, trade: 80, reason: 80, plan: 40, service: 40, message: 4000 };
const source = new URL('./', import.meta.url);
const rate = new Map();
let sending = 0;
let windowStart = Date.now();
let total = 0;

function json(res, status, payload, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(payload));
}

function configuredMail() {
  const { CONTACT_TENANT_ID: tenant, CONTACT_CLIENT_ID: client, CONTACT_CLIENT_SECRET: secret, CONTACT_SENDER: sender } = process.env;
  return Boolean(tenant && /^[0-9a-f-]{36}$/i.test(tenant) && client && secret && sender);
}

async function sendInquiry(data, reference) {
  const { CONTACT_TENANT_ID: tenant, CONTACT_CLIENT_ID: client, CONTACT_CLIENT_SECRET: secret, CONTACT_SENDER: sender } = process.env;
  if (!configuredMail()) return false;
  const tokenResponse = await fetch(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
    body: new URLSearchParams({ client_id: client, client_secret: secret, scope: 'https://graph.microsoft.com/.default', grant_type: 'client_credentials' }),
  });
  if (!tokenResponse.ok) throw new Error('Mail token request failed');
  const { access_token: token } = await tokenResponse.json();
  if (typeof token !== 'string' || !token) throw new Error('Mail token missing');
  const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: {
      subject: `TradeFlow AI 360 website inquiry [${reference}]`,
      body: { contentType: 'Text', content: Object.entries(data).map(([key, value]) => `${key}: ${value}`).join('\n') },
      toRecipients: [{ emailAddress: { address: recipient } }],
      replyTo: [{ emailAddress: { address: data.email } }],
    } }),
  });
  if (response.status !== 202) throw new Error('Mail request failed');
  return true;
}

async function contact(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Use the contact form.' }, { Allow: 'POST' });
  if (req.headers.origin !== origin || req.headers['sec-fetch-site'] === 'cross-site') {
    return json(res, 403, { error: 'Please submit from the TradeFlow contact page.' });
  }
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return json(res, 415, { error: 'Use the contact form.' });
  const maxBytes = 24000;
  if (Number(req.headers['content-length']) > maxBytes) return json(res, 413, { error: 'Your inquiry is too long.' });
  let data;
  try {
    const body = [];
    let size = 0;
    for await (const part of req.iterator({ destroyOnReturn: false })) {
      size += part.length;
      if (size > maxBytes) {
        res.once('finish', () => req.destroy());
        return json(res, 413, { error: 'Your inquiry is too long.' }, { Connection: 'close' });
      }
      body.push(part);
    }
    const input = JSON.parse(Buffer.concat(body).toString('utf8'));
    if (!input || Array.isArray(input) || typeof input !== 'object' || input.website !== '') throw new Error('Invalid submission');
    data = Object.fromEntries(Object.entries(fields).map(([key, limit]) => {
      const value = input[key];
      if (typeof value !== 'string' || value.length > limit || (!['phone', 'service'].includes(key) && !value.trim()) || (key !== 'message' && /[\x00-\x1f\x7f]/.test(value))) throw new Error('Invalid field');
      return [key, value.trim()];
    }));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
        !['professional', 'growth', 'services', 'enterprise', 'general'].includes(data.plan) ||
        !['', 'technical-review', 'estimating-assistance', 'bid-administration', 'onboarding', 'workflow', 'enterprise'].includes(data.service) ||
        !['Electrical', 'HVAC', 'Plumbing', 'Sitework', 'Foundation work', 'Other'].includes(data.trade) ||
        !['Sales and pricing', 'Registration and onboarding', 'Technical support', 'General question'].includes(data.reason)) throw new Error('Invalid details');
  } catch {
    return json(res, 400, { error: 'Check your contact details and required fields.' });
  }

  if (Date.now() - windowStart >= 15 * 60 * 1000) {
    rate.clear();
    total = 0;
    windowStart = Date.now();
  }
  const ip = req.socket.remoteAddress;
  const count = rate.get(ip) || 0;
  if (count >= 6 || total >= 35 || sending >= 4) {
    return json(res, 429, { error: 'Too many requests. Please try again later or email us directly.' }, { 'Retry-After': '900' });
  }
  rate.set(ip, count + 1);
  total++;
  sending++;
  const reference = randomUUID();
  try {
    if (!await sendInquiry(data, reference)) {
      return json(res, 503, { error: 'Website delivery is temporarily unavailable. Please email us directly.' });
    }
    return json(res, 202, { accepted: true, reference });
  } catch {
    process.stderr.write(`Contact delivery request failed: ${reference}\n`);
    return json(res, 502, { error: 'Delivery could not be confirmed. Please email us directly.' });
  } finally {
    sending--;
  }
}

createServer({ requestTimeout: 15000 }, async (req, res) => {
  const path = req.url?.split('?')[0];
  if (path === '/api/contact-status' && req.method === 'GET') return json(res, 200, { configured: configuredMail() });
  if (path === '/api/contact') return contact(req, res);
  const name = path === '/' ? 'index.html' : path?.slice(1);
  const ext = name?.split('.').at(-1);
  if (!['GET', 'HEAD'].includes(req.method) || !name || !/^[a-z0-9-]+\.[a-z]+$/i.test(name) || !types[ext]) {
    res.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(new URL(name, source));
    res.writeHead(200, { 'Content-Type': types[ext] + '; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, process.env.CONTACT_BIND || '127.0.0.1');
