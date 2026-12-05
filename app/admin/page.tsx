import { isAdmin } from '../../lib/admin-session';
import { report } from '../../lib/dashboard';
import { placements,placementLabels } from '../../lib/measurement';
import { AdminBar } from './admin-bar';
import { signIn } from './auth';
import styles from './admin.module.css';

const countries=new Intl.DisplayNames(['ru'],{type:'region'});
const localTime=new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Bishkek',dateStyle:'short',timeStyle:'short'});
const percent=(converted:number,views:number)=>views?(converted/views).toLocaleString('ru-RU',{style:'percent',maximumFractionDigits:1}):'—';
const region=(code:string)=>/^[A-Z]{2}$/.test(code)?countries.of(code):'Не определено';
export default async function Admin({searchParams}:{searchParams:Promise<{days?:string;error?:string}>}) {
  const params=await searchParams;
  if (!await isAdmin()) return <form className={styles.login} action={signIn}><img src="/assets/logo.png" alt=""/><h1>Вход в админку</h1><p>Кыргыз Эко Пак · отдел продаж</p>
    {params.error&&<p role="alert" className={styles.error}>{params.error==='limit'?'Слишком много попыток. Повторите через 10 минут.':'Неверный логин или пароль.'}</p>}
    <label>Логин<input name="username" autoComplete="username" required maxLength={80}/></label><label>Пароль<input type="password" name="password" autoComplete="current-password" required maxLength={128}/></label><button className={styles.primary}>Войти</button></form>;
  const days=[1,7,30,90].includes(Number(params.days))?Number(params.days):7;
  const {total,slices,buttons,recent}=await report(days);
  return <><AdminBar active="stats"/><h1>Статистика сайта</h1><div className={styles.tabs}>{[1,7,30,90].map(n=><a key={n} href={'/admin?days='+n} aria-current={n===days?'page':undefined}>{n===1?'24 часа':n+' дней'}</a>)}</div>
    <div className={styles.cards}>{[['Открытия страницы',total.views],['Нажатия на WhatsApp',total.clicks],['Открытия с переходом',total.converted],['Конверсия в переход',percent(total.converted,total.views)]].map(([label,value])=><div key={label} className={styles.card}><span>{label}</span><strong>{value}</strong></div>)}</div>
    <p className={styles.muted}>Конверсия — доля открытий страницы, с которых хотя бы раз нажали WhatsApp. Повторные нажатия с одного открытия добавляют клики, но не увеличивают конверсию. Это переход в чат, а не подтверждённый заказ.</p>
    <p className={styles.muted}>За последние {days} сут. Каждая загрузка публичной страницы считается отдельно. Вернувшихся посетителей не распознаём. Открытия админки и посещения с отключённой аналитикой не учитываются.</p>
    {(['source','country','device'] as const).map((category,i)=><div key={category} className={styles.panel}><h2>{['Откуда приходят · источник / канал / кампания','Страны посещений','Устройства'][i]}</h2>{!total.views?<p>За период нет открытий.</p>:<div className={styles.table}><table><thead><tr><th>{['Источник','Страна','Устройство'][i]}</th><th>Открытия</th><th>С переходом</th><th>Конверсия</th></tr></thead><tbody>{slices.filter(s=>s.category===category).slice(0,50).map(s=><tr key={s.label}><td>{category==='country'?region(s.label||''):s.label}</td><td>{s.views}</td><td>{s.converted}</td><td>{percent(s.converted,s.views)}</td></tr>)}</tbody></table></div>}</div>)}
    <div className={styles.panel}><h2>Какие кнопки ведут в WhatsApp</h2><div className={styles.table}><table><thead><tr><th>Место на сайте</th><th>Все нажатия</th><th>Открытия с нажатием</th></tr></thead><tbody>{placements.map(p=>{const b=buttons.find(row=>row.placement===p);return <tr key={p}><td>{placementLabels[p]}</td><td>{b?.clicks||0}</td><td>{b?.views||0}</td></tr>})}</tbody></table></div></div>
    <div className={styles.panel}><h2>Последние 25 открытий</h2><p className={styles.muted}>Время Бишкека. Страна и город определяются по данным Vercel, когда они доступны. Имена, IP и содержимое заявок здесь не сохраняются.</p>{!recent.length?<p>Событий пока нет.</p>:<div className={styles.table}><table><thead><tr><th>Когда</th><th>Откуда</th><th>Источник</th><th>Устройство</th><th>WhatsApp</th></tr></thead><tbody>{recent.map((r,i)=><tr key={i}><td>{localTime.format(r.started)}</td><td>{[region(r.country),r.city].filter(Boolean).join(', ')}</td><td>{[r.source||r.referrer||'Прямой / неизвестно',r.medium,r.campaign].filter(Boolean).join(' / ')}</td><td>{r.device}</td><td>{r.clicks}</td></tr>)}</tbody></table></div>}</div>
  </>;
}
