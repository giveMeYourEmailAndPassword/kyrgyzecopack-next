'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { canModel, dimensions, formatPrice, mainPhoto, tiers, type Product } from '../lib/catalog';
import { animateStage, bagViews, useBagCamera, useBagDrag } from './use-bag-motion';

const rope = 'M22 100V48C22 2 78 2 78 48V100';
const slots = [{ slot: 'a', yaw: -34 }, { slot: 'b', yaw: -22, logo: true }, { slot: 'c', yaw: -12 }];

function Handle({ side }: { side: 'hf' | 'hb' }) {
  return <svg className={`hd ${side}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d={rope} fill="none" stroke="#8f6741" strokeWidth="7" vectorEffect="non-scaling-stroke" />
    <path d={rope} fill="none" stroke="#cfa673" strokeWidth="5.6" vectorEffect="non-scaling-stroke" />
    <path d="M22.6 100V48C22.6 4 77.4 4 77.4 48V100" fill="none" stroke="#f0d9b2" strokeOpacity=".75" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
  </svg>;
}

function PaperBag({ product, logo }: { product: Product; logo?: boolean }) {
  const scale = Math.min(1, 400 / Math.max(product.height, product.width, product.depth));
  return <div aria-hidden="true" className={product.handles ? 'bag' : 'bag noh'} style={{ '--h': product.height * scale, '--w': product.width * scale, '--d': product.depth * scale } as CSSProperties}>
    <i className="sh" style={{ opacity: 'var(--shadow-opacity, 1)' }} />
    <i className="face bt" /><i className="face bti" /><i className="face bki" /><i className="face lfi" /><i className="face rti" /><i className="face fri" />
    <Handle side="hb" /><i className="face bk" /><i className="face lf" /><i className="face rt" /><Handle side="hf" />
    <i className="face fr">{logo && <span className="print"><img alt="" src="/assets/bag-logo.png" /><b>Кыргыз Эко Пак</b></span>}</i>
  </div>;
}

export function HeroBags({ catalog }: { catalog: Product[] }) {
  const showcase = catalog.length > 3 ? [catalog[0], catalog[Math.floor(catalog.length / 2)], catalog[catalog.length - 1]] : catalog;
  const rotating = showcase.some(canModel);
  const stage = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  function rotate(delta: number) {
    angle.current += delta;
    stage.current!.style.setProperty('--drag-yaw', `${angle.current}deg`);
  }
  const drag = useBagDrag(dx => rotate(dx * .5));
  useEffect(() => {
    if (!rotating || !stage.current) return;
    const slots = Array.from(stage.current.querySelectorAll<HTMLElement>('[data-yaw]'), el => ({
      el, base: Number(el.dataset.yaw), phase: Math.random() * 6,
    }));
    return animateStage(stage.current!, now => {
      for (const { el, base, phase } of slots) el.style.setProperty('--sway', `${base + 16 * Math.sin(now * .0006 + phase)}deg`);
    }, () => {
      for (const { el, base } of slots) el.style.setProperty('--sway', `${base}deg`);
    });
  }, [catalog, rotating]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    rotate(event.key === 'ArrowLeft' ? -12 : 12);
  }

  return <div ref={stage} id="heroStage" className={`stage stage--${showcase.length}`} role="group" aria-label={rotating ? 'Модели пакетов — перетащите или используйте стрелки' : 'Фотографии пакетов'} tabIndex={rotating ? 0 : undefined} {...(rotating ? { ...drag, onKeyDown } : {})}>
    {showcase.map((product, i) => {
      const { slot, yaw, logo } = slots[showcase.length === 1 ? 1 : showcase.length === 2 && i === 1 ? 2 : i];
      const photo = mainPhoto(product);
      return canModel(product)
        ? <div key={product.id} className={`slot ${slot}`} data-yaw={yaw} style={{ '--ry': `calc(var(--drag-yaw, 0deg) + var(--sway, ${yaw}deg))` } as CSSProperties}><PaperBag product={product} logo={logo} /></div>
        : photo && <div key={product.id} className={`slot ${slot}`}><img className="hero-product-photo" src={photo.src} alt={product.name} referrerPolicy="no-referrer"/></div>;
    })}
    <div className="chip c1">{dimensions(showcase[0])}<small>{showcase[0].shortName}</small></div>
    {showcase.length > 1 && <div className="chip c2">{dimensions(showcase[showcase.length - 1])}<small>{showcase[showcase.length - 1].shortName}</small></div>}
    <div className="chip c3">Логотип — по запросу<small>обсуждается индивидуально</small></div>
    {rotating && <div className="drag"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" /></svg>Потяните, чтобы повернуть</div>}
  </div>;
}

function ModelPreview({ product }: { product: Product }) {
  const { surface, controls, viewIndex, aim } = useBagCamera();
  return <div id="cfgStage" ref={surface} className="cstage rv" role="group" aria-label="Вращение модели пакета" {...controls}>
    <div className="hint">Крутите пальцем во все стороны</div>
    <div className="views" role="group" aria-label="Вид пакета">
      {bagViews.map(({ label }, i) => <button key={label} type="button" aria-pressed={viewIndex === i} onClick={() => aim(i)} className={viewIndex === i ? 'on' : undefined}>{label}</button>)}
    </div>
    <div id="cfgBag"><PaperBag product={product} /></div>
    <div className="rotation-surface" aria-hidden="true" />
    <div className="dim dh"><small>Высота</small>{product.height} мм</div>
    <div className="dim dd"><small>Глубина</small>{product.depth} мм</div>
    <div className="dbar"><div className="dim dw"><small>Ширина</small>{product.width} мм</div><div className="dim dp"><small>Плотность</small>{product.density} г/м²</div></div>
  </div>;
}

export function ProductConfigurator({ catalog }: { catalog: Product[] }) {
  const [selected, setSelected] = useState('');
  const product = catalog.find(item => item.id === selected) ?? catalog[0];
  if (!product) return <p>Сейчас в каталоге нет опубликованных товаров. Уточните ассортимент в отделе продаж.</p>;
  const photo = mainPhoto(product);
  return <div className="cfg">
    {canModel(product) ? <ModelPreview product={product}/> : <div className="cstage cfg-photo rv">
      {photo && <img src={photo.src} alt={`${product.name}: ${photo.label}`} referrerPolicy="no-referrer"/>}
    </div>}
    <div className="rv" style={{ '--dl': '.1s' } as CSSProperties}>
      <div className="tabs" role="group" aria-label="Вариант пакета">
        {catalog.map(item => <button key={item.id} type="button" aria-pressed={item.id === product.id} className={item.id === product.id ? 'on' : undefined} onClick={() => setSelected(item.id)}>
          <b>{item.shortName}</b><span>{item.handles ? 'с ручками' : 'без ручек'}</span>
        </button>)}
      </div>
      <div className="pcard">
        <h3 aria-live="polite">{product.name}</h3>
        <div className="meta">{product.description}</div>
        <div className="spec">{[['Высота',product.height],['Ширина',product.width],['Глубина',product.depth]].map(([name, value]) => <div key={name}><small>{name}</small><b>{value} мм</b></div>)}</div>
        <p className="meta">{product.material}, {product.density} г/м² · {product.handles ? `Ручки: ${product.handles}` : 'Без ручек'}</p>
        <div className="tiers">{tiers.map(({ name, range }, i) => <div key={name}><span>{name}<small>{range}</small></span><b>{formatPrice(product.prices[i])} сом</b></div>)}</div>
        <p className="meta" style={{ margin: 0 }}><b style={{ color: 'var(--ink)' }}>Подходит для:</b> {product.use}</p>
      </div>
    </div>
  </div>;
}
