'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { dimensions, formatNumber, products, tiers, type Product } from '../lib/catalog';
import styles from './bag-models.module.css';

type Pose = { pitch: number; yaw: number };
const views = [
  { label: 'Спереди', pose: { pitch: -11, yaw: -26 } },
  { label: 'Сбоку', pose: { pitch: -8, yaw: -90 } },
  { label: 'Сверху', pose: { pitch: -78, yaw: -12 } },
  { label: 'Дно снизу', pose: { pitch: 78, yaw: -12 } },
];
const heroModels = [
  { product: products[0], yaw: -23 }, { product: products[2], yaw: -12, logo: true }, { product: products[3], yaw: 17 },
];

function usePose(initial: Pose, twoAxes: boolean) {
  const [pose, setPose] = useState(initial);
  const [dragging, setDragging] = useState(false);
  const pointer = useRef<{ id: number; x: number; y: number }>(null);

  function turn(dx: number, dy: number) {
    setPose(({ yaw, pitch }) => ({ yaw: yaw + dx, pitch: twoAxes ? Math.max(-86, Math.min(86, pitch + dy)) : pitch }));
  }

  function handleDown(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    setDragging(true);
  }

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const last = pointer.current;
    if (!last || event.pointerId !== last.id) return;
    turn((event.clientX - last.x) * .6, (last.y - event.clientY) * .5);
    last.x = event.clientX;
    last.y = event.clientY;
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    setDragging(false);
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const x = event.key === 'ArrowLeft' ? -12 : event.key === 'ArrowRight' ? 12 : 0;
    const y = event.key === 'ArrowUp' ? -12 : event.key === 'ArrowDown' ? 12 : 0;
    if (x === 0 && (!twoAxes || y === 0)) return;
    event.preventDefault();
    turn(x, y);
  }

  return {
    pose, setPose, dragging,
    controls: { tabIndex: 0, onPointerDown: handleDown, onPointerMove: handleMove, onLostPointerCapture: release, onKeyDown: handleKey },
  };
}

function PaperBag({ product, pose, logo = false }: { product: Product; pose: Pose; logo?: boolean }) {
  const properties = {
    '--bag-height': product.height, '--bag-width': product.width, '--bag-depth': product.depth,
    '--pitch': `${pose.pitch}deg`, '--yaw': `${pose.yaw}deg`,
  } as CSSProperties;

  return <div aria-hidden="true" className={styles.model} style={properties}>
    <span className={`${styles.paper} ${styles.back}`} />
    <span className={`${styles.paper} ${styles.left}`} />
    <span className={`${styles.paper} ${styles.right}`} />
    <span className={`${styles.paper} ${styles.base}`} />
    <span className={`${styles.paper} ${styles.front}`}>
      {logo && <span className={styles.imprint}><img alt="" src="/assets/bag-logo.png" /><span>Кыргыз Эко Пак</span></span>}
    </span>
    {product.handles && ['rear', 'near'].map((side) => <svg key={side} className={`${styles.handle} ${side === 'near' ? styles.near : styles.rear}`} viewBox="0 0 100 82" fill="none" preserveAspectRatio="none">
      <path d="M21 78V40C21 22 30 7 50 7s29 15 29 33v38" stroke="#835b35" strokeWidth="7" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <path d="M21 77V40C21 22 30 7 50 7s29 15 29 33v37" stroke="#dab17d" strokeWidth="4.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <path d="M21 76V40C21 22 30 7 50 7s29 15 29 33v36" stroke="#f3d2a0" strokeOpacity=".75" strokeWidth="1.4" vectorEffect="non-scaling-stroke" strokeDasharray="2 2" />
    </svg>)}
  </div>;
}

export function HeroBags() {
  const { pose, controls, dragging } = usePose({ pitch: -13, yaw: 0 }, false);
  return <div role="group" aria-label="3D-модели пакетов — перетащите или используйте стрелки" {...controls} data-dragging={dragging} className={styles.hero}>
    {heroModels.map(({ product, yaw, logo }, i) => <div key={product.id} className={styles.display} data-position={i}>
      <span className={styles.shadow} />
      <PaperBag product={product} pose={{ pitch: pose.pitch, yaw: pose.yaw + yaw }} logo={logo} />
    </div>)}
    <div className={`${styles.chip} ${styles.smallChip}`}><b>{dimensions(products[0])}</b><small>Маленький</small></div>
    <div className={`${styles.chip} ${styles.largeChip}`}><b>{dimensions(products[3])}</b><small>Большой</small></div>
    <div className={`${styles.chip} ${styles.logoChip}`}><b>Логотип — по запросу</b><small>Обсуждается индивидуально</small></div>
    <p className="pointer-events-none absolute bottom-2 right-1 text-sm text-[#bbcebf] motion-reduce:transition-none"><span aria-hidden="true" className="mr-1">‹ ›</span> Потяните, чтобы повернуть</p>
  </div>;
}

export function ProductConfigurator() {
  const [product, setProduct] = useState(products[2]);
  const { pose, setPose, controls, dragging } = usePose(views[0].pose, true);

  return <div className="grid items-start gap-5 min-[901px]:grid-cols-[minmax(0,1.34fr)_minmax(0,1fr)]">
    <div className={styles.stage}>
      <div role="group" aria-label="Вращение модели пакета" {...controls} data-dragging={dragging} className={styles.surface}>
        <span className={styles.shadow} data-hidden={pose.pitch > 15} /><PaperBag product={product} pose={pose} />
      </div>
      <p className="pointer-events-none absolute inset-x-3 top-3 text-center text-xs font-semibold text-quiet sm:text-sm">Крутите пальцем во все стороны</p>
      <div role="group" aria-label="Вид пакета" className="absolute inset-x-2 top-10 flex flex-wrap justify-center gap-1.5 sm:gap-2">
        {views.map(({ label, pose: view }) => <button key={label} type="button" aria-pressed={view === pose} onClick={() => setPose(view)} className={`rounded-[10px] px-2 py-2 text-xs font-bold shadow-sm sm:px-3.5 sm:text-sm ${view === pose ? 'bg-forest text-white' : 'bg-white text-ink hover:bg-[#edf5e2]'}`}>{label}</button>)}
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
