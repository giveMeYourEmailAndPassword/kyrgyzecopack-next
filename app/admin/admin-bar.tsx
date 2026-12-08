import { signOut } from './auth';
import styles from './admin.module.css';

const sections = [['stats', '/admin', 'Статистика'], ['content', '/admin/content', 'Контент'],
  ['products', '/admin/products', 'Товары'], ['account', '/admin/account', 'Аккаунт']] as const;

export function AdminBar({active}:{active:typeof sections[number][0]}) {
  return <div className={styles.bar}><b>Кыргыз Эко Пак · Управление</b><div role="navigation" aria-label="Разделы админки">{sections.map(([id, href, label]) =>
    <a key={id} href={href} aria-current={active===id?'page':undefined}>{label}</a>)}<a href="/">На сайт</a><form action={signOut}><button>Выйти</button></form></div></div>;
}
