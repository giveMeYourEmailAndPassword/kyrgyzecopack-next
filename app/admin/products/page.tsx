import { requireAdmin } from '../../../lib/admin-session';
import { catalogIndex, unassignedPhotos } from '../../../lib/catalog-store';
import { AdminBar } from '../admin-bar';
import styles from '../admin.module.css';
import { assignPhoto, manageProduct } from './actions';
import { ProductNotice } from './product-notice';
import catalog from './products.module.css';

export default async function Products({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const [{ status }, products, pending] = await Promise.all([searchParams, catalogIndex(), unassignedPhotos()]);
  return <><AdminBar active="products"/><h1>Товары</h1>
    <p>Опубликованные товары видны на сайте в этом порядке. Скрытые товары остаются в админке.</p>
    <ProductNotice status={status}/>
    <a className={`${styles.primary} ${catalog.add}`} href="/admin/products/new">Добавить товар</a>
    <div className={styles.panel}>
      {products.length ? <ol className={catalog.list}>{products.map((product, i) => <li key={product.id}>
        <div><a href={`/admin/products/${product.id}`}><b>{product.name}</b></a><br/><small>{product.published ? 'Опубликован' : 'Скрыт'}</small></div>
        <form className={catalog.controls} action={manageProduct.bind(null, product.id)}>
          <button name="intent" value="up" disabled={i === 0} aria-label={`Выше: ${product.name}`}>↑</button>
          <button name="intent" value="down" disabled={i === products.length - 1} aria-label={`Ниже: ${product.name}`}>↓</button>
        </form>
      </li>)}</ol> : <p>Товаров пока нет.</p>}
    </div>
    {pending.length > 0 && <section className={styles.panel}>
      <h2>Фото на проверку</h2>
      <p>Этот общий альбом «С ручками» не был привязан к размеру. Фото сохранены, но не показываются как фото товара. Укажите нужный товар для каждого кадра.</p>
      <ul className={catalog.photos}>{pending.map(photo => <li key={photo.id}>
        <img src={photo.src} alt={photo.label} width={240} height={240} loading="lazy" referrerPolicy="no-referrer"/>
        <p>{photo.label}</p>
        {products.length > 0 && <form action={assignPhoto}>
          <input type="hidden" name="photo" value={photo.id}/>
          <label>Товар<select name="product" defaultValue="" required><option value="" disabled>Выберите товар</option>
            {products.map(product => <option value={product.id} key={product.id}>{product.name}</option>)}
          </select></label>
          <button className={styles.primary}>Прикрепить фото</button>
        </form>}
      </li>)}</ul>
    </section>}
  </>;
}
