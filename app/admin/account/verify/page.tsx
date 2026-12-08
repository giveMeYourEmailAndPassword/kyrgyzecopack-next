import type { Metadata } from 'next';
import { isActiveAdminLink, isAdminToken } from '../../../../lib/admin-account';
import { confirmEmail } from '../../auth';
import styles from '../../admin.module.css';

export const metadata: Metadata = { referrer: 'no-referrer' };

export default async function VerifyEmail({ searchParams }: { searchParams: Promise<{ token?: string; status?: string }> }) {
  const { token, status } = await searchParams;
  const verified = status === 'verified';
  const valid = !verified && isAdminToken(token) && await isActiveAdminLink('verify-email', token);
  return <section className={styles.login}>
    <h1>Подтверждение почты</h1>
    {verified ? <p role="status" className={styles.success}>Адрес подтверждён.</p> : valid ? <form action={confirmEmail}>
      <input type="hidden" name="token" value={token} />
      <p>Подтвердите адрес для восстановления пароля администратора.</p>
      <button className={styles.primary}>Подтвердить адрес</button>
    </form> : <p role="alert" className={styles.error}>Ссылка недействительна или устарела. Запросите новое письмо в настройках аккаунта.</p>}
    <p><a href="/admin/account">В настройки аккаунта</a></p>
  </section>;
}
