import type { Metadata } from 'next';
import { isActiveAdminLink, isAdminToken } from '../../../../lib/admin-account';
import { resetPassword } from '../../auth';
import styles from '../../admin.module.css';
import { NewPasswordFields } from '../../password-fields';

export const metadata: Metadata = { referrer: 'no-referrer' };

export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const { token, error } = await searchParams;
  const valid = isAdminToken(token) && await isActiveAdminLink('reset-password', token);
  return <section className={styles.login}>
    <h1>Новый пароль</h1>
    {valid ? <form action={resetPassword}>
      {error === 'limit' && <p role="alert" className={styles.error}>Слишком много попыток. Повторите через 15 минут.</p>}
      {error === 'password' && <p role="alert" className={styles.error}>Проверьте длину пароля и убедитесь, что оба поля совпадают.</p>}
      <input type="hidden" name="token" value={token} />
      <NewPasswordFields />
      <button className={styles.primary}>Сохранить новый пароль</button>
    </form> : <p role="alert" className={styles.error}>Ссылка недействительна, уже использована или устарела.</p>}
    <p><a href="/admin/recovery">Запросить ссылку снова</a></p>
  </section>;
}
