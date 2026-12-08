import { requestPasswordRecovery } from '../auth';
import styles from '../admin.module.css';

export default async function Recovery({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return <section className={styles.login}>
    <h1>Восстановление пароля</h1>
    {status === 'requested' && <p role="status" className={styles.success}>
      Если этот адрес подтверждён, на него придёт письмо со ссылкой. Проверьте также папку «Спам».
    </p>}
    <form action={requestPasswordRecovery}>
      <label>Почта администратора<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
      <button className={styles.primary}>Запросить ссылку</button>
    </form>
    <p><a href="/admin">Вернуться ко входу</a></p>
  </section>;
}
