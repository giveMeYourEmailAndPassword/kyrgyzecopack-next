import { getAdminEmailSettings, passwordMaxLength, passwordMinLength } from '../../../lib/admin-account';
import { adminMailConfig } from '../../../lib/admin-mail';
import { requireAdmin } from '../../../lib/admin-session';
import { AdminBar } from '../admin-bar';
import { changePassword, saveRecoveryEmail } from '../auth';
import styles from '../admin.module.css';
import { CurrentPasswordField, NewPasswordFields } from '../password-fields';

const errors: Record<string, string> = {
  limit: 'Слишком много попыток. Повторите через 10 минут.',
  'current-password': 'Текущий пароль неверен.',
  'new-password': `Введите новый пароль от ${passwordMinLength} до ${passwordMaxLength} символов, отличный от текущего, и повторите его.`,
  email: 'Укажите корректный адрес электронной почты.',
  'mail-delivery': 'Адрес сохранён, но не удалось отправить письмо. Попробуйте ещё раз.',
};

export default async function AdminAccount({ searchParams }: { searchParams: Promise<{ error?: string; status?: string }> }) {
  await requireAdmin();
  const [settings, params] = await Promise.all([getAdminEmailSettings(), searchParams]);
  const mailReady = adminMailConfig() !== null;
  const error = typeof params.error === 'string' && Object.hasOwn(errors, params.error) ? errors[params.error] : undefined;
  return <>
    <AdminBar active="account" />
    <h1>Аккаунт администратора</h1>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {params.status === 'verification-sent' && <p role="status" className={styles.success}>Письмо отправлено. Откройте ссылку в письме и подтвердите адрес.</p>}
    {params.status === 'email-saved' && <p role="status" className={styles.success}>Адрес сохранён. Для восстановления пароля его нужно подтвердить.</p>}
    <section className={styles.panel}>
      <h2>Пароль</h2>
      <p>После смены пароля все сеансы администрирования завершатся.</p>
      <form action={changePassword}>
        <CurrentPasswordField />
        <NewPasswordFields />
        <button className={styles.primary}>Сменить пароль</button>
      </form>
    </section>
    <section className={styles.panel}>
      <h2>Почта для восстановления</h2>
      {settings?.email ? <p>Подтверждённый адрес: <strong>{settings.email}</strong></p> : <p>Подтверждённого адреса пока нет.</p>}
      {settings?.pending && <p>Ожидает подтверждения: <strong>{settings.pending}</strong></p>}
      <p>Для восстановления пароля используется только подтверждённый адрес.</p>
      {!mailReady && <p>Адрес можно сохранить сейчас. После настройки отправки писем вернитесь сюда и отправьте подтверждение.</p>}
      <form action={saveRecoveryEmail}>
        <label>Адрес электронной почты<input type="email" name="email" autoComplete="email" defaultValue={settings?.pending ?? ''} required maxLength={254} /></label>
        <CurrentPasswordField />
        <button className={styles.primary}>{mailReady ? 'Сохранить и отправить подтверждение' : 'Сохранить адрес'}</button>
      </form>
    </section>
  </>;
}
