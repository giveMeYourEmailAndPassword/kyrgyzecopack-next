import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isActiveAdminSession, isAdminToken, sessionSeconds, tokenDigest } from './admin-account';

export const sessionCookie = 'eco_admin_session';

export async function readAdminSessionDigest() {
  const token = (await cookies()).get(sessionCookie)?.value;
  return isAdminToken(token) ? tokenDigest(token) : null;
}

export async function writeAdminSession(token: string | null) {
  (await cookies()).set(sessionCookie, token ?? '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/admin',
    maxAge: token ? sessionSeconds : 0,
  });
}

export async function isAdmin() {
  const digest = await readAdminSessionDigest();
  return digest !== null && await isActiveAdminSession(digest);
}

export async function requireAdmin() { if (!await isAdmin()) redirect('/admin'); }
