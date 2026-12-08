import 'server-only';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type postgres from 'postgres';
import { db } from './db';

const derive = promisify(scrypt);
export const passwordMinLength = 12;
export const passwordMaxLength = 128;
export const sessionSeconds = 8 * 60 * 60;

type Credentials = { salt: string; digest: string };
type Account = Credentials & { username: string };
type LinkPurpose = 'verify-email' | 'reset-password';

export function newAdminToken() { return randomBytes(32).toString('hex'); }
export function isAdminToken(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
}
export function tokenDigest(token: string) { return createHash('sha256').update(token).digest('hex'); }

export function isCurrentPassword(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= passwordMaxLength;
}

export function isNewPassword(value: unknown): value is string {
  return isCurrentPassword(value) && value.length >= passwordMinLength;
}

export async function passwordMatches(password: string, account: Credentials) {
  const actual = await derive(password, account.salt, 64) as Buffer;
  return timingSafeEqual(actual, Buffer.from(account.digest, 'hex'));
}

async function credentials(password: string): Promise<Credentials> {
  const salt = randomBytes(16).toString('hex');
  return { salt, digest: (await derive(password, salt, 64) as Buffer).toString('hex') };
}

export async function allowAdminAttempt(bucket: string, maximum: number, seconds: number, sql: postgres.Sql | postgres.TransactionSql = db()) {
  const attempts = await sql`
    INSERT INTO eco_login_limits (bucket, attempts, until_at)
    VALUES (${bucket}, 1, statement_timestamp() + make_interval(secs => ${seconds}))
    ON CONFLICT (bucket) DO UPDATE SET
      attempts = CASE WHEN eco_login_limits.until_at <= statement_timestamp() THEN 1 ELSE eco_login_limits.attempts + 1 END,
      until_at = CASE WHEN eco_login_limits.until_at <= statement_timestamp() THEN EXCLUDED.until_at ELSE eco_login_limits.until_at END
    WHERE eco_login_limits.until_at <= statement_timestamp() OR eco_login_limits.attempts < ${maximum}
    RETURNING attempts`;
  return attempts.length === 1;
}

export async function getAdminCredentials() {
  const [account] = await db()<Account[]>`SELECT username, salt, digest FROM eco_admin WHERE id=1`;
  return account;
}

export async function isActiveAdminSession(digest: string) {
  const rows = await db()`SELECT 1 FROM eco_sessions WHERE digest=${digest} AND expires_at > now()`;
  return rows.length === 1;
}

export async function createAdminSession(account: Credentials, bucket: string) {
  const token = newAdminToken();
  return db().begin(async tx => {
    // Serialize a login using old credentials with password changes and recovery.
    const sessions = await tx`
      INSERT INTO eco_sessions (digest, expires_at)
      SELECT ${tokenDigest(token)}, now() + make_interval(secs => ${sessionSeconds})
      FROM eco_admin WHERE id=1 AND salt=${account.salt} AND digest=${account.digest} FOR SHARE
      RETURNING digest`;
    if (!sessions.length) return null;
    await tx`DELETE FROM eco_login_limits WHERE bucket=${bucket} OR until_at <= now()`;
    await tx`DELETE FROM eco_sessions WHERE expires_at <= now()`;
    return token;
  });
}

export async function revokeAdminSession(digest: string) {
  await db()`DELETE FROM eco_sessions WHERE digest=${digest}`;
}

async function lockAccount(tx: postgres.TransactionSql) {
  const [account] = await tx<(Credentials & { email: string | null })[]>`
    SELECT salt, digest, email FROM eco_admin WHERE id=1 FOR UPDATE`;
  return account;
}

async function lockAuthorizedAccount(tx: postgres.TransactionSql, previous: Credentials, session: string) {
  const account = await lockAccount(tx);
  if (!account || account.salt !== previous.salt || account.digest !== previous.digest) return false;
  const rows = await tx`SELECT 1 FROM eco_sessions WHERE digest=${session} AND expires_at > clock_timestamp() FOR SHARE`;
  return rows.length === 1;
}

async function rotatePassword(tx: postgres.TransactionSql, next: Credentials) {
  await tx`UPDATE eco_admin SET salt=${next.salt}, digest=${next.digest} WHERE id=1`;
  await tx`DELETE FROM eco_admin_links`;
  await tx`DELETE FROM eco_sessions`;
}

export async function changeAdminPassword(previous: Credentials, session: string, password: string) {
  const next = await credentials(password);
  return db().begin(async tx => {
    if (!await lockAuthorizedAccount(tx, previous, session)) return false;
    await rotatePassword(tx, next);
    return true;
  });
}

export async function getAdminEmailSettings() {
  const [account] = await db()<{ email: string | null; pending: string | null }[]>`
    SELECT email, pending_email AS pending FROM eco_admin WHERE id=1`;
  return account;
}

export async function saveAdminEmail(previous: Credentials, session: string, email: string, sendVerification: boolean) {
  const token = sendVerification ? newAdminToken() : null;
  return db().begin(async tx => {
    if (!await lockAuthorizedAccount(tx, previous, session)) return null;
    await tx`UPDATE eco_admin SET pending_email=${email} WHERE id=1`;
    await tx`DELETE FROM eco_admin_links WHERE expires_at <= now()
      OR (purpose='verify-email' AND (email<>${email} OR ${sendVerification}))`;
    if (token) await tx`INSERT INTO eco_admin_links (digest, purpose, email, expires_at)
      VALUES (${tokenDigest(token)}, 'verify-email', ${email}, now() + interval '24 hours')`;
    return { token };
  });
}

export async function issuePasswordRecovery(email: string) {
  return db().begin(async tx => {
    const account = await lockAccount(tx);
    if (!account?.email || account.email.toLowerCase() !== email.toLowerCase()) return null;
    if (!await allowAdminAttempt('recovery-delivery', 3, 30 * 60, tx)) return null;
    const token = newAdminToken();
    await tx`DELETE FROM eco_admin_links WHERE expires_at <= now()`;
    await tx`INSERT INTO eco_admin_links (digest, purpose, email, expires_at)
      VALUES (${tokenDigest(token)}, 'reset-password', ${account.email}, now() + interval '30 minutes')`;
    return { email: account.email, token };
  });
}

export async function isActiveAdminLink(purpose: LinkPurpose, token: string) {
  const rows = await db()`SELECT 1 FROM eco_admin_links
    WHERE digest=${tokenDigest(token)} AND purpose=${purpose} AND expires_at > now()`;
  return rows.length === 1;
}

async function consumeLink(tx: postgres.TransactionSql, purpose: LinkPurpose, token: string) {
  const [link] = await tx<{ email: string }[]>`DELETE FROM eco_admin_links
    WHERE digest=${tokenDigest(token)} AND purpose=${purpose} AND expires_at > clock_timestamp() RETURNING email`;
  return link;
}

export async function verifyAdminEmail(token: string) {
  return db().begin(async tx => {
    if (!await lockAccount(tx)) return false;
    const link = await consumeLink(tx, 'verify-email', token);
    if (!link) return false;
    await tx`UPDATE eco_admin SET email=${link.email}, pending_email=NULL WHERE id=1`;
    await tx`DELETE FROM eco_admin_links WHERE purpose='reset-password'`;
    return true;
  });
}

export async function resetAdminPassword(token: string, password: string) {
  if (!await isActiveAdminLink('reset-password', token)) return false;
  const next = await credentials(password);
  return db().begin(async tx => {
    const account = await lockAccount(tx);
    if (!account?.email) return false;
    const link = await consumeLink(tx, 'reset-password', token);
    if (link?.email !== account.email) return false;
    await rotatePassword(tx, next);
    return true;
  });
}
