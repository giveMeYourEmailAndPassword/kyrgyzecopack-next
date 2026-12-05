import { signOut } from './auth';
import styles from './admin.module.css';

export function AdminBar({active}:{active:'stats'|'content'}) {
  return <div className={styles.bar}><b>Кыргыз Эко Пак · Управление</b><div role="navigation" aria-label="Разделы админки"><a href="/admin" aria-current={active==='stats'?'page':undefined}>Статистика</a><a href="/admin/content" aria-current={active==='content'?'page':undefined}>Контент</a><a href="/">На сайт</a><form action={signOut}><button>Выйти</button></form></div></div>;
}
