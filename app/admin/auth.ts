'use server';

import { isIP } from 'node:net';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { z } from 'zod';
import {
  allowAdminAttempt, changeAdminPassword, createAdminSession, getAdminCredentials, isActiveAdminSession,
  isAdminToken, isCurrentPassword, isNewPassword, issuePasswordRecovery,
  passwordMatches, resetAdminPassword, revokeAdminSession, saveAdminEmail, tokenDigest, verifyAdminEmail,
} from '../../lib/admin-account';
import { adminMailConfig, sendAdminLink } from '../../lib/admin-mail';
import { readAdminSessionDigest, writeAdminSession } from '../../lib/admin-session';

const emailSchema = z.email().max(254);

function readEmail(value: FormDataEntryValue | null) {
  const result = emailSchema.safeParse(typeof value === 'string' ? value.trim() : value);
  return result.success ? result.data : null;
}

async function clientBucket(purpose: string) {
  // Trust the platform-injected address only on Vercel; elsewhere use a site-wide bucket.
  const peer = process.env.VERCEL === '1'
    ? (await headers()).get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
    : undefined;
  return peer && isIP(peer) ? `${purpose}:${tokenDigest(peer)}` : `${purpose}:site`;
}

export async function signIn(form: FormData) {
  const bucket = await clientBucket('login');
  if (!await allowAdminAttempt(bucket, 10, 10 * 60)) redirect('/admin?error=limit');
  const account = await getAdminCredentials();
  const password = form.get('password');
  if (!account || form.get('username') !== account.username || !isCurrentPassword(password)
    || !await passwordMatches(password, account)) redirect('/admin?error=login');
  const token = await createAdminSession(account, bucket);
  if (!token) redirect('/admin?error=login');
  await writeAdminSession(token);
  redirect('/admin');
}

export async function signOut() {
  const digest = await readAdminSessionDigest();
  if (digest) await revokeAdminSession(digest);
  await writeAdminSession(null);
  redirect('/admin');
}

async function reauthenticate(password: FormDataEntryValue | null) {
  const session = await readAdminSessionDigest();
  if (!session || !await isActiveAdminSession(session)) redirect('/admin');
  if (!await allowAdminAttempt('account-settings', 10, 10 * 60)) redirect('/admin/account?error=limit');
  const account = await getAdminCredentials();
  if (!account || !isCurrentPassword(password) || !await passwordMatches(password, account)) {
    redirect('/admin/account?error=current-password');
  }
  return { account, session };
}

export async function changePassword(form: FormData) {
  const current = form.get('currentPassword');
  const { account, session } = await reauthenticate(current);
  const password = form.get('password');
  if (!isNewPassword(password) || form.get('confirmPassword') !== password || password === current) {
    redirect('/admin/account?error=new-password');
  }
  if (!await changeAdminPassword(account, session, password)) redirect('/admin');
  await writeAdminSession(null);
  redirect('/admin?error=password-changed');
}

export async function saveRecoveryEmail(form: FormData) {
  const { account, session } = await reauthenticate(form.get('currentPassword'));
  const email = readEmail(form.get('email'));
  if (!email) redirect('/admin/account?error=email');
  const mail = adminMailConfig();
  const saved = await saveAdminEmail(account, session, email, mail !== null);
  if (!saved) redirect('/admin');
  if (!mail || !saved.token) redirect('/admin/account?status=email-saved');
  try {
    await sendAdminLink(mail, 'verify', email, saved.token);
  } catch {
    console.error('Не удалось отправить подтверждение почты администратора.');
    redirect('/admin/account?error=mail-delivery');
  }
  redirect('/admin/account?status=verification-sent');
}

export async function confirmEmail(form: FormData) {
  const token = form.get('token');
  if (!isAdminToken(token) || !await allowAdminAttempt(await clientBucket('verify-email'), 20, 15 * 60)
    || !await verifyAdminEmail(token)) redirect('/admin/account/verify?error=link');
  redirect('/admin/account/verify?status=verified');
}

export async function requestPasswordRecovery(form: FormData) {
  if (await allowAdminAttempt(await clientBucket('recovery-request'), 10, 15 * 60)) {
    const email = readEmail(form.get('email'));
    const mail = adminMailConfig();
    if (email && mail) after(async () => {
      try {
        const link = await issuePasswordRecovery(email);
        if (link) await sendAdminLink(mail, 'reset', link.email, link.token);
      } catch {
        console.error('Не удалось обработать восстановление пароля администратора.');
      }
    });
  }
  redirect('/admin/recovery?status=requested');
}

export async function resetPassword(form: FormData) {
  const token = form.get('token');
  if (!isAdminToken(token)) redirect('/admin/recovery/reset?error=link');
  const path = `/admin/recovery/reset?token=${token}`;
  if (!await allowAdminAttempt(await clientBucket('recovery-reset'), 20, 15 * 60)) redirect(`${path}&error=limit`);
  const password = form.get('password');
  if (!isNewPassword(password) || form.get('confirmPassword') !== password) redirect(`${path}&error=password`);
  if (!await resetAdminPassword(token, password)) redirect('/admin/recovery/reset?error=link');
  await writeAdminSession(null);
  redirect('/admin?error=password-reset');
}
