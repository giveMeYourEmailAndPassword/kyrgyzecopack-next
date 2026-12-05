'use server';

import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '../../lib/db';
import { sessionCookie, tokenDigest } from '../../lib/admin-session';

const derive = promisify(scrypt);
export async function signIn(form: FormData) {
  const sql = db();
  const [account] = await sql<{salt:string; digest:string}[]>`SELECT salt,digest FROM eco_admin WHERE id=1`;
  if (!account) throw new Error('Сначала выполните pnpm db:setup.');
  const h = await headers();
  const peer = process.env.VERCEL === '1' ? h.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() : undefined;
  const bucket = createHmac('sha256', account.salt).update(peer || 'site').digest('hex');
  await sql`DELETE FROM eco_login_limits WHERE until_at <= now()`;
  const attempt = await sql`INSERT INTO eco_login_limits VALUES (${bucket},1,now()+interval '10 minutes')
    ON CONFLICT (bucket) DO UPDATE SET attempts=eco_login_limits.attempts+1 WHERE eco_login_limits.attempts<10 RETURNING attempts`;
  if (!attempt.length) redirect('/admin?error=limit');
  const password = form.get('password');
  if (form.get('username') !== 'admin' || typeof password !== 'string' || password.length !== 48 || !timingSafeEqual(await derive(password,account.salt,64) as Buffer,Buffer.from(account.digest,'hex'))) redirect('/admin?error=login');
  const token = randomBytes(32).toString('hex');
  await sql.begin(async tx => {
    await tx`DELETE FROM eco_login_limits WHERE bucket=${bucket}`;
    await tx`DELETE FROM eco_sessions WHERE expires_at <= now()`;
    await tx`INSERT INTO eco_sessions VALUES (${tokenDigest(token)},now()+interval '8 hours')`;
  });
  (await cookies()).set(sessionCookie, token, { httpOnly:true, secure:process.env.NODE_ENV==='production', sameSite:'strict', path:'/admin', maxAge:8*3600 });
  redirect('/admin');
}
export async function signOut() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) await db()`DELETE FROM eco_sessions WHERE digest=${tokenDigest(token)}`;
  jar.set(sessionCookie,'',{ path:'/admin',maxAge:0,httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production' });
  redirect('/admin');
}
