import { notFound } from 'next/navigation';
import { requireAdmin } from '../../../../lib/admin-session';
import { canModel } from '../../../../lib/catalog';
import { editableProduct, productId } from '../../../../lib/catalog-store';
import { AdminBar } from '../../admin-bar';
import styles from '../../admin.module.css';
import { managePhoto, manageProduct, saveProduct } from '../actions';
import { ProductNotice } from '../product-notice';
import catalog from '../products.module.css';

const formats = 'image/jpeg,image/png,image/webp';

export default async function ProductEditor({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { status }] = await Promise.all([params, searchParams]);
  if (!productId.test(id)) notFound();
  const product = id === 'new' ? undefined : await editableProduct(id);
  if (id !== 'new' && !product) notFound();
  const save = saveProduct.bind(null, product?.id ?? null);
  const photos = managePhoto.bind(null, id);
  const manage = manageProduct.bind(null, id);
  return <><AdminBar active="products"/><p><a href="/admin/products">← Все товары</a></p>
    <h1>{product?.name ?? 'Новый товар'}</h1><ProductNotice status={status}/>
    <form className={styles.panel} action={save}>
      <h2>Характеристики</h2>
      {product && <input type="hidden" name="version" value={product.version}/>}
      <div className={catalog.fields}>
        <label>Название<input name="name" defaultValue={product?.name} maxLength={180} required/></label>
        <label>Краткое название<input name="shortName" defaultValue={product?.shortName} maxLength={100} required/></label>
      </div>
      <label>Описание<textarea name="description" defaultValue={product?.description} maxLength={3000} required/></label>
      <label>Применение<textarea name="use" defaultValue={product?.use} maxLength={3000} required/></label>
      <div className={catalog.fields}>
        {([['height', 'Высота, мм'], ['width', 'Ширина, мм'], ['depth', 'Глубина, мм'], ['density', 'Плотность, г/м²']] as const).map(([name, label]) =>
          <label key={name}>{label}<input name={name} type="number" min={1} max={10000} step={1} defaultValue={product?.[name]} required/></label>)}
      </div>
      <div className={catalog.fields}>
        <label>Материал<input name="material" defaultValue={product?.material ?? 'Крафт-бумага'} maxLength={120} required/></label>
        <label>Ручки<input name="handles" defaultValue={product?.handles} maxLength={120} placeholder="Оставьте пустым, если ручек нет"/></label>
        <label>Розничная цена, сом/шт<input name="retail" type="number" min={0.01} max={100000} step={0.01} defaultValue={product?.prices[0]} required/></label>
        <label>Оптовая цена, сом/шт<input name="wholesale" type="number" min={0.01} max={100000} step={0.01} defaultValue={product?.prices[1]} required/></label>
      </div>
      <p className={styles.muted}>3D поддерживает крафт-бумагу без ручек или с ручками «Кручёные бумажные». В остальных случаях показывается основное фото.</p>
      <button className={styles.primary}>{product ? 'Сохранить товар' : 'Создать скрытый товар'}</button>
    </form>
    {product && <>
      <section className={styles.panel}>
        <h2>Фотографии</h2>
        <p className={styles.muted}>JPG, PNG или WebP, до 3 МБ. Стрелки меняют порядок в галерее; основное фото выбирается отдельно.</p>
        <form action={photos} className={catalog.upload}>
          <input type="hidden" name="intent" value="add"/>
          <label>Новое фото<input name="file" type="file" accept={formats} required/></label>
          <label>Подпись<input name="label" maxLength={180} placeholder="Например, общий вид" required/></label>
          <button className={styles.primary}>Загрузить фото</button>
        </form>
        <ol className={catalog.photos}>{product.photos.map((photo, i) => <li key={photo.id}>
          <img src={photo.src} alt={photo.label} width={240} height={240} loading="lazy" referrerPolicy="no-referrer"/>
          <div className={catalog.photoTitle}><b>Фото {i + 1}</b>{photo.main && <span>Основное</span>}</div>
          <form className={catalog.controls} action={photos}>
            <input type="hidden" name="photo" value={photo.id}/>
            <button name="intent" value="up" disabled={i === 0} aria-label={`Выше: ${photo.label}`}>↑</button>
            <button name="intent" value="down" disabled={i === product.photos.length - 1} aria-label={`Ниже: ${photo.label}`}>↓</button>
            {!photo.main && <button name="intent" value="main">Сделать основным</button>}
          </form>
          <form action={photos}>
            <input type="hidden" name="photo" value={photo.id}/><input type="hidden" name="intent" value="save"/>
            <label>Подпись<input name="label" maxLength={180} defaultValue={photo.label} required/></label>
            <label>Заменить файл<input name="file" type="file" accept={formats}/></label>
            <div className={catalog.controls}><button>Сохранить фото</button></div>
          </form>
          <details className={catalog.danger}>
            <summary>Удалить фото</summary>
            <form action={photos} className={catalog.controls}>
              <input type="hidden" name="photo" value={photo.id}/><input type="hidden" name="intent" value="delete"/>
              <label><input type="checkbox" name="confirm" value="yes" required/> Подтверждаю удаление фото</label>
              <button>Удалить окончательно</button>
            </form>
          </details>
        </li>)}</ol>
      </section>
      <section className={styles.panel}>
        <h2>Публикация</h2>
        <p>{product.published ? 'Товар опубликован.' : 'Товар скрыт.'}</p>
        <form action={manage}>
          <button className={styles.primary} name="intent" value={product.published ? 'hide' : 'publish'} disabled={!product.published && !canModel(product) && product.photos.length === 0}>
            {product.published ? 'Скрыть товар' : 'Опубликовать товар'}
          </button>
          {!product.published && !canModel(product) && !product.photos.length && <p>Чтобы опубликовать этот товар, сначала загрузите фото.</p>}
        </form>
        <details className={catalog.danger}><summary>Удалить товар</summary>
          <form action={manage} className={catalog.controls}>
            <p>Товар и все его фотографии будут удалены без возможности восстановления.</p>
            <input type="hidden" name="version" value={product.version}/><input type="hidden" name="intent" value="delete"/>
            <label><input type="checkbox" name="confirm" value="yes" required/> Подтверждаю удаление товара</label>
            <button>Удалить окончательно</button>
          </form>
        </details>
      </section>
    </>}
  </>;
}
