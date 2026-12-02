import { createHmac } from 'node:crypto';
import { isAbsolute } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const windowMs = 15 * 60_000;
const leaseMs = 60_000;
const senderLimit = 6;
const globalLimit = 35;
const concurrentLimit = 4;

export function openContactRateLimiter(path, secret) {
  if (!path || !isAbsolute(path) || !secret || Buffer.byteLength(secret) < 32) {
    throw new Error('Contact delivery requires an absolute persistent rate-limit database and a secret of at least 32 bytes.');
  }
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA busy_timeout = 1000;
    PRAGMA synchronous = FULL;
    CREATE TABLE IF NOT EXISTS contact_attempt (
      reference TEXT PRIMARY KEY, sender_key TEXT NOT NULL, started_at INTEGER NOT NULL, finished INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS contact_attempt_started ON contact_attempt(started_at);
  `);
  const clear = db.prepare('DELETE FROM contact_attempt WHERE started_at <= ?');
  const count = db.prepare(`SELECT COUNT(*) AS total,
    SUM(CASE WHEN sender_key = ? THEN 1 ELSE 0 END) AS sender,
    SUM(CASE WHEN finished = 0 AND started_at > ? THEN 1 ELSE 0 END) AS active
    FROM contact_attempt`);
  const insert = db.prepare('INSERT INTO contact_attempt(reference, sender_key, started_at) VALUES (?, ?, ?)');
  const finish = db.prepare('UPDATE contact_attempt SET finished = 1 WHERE reference = ?');
  return {
    reserve(reference, address, now = Date.now()) {
      const key = createHmac('sha256', secret).update(address).digest('hex');
      db.exec('BEGIN IMMEDIATE');
      try {
        clear.run(now - windowMs);
        const usage = count.get(key, now - leaseMs);
        const retryAfter = usage.total >= globalLimit || usage.sender >= senderLimit ? windowMs / 1000 :
          usage.active >= concurrentLimit ? leaseMs / 1000 : 0;
        if (!retryAfter) insert.run(reference, key, now);
        db.exec('COMMIT');
        return retryAfter;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    finish(reference) { finish.run(reference); },
  };
}
