'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { dimensions, formatNumber, products, tiers, type Product } from '../lib/catalog';
import styles from './bag-models.module.css';
import { bagViews, useBagCamera, useBagDrag } from './use-bag-motion';

const faces = ['back', 'left', 'right', 'base', 'front'] as const;
const rope = 'M21 99V53C21 24 31 9 50 9s29 15 29 44v46';
const heroModels = [
  { product: products[0], yaw: -34 }, { product: products[2], yaw: -22, logo: true }, { product: products[3], yaw: -12 },
];

function PaperBag({ product, yaw = 0, logo = false }: { product: Product; yaw?: number; logo?: boolean }) {
  const properties = {
    '--bag-height': product.height, '--bag-width': product.width, '--bag-depth': product.depth,
    '--bag-yaw': `${yaw}deg`,
  } as CSSProperties;

  return <div aria-hidden="true" className={styles.model} style={properties} data-handles={product.handles}>
    <span className={styles.shadow} />
    {faces.map((side) => <span key={`inside-${side}`} className={`${styles.paper} ${styles[side]}`} data-lining />)}
    {faces.map((side) => <span key={side} className={`${styles.paper} ${styles[side]}`}>
      {logo && side === 'front' && <span className={styles.imprint}><img alt="" src="/assets/bag-logo.png" /><span>Кыргыз Эко Пак</span></span>}
    </span>)}
    {(['rear', 'near'] as const).map((side) => <svg key={side} className={`${styles.handle} ${styles[side]}`} viewBox="0 0 100 100" fill="none" preserveAspectRatio="none">
      <path d={rope} stroke="#8e6640" strokeWidth="7.2" vectorEffect="non-scaling-stroke" />
      <path d={rope} stroke="#cca371" strokeWidth="5.5" vectorEffect="non-scaling-stroke" />
      <path d={rope} transform="translate(.6 -1.2)" stroke="#f2d9b1" strokeOpacity=".78" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
    </svg>)}
  </div>;
}

export function HeroBags() {
  const stage = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const drag = useBagDrag((x) => {
    angle.current += x * .5;
    stage.current!.style.setProperty('--track-yaw', `${angle.current}deg`);
  });

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    angle.current += event.key === 'ArrowLeft' ? -12 : 12;
    event.currentTarget.style.setProperty('--track-yaw', `${angle.current}deg`);
  }

  return <div ref={stage} role="group" aria-label="3D-модели пакетов — перетащите или используйте стрелки" tabIndex={0} {...drag} onKeyDown={onKeyDown} className={styles.hero}>
    {heroModels.map(({ product, yaw, logo }, i) => <div key={product.id} className={styles.display} data-position={i}>
      <PaperBag product={product} yaw={yaw} logo={logo} />
    </div>)}
    <div className={`${styles.chip} ${styles.smallChip}`}><b>{dimensions(products[0])}</b><small>Маленький</small></div>
    <div className={`${styles.chip} ${styles.largeChip}`}><b>{dimensions(products[3])}</b><small>Большой</small></div>
    <div className={`${styles.chip} ${styles.logoChip}`}><b>Логотип — по запросу</b><small>Обсуждается индивидуально</small></div>
    <p className="pointer-events-none absolute bottom-[3%] right-[2%] text-sm text-[#bbcebf]"><span aria-hidden="true" className="mr-1">‹ ›</span> Потяните, чтобы повернуть</p>
  </div>;
}

export function ProductConfigurator() {
  const [product, setProduct] = useState(products[2]);
  const { surface, controls, viewIndex, aim } = useBagCamera();

  return <div className="grid items-start gap-5 min-[901px]:grid-cols-[minmax(0,1.34fr)_minmax(0,1fr)]">
    <div className={styles.stage}>
      <div ref={surface} role="group" aria-label="Вращение модели пакета" {...controls} className={styles.surface}>
        <PaperBag product={product} />
      </div>
      <p className="pointer-events-none absolute inset-x-3 top-3 text-center text-xs font-semibold text-quiet sm:text-sm">Крутите пальцем во все стороны</p>
      <div role="group" aria-label="Вид пакета" className="absolute inset-x-2 top-10 flex flex-wrap justify-center gap-1.5 sm:gap-2">
        {bagViews.map(({ label }, i) => <button key={label} type="button" aria-pressed={viewIndex === i} onClick={() => aim(i)} className={`rounded-[10px] px-2 py-2 text-xs font-bold shadow-sm sm:px-3.5 sm:text-sm ${viewIndex === i ? 'bg-forest text-white' : 'bg-white text-ink hover:bg-[#edf5e2]'}`}>{label}</button>)}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-2 bottom-3 flex flex-wrap justify-center gap-1.5 text-xs font-bold text-forest sm:gap-3 sm:text-sm">
        <span className="rounded-full bg-white/90 px-2 py-0.5">Высота {product.height} мм</span><span className="rounded-full bg-white/90 px-2 py-0.5">Ширина {product.width} мм</span><span className="rounded-full bg-white/90 px-2 py-0.5">Глубина {product.depth} мм</span>
      </div>
    </div>
    <div className="min-w-0 rounded-[26px] border border-line bg-white p-4 sm:p-6">
      <div role="group" aria-label="Вариант пакета" className="grid grid-cols-2 gap-1.5 rounded-2xl bg-sand p-1.5">
        {products.map((item) => <button type="button" key={item.id} aria-pressed={item.id === product.id} onClick={() => setProduct(item)} className={`rounded-xl px-2 py-2 text-sm font-bold ${item.id === product.id ? 'bg-forest text-white' : 'text-ink hover:bg-white'}`}>{item.name}</button>)}
      </div>
      <div className="mt-5" aria-live="polite"><p className="mb-1 text-xs font-bold text-quiet">Плотность 115 г/м²</p><h3 className="text-[clamp(22px,3.2vw,30px)]">{product.name}</h3><p className="mt-2 text-sm text-quiet">{product.description}</p></div>
      <dl className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-sand p-2.5 text-center sm:gap-2">
        {([['Высота', product.height], ['Ширина', product.width], ['Глубина', product.depth]] as const).map(([label, value]) => <div key={label} className="min-w-0 rounded-lg bg-white px-1 py-1.5"><dt className="text-xs text-quiet">{label}</dt><dd className="text-sm font-bold">{value} мм</dd></div>)}
      </dl>
      <p className="mt-3 text-sm text-quiet"><b className="text-ink">Подходит для:</b> {product.use}</p>
      <dl className="mt-3 divide-y divide-line border-t border-line text-sm">
        {tiers.map(({ name, range }, i) => <div key={name} className="flex items-center justify-between gap-2 py-2"><dt>{name}<small className="block text-quiet">{range}</small></dt><dd className="shrink-0 font-bold text-forest">{formatNumber(product.prices[i], 1)} сом</dd></div>)}
      </dl>
    </div>
  </div>;
}
