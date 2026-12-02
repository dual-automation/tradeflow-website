import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { openContactRateLimiter } from '../contact-rate-limit.mjs';

test('workers sharing a database enforce a common sender and concurrency cap', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'tradeflow-contact-'));
  try {
    const database = join(directory, 'contact.sqlite');
    const secret = 'synthetic-test-key-at-least-32-bytes';
    const first = openContactRateLimiter(database, secret);
    const second = openContactRateLimiter(database, secret);
    const time = 1_000_000;
    for (let i = 0; i < 4; i++) assert.equal(first.reserve('attempt-' + i, '192.0.2.1', time), 0);
    assert.equal(second.reserve('concurrent', '192.0.2.2', time), 60);
    first.finish('attempt-0');
    assert.equal(second.reserve('attempt-4', '192.0.2.1', time), 0);
    second.finish('attempt-4');
    assert.equal(first.reserve('attempt-5', '192.0.2.1', time), 0);
    assert.equal(second.reserve('sender-capped', '192.0.2.1', time), 900);
    assert.equal(second.reserve('next-window', '192.0.2.1', time + 900_000), 0);
    for (let i = 0; i < 34; i++) {
      const ref = 'global-' + i;
      assert.equal(first.reserve(ref, '198.51.100.' + i, time + 900_000), 0);
      first.finish(ref);
    }
    assert.equal(second.reserve('global-capped', '198.51.100.200', time + 900_000), 900);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
