// Run with: bun --conditions=react-server scripts/test-admin-account.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomBytes, scryptSync } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import {
  allowAdminAttempt, changeAdminPassword, createAdminSession, getAdminCredentials, getAdminEmailSettings,
  isActiveAdminLink, isActiveAdminSession, issuePasswordRecovery, passwordMatches, resetAdminPassword,
  revokeAdminSession, saveAdminEmail, tokenDigest, verifyAdminEmail,
} from '../lib/admin-account.ts';
import { db } from '../lib/db.ts';

const directory = await mkdtemp('/tmp/ecopack-auth-');
const data = join(directory, 'pg');
const run = (command, args) => execFileSync(command, args, { stdio: 'pipe' });
let running = false;
let sql;
try {
  // No TCP listener or external database settings: every run owns its PostgreSQL cluster.
  run('initdb', ['-D', data, '-U', 'authcheck', '-A', 'trust', '--no-locale']);
  run('pg_ctl', ['-D', data, '-l', join(directory, 'postgres.log'), '-o', `-k ${directory} -h ''`, '-w', 'start']);
  running = true;
  process.env.ECOPACK_DATABASE_URL = `postgres://authcheck@localhost/postgres?host=${encodeURIComponent(directory)}&port=5432`;
  sql = db();
  await sql.unsafe(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8')).simple();
  // The deployed database already allowed a custom username before this migration.
  await sql`ALTER TABLE eco_admin ADD COLUMN username text NOT NULL DEFAULT 'admin'`;
  const migration = await readFile(new URL('../db/admin-account.sql', import.meta.url), 'utf8');
  const bootstrapPassword = randomBytes(36).toString('base64url');
  const salt = randomBytes(16).toString('hex');
  await sql`INSERT INTO eco_admin (id, username, salt, digest)
    VALUES (1, 'custom-admin', ${salt}, ${scryptSync(bootstrapPassword, salt, 64).toString('hex')})`;
  await sql.unsafe(migration).simple();
  await sql.unsafe(migration).simple();
  await sql`INSERT INTO eco_admin_links (digest,purpose,email,expires_at)
    VALUES ('legacy-verify','verify-email','legacy@example.com', now()+interval '1 hour')`;
  await sql.unsafe(await readFile(new URL('../db/admin-pending-email.sql', import.meta.url), 'utf8')).simple();
  assert.deepEqual({ ...await getAdminEmailSettings() }, { email: null, pending: 'legacy@example.com' });

  const tries = await Promise.all(Array.from({ length: 12 }, () => allowAdminAttempt('scope', 3, 600)));
  assert.equal(tries.filter(Boolean).length, 3, 'parallel attempts cannot overrun a limit');
  assert.equal(await allowAdminAttempt('scope', 3, 600), false);
  await sql`UPDATE eco_login_limits SET until_at=now()-interval '1 second' WHERE bucket='scope'`;
  assert.equal(await allowAdminAttempt('scope', 3, 600), true, 'expired counters reset without a cleanup job');

  const initial = await getAdminCredentials();
  assert.equal(initial.username, 'custom-admin');
  assert.equal(await passwordMatches('wrong-current-password', initial), false);
  assert.equal(await passwordMatches(bootstrapPassword, initial), true);
  const session = tokenDigest(await createAdminSession(initial, 'change-session'));
  const other = tokenDigest(await createAdminSession(initial, 'other-session'));
  const revoked = tokenDigest(await createAdminSession(initial, 'revoked-session'));
  await revokeAdminSession(revoked);
  assert.equal(await changeAdminPassword(initial, revoked, 'not-authorized-password'), false);
  const changed = 'new-password-after-change';
  assert.equal(await changeAdminPassword(initial, session, changed), true);
  assert.equal(await isActiveAdminSession(session), false);
  assert.equal(await isActiveAdminSession(other), false);
  assert.equal(await createAdminSession(initial, 'stale-session'), null, 'old credentials cannot mint a session after rotation');
  const current = await getAdminCredentials();
  assert.equal(await passwordMatches(bootstrapPassword, current), false);
  assert.equal(await passwordMatches(changed, current), true);
  const currentSession = tokenDigest(await createAdminSession(current, 'current-session'));

  const firstEmail = 'First@example.com';
  const secondEmail = 'Second@example.com';
  assert.equal(await saveAdminEmail(current, session, firstEmail, false), null, 'a revoked session cannot save a pending address');
  assert.deepEqual(await saveAdminEmail(current, currentSession, firstEmail, false), { token: null });
  assert.deepEqual({ ...await getAdminEmailSettings() }, { email: null, pending: firstEmail });
  assert.equal(await issuePasswordRecovery(firstEmail), null, 'an address saved before mail setup is not usable for recovery');
  const { token: verification } = await saveAdminEmail(current, currentSession, firstEmail, true);
  assert.ok(verification);
  assert.equal(await issuePasswordRecovery(firstEmail), null, 'unconfirmed addresses cannot receive recovery links');
  assert.equal(await resetAdminPassword(verification, 'must-not-change'), false, 'a verification link cannot reset a password');
  const verified = await Promise.all([verifyAdminEmail(verification), verifyAdminEmail(verification)]);
  assert.equal(verified.filter(Boolean).length, 1, 'confirmation is single-use under concurrent submissions');
  assert.deepEqual({ ...await getAdminEmailSettings() }, { email: firstEmail, pending: null });
  const firstRecovery = await issuePasswordRecovery(firstEmail.toLowerCase());
  assert.equal(firstRecovery.email, firstEmail, 'deliver to the stored address, not the supplied value');
  const { token: abandoned } = await saveAdminEmail(current, currentSession, 'abandoned@example.com', true);
  assert.deepEqual(await saveAdminEmail(current, currentSession, secondEmail, false), { token: null });
  assert.equal(await verifyAdminEmail(abandoned), false, 'replacing a pending address invalidates its old link');
  assert.deepEqual({ ...await getAdminEmailSettings() }, { email: firstEmail, pending: secondEmail });
  const { token: replacement } = await saveAdminEmail(current, currentSession, secondEmail, true);
  assert.ok(replacement);
  assert.equal(await issuePasswordRecovery(secondEmail), null);
  assert.equal((await issuePasswordRecovery(firstEmail)).email, firstEmail, 'the confirmed address remains usable while a change is pending');
  assert.equal(await verifyAdminEmail(replacement), true);
  assert.equal(await isActiveAdminLink('reset-password', firstRecovery.token), false, 'confirming a new address revokes old recovery links');
  assert.equal(await issuePasswordRecovery(firstEmail), null);
  await sql`UPDATE eco_login_limits SET until_at=now()-interval '1 second' WHERE bucket='recovery-delivery'`;
  const expired = await issuePasswordRecovery(secondEmail);
  const recovery = await issuePasswordRecovery(secondEmail);
  const unused = await issuePasswordRecovery(secondEmail);
  assert.equal(await issuePasswordRecovery(secondEmail), null, 'delivery caps apply to the account across requests');
  await sql`UPDATE eco_admin_links SET expires_at=now()-interval '1 second' WHERE digest=${tokenDigest(expired.token)}`;
  assert.equal(await resetAdminPassword(expired.token, 'must-not-change'), false);
  const passwords = ['first-concurrent-reset', 'second-concurrent-reset'];
  const results = await Promise.all(passwords.map(password => resetAdminPassword(recovery.token, password)));
  assert.equal(results.filter(Boolean).length, 1, 'reset succeeds exactly once under concurrent redemption');
  assert.equal(await resetAdminPassword(recovery.token, 'must-not-change'), false);
  assert.equal(await resetAdminPassword(unused.token, 'must-not-change'), false, 'password rotation invalidates the other links');
  assert.equal(await isActiveAdminSession(currentSession), false);
  const reset = await getAdminCredentials();
  assert.equal(await passwordMatches(changed, reset), false);
  assert.equal(await passwordMatches(passwords[results.indexOf(true)], reset), true);
  console.log('Admin account checks passed (migration, sessions, throttles, email, expiry and concurrent redemption).');
} finally {
  await sql?.end({ timeout: 1 });
  if (running) run('pg_ctl', ['-D', data, '-m', 'fast', '-w', 'stop']);
  await rm(directory, { recursive: true, force: true });
}
