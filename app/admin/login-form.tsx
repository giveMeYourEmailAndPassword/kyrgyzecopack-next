import { passwordMaxLength } from '../../lib/admin-account';
import { signIn } from './auth';
import styles from './admin.module.css';

export function LoginForm({ error }: { error?: string }) {
  const success = error === 'password-reset' || error === 'password-changed';
  return <form className={styles.login} action={signIn}>
    <img src="/assets/logo.png" alt="" />
    <h1>Вход в админку</h1>
    <p>Кыргыз Эко Пак · отдел продаж</p>
    {success && <p role="status" className={styles.success}>Пароль изменён. Войдите с новым паролем.</p>}
    {error === 'limit' && <p role="alert" className={styles.error}>Слишком много попыток. Повторите через 10 минут.</p>}
    {error === 'login' && <p role="alert" className={styles.error}>Неверный логин или пароль.</p>}
    <label>Логин<input name="username" autoComplete="username" required maxLength={80} /></label>
    <label>Пароль<input type="password" name="password" autoComplete="current-password" required maxLength={passwordMaxLength} /></label>
    <button className={styles.primary}>Войти</button>
    <p><a href="/admin/recovery">Забыли пароль?</a></p>
  </form>;
}
