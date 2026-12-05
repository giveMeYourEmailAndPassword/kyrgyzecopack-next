import 'server-only';
import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db';

export const sessionCookie = 'eco_admin_session';
export function tokenDigest(token: string) { return createHash('sha256').update(token).digest('hex'); }
export async function isAdmin() {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return false;
  const rows = await db()`SELECT 1 FROM eco_sessions WHERE digest=${tokenDigest(token)} AND expires_at > now()`;
  return rows.length === 1;
}
export async function requireAdmin() { if (!await isAdmin()) redirect('/admin'); }
