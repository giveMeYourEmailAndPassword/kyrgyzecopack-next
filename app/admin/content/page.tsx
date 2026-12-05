import { requireAdmin } from '../../../lib/admin-session';
import { loadContent } from '../../../lib/content';
import { groups } from '../../../lib/content-fields';
import { AdminBar } from '../admin-bar';
import styles from '../admin.module.css';
import { publish } from './actions';

export default async function Editor({searchParams}:{searchParams:Promise<{group?:string;status?:string;field?:string}>}) {
  await requireAdmin();
  const [params,{values,version}]=await Promise.all([searchParams,loadContent()]);
  const group=groups.find(g=>g.id===params.group)||groups[0];
  const badField=group.fields.find(f=>f.key===params.field);
  return <><AdminBar active="content"/><h1>Контент сайта</h1><p>Выберите раздел. После публикации изменения сразу видны на сайте.</p><div className={styles.edit}>
    <div className={styles.tabs} aria-label="Редактируемые разделы">{groups.map(g=><a key={g.id} aria-current={g===group?'page':undefined} href={'/admin/content?group='+g.id}>{g.title}</a>)}</div>
    <form className={styles.panel} action={publish}><h2>{group.title}</h2>
      {params.status==='saved'&&<p role="status" className={styles.success}>Изменения опубликованы.</p>}
      {params.status==='invalid'&&<p role="alert" className={styles.error}>Проверьте значение{badField?' поля «'+badField.label+'»':''}.</p>}
      {params.status==='prices'&&<p role="alert" className={styles.error}>Оптовая цена не должна быть выше предыдущей ступени.</p>}
      {params.status==='conflict'&&<p role="alert" className={styles.error}>Контент уже изменился. Показана свежая версия; проверьте её перед публикацией.</p>}
      {group.id==='faq'&&<p className={styles.muted}>Подстановки: {'{phone} — телефон, {minPrice} и {maxPrice} — цены каталога.'}</p>}
      {group.id.startsWith('photo-')&&<p className={styles.muted}>Укажите HTTPS-ссылку на изображение или файл из /assets/.</p>}
      <input type="hidden" name="group" value={group.id}/><input type="hidden" name="version" value={version}/>
      {group.fields.map(f=><label key={f.key}>{f.label}{f.kind==='long'?<textarea name={f.key} required maxLength={3000} defaultValue={values[f.key]}/>:<input name={f.key} required defaultValue={values[f.key]} type={f.kind==='price'?'number':'text'} min={f.kind==='price'?0.1:undefined} max={f.kind==='price'?100000:undefined} step={f.kind==='price'?0.1:undefined} maxLength={f.kind==='image'?1500:180} />}</label>)}
      <button className={styles.primary}>Опубликовать</button>
    </form></div></>;
}
