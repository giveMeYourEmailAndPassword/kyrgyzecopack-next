'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { dimensions, formatNumber, products, tiers, type Product } from '../lib/catalog';
import { animateStage, bagViews, useBagCamera, useBagDrag } from './use-bag-motion';

const rope = 'M22 100V48C22 2 78 2 78 48V100';
const heroModels = [
  { product: products[0], slot: 'a', yaw: -34 }, { product: products[2], slot: 'b', yaw: -22, logo: true }, { product: products[3], slot: 'c', yaw: -12 },
];

function Handle({ side }: { side: 'hf' | 'hb' }) {
  return <svg className={`hd ${side}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d={rope} fill="none" stroke="#8f6741" strokeWidth="7" vectorEffect="non-scaling-stroke" />
    <path d={rope} fill="none" stroke="#cfa673" strokeWidth="5.6" vectorEffect="non-scaling-stroke" />
    <path d="M22.6 100V48C22.6 4 77.4 4 77.4 48V100" fill="none" stroke="#f0d9b2" strokeOpacity=".75" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
  </svg>;
}

function PaperBag({ product, logo }: { product: Product; logo?: boolean }) {
  return <div aria-hidden="true" className={product.handles ? 'bag' : 'bag noh'} style={{ '--h': product.height, '--w': product.width, '--d': product.depth } as CSSProperties}>
    <i className="sh" style={{ opacity: 'var(--shadow-opacity, 1)' }} />
    <i className="face bt" /><i className="face bti" /><i className="face bki" /><i className="face lfi" /><i className="face rti" /><i className="face fri" />
    <Handle side="hb" /><i className="face bk" /><i className="face lf" /><i className="face rt" /><Handle side="hf" />
    <i className="face fr">{logo && <span className="print"><img alt="" src="/assets/bag-logo.png" /><b>Кыргыз Эко Пак</b></span>}</i>
  </div>;
}

export function HeroBags() {
  const stage = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  function rotate(delta: number) {
    angle.current += delta;
    stage.current!.style.setProperty('--drag-yaw', `${angle.current}deg`);
  }
  const drag = useBagDrag(dx => rotate(dx * .5));
  useEffect(() => {
    const slots = Array.from(stage.current!.querySelectorAll<HTMLElement>('.slot'), (el, i) => ({
      el, base: heroModels[i].yaw, phase: Math.random() * 6,
    }));
    return animateStage(stage.current!, now => {
      for (const { el, base, phase } of slots) el.style.setProperty('--sway', `${base + 16 * Math.sin(now * .0006 + phase)}deg`);
    }, () => {
      for (const { el, base } of slots) el.style.setProperty('--sway', `${base}deg`);
    });
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    rotate(event.key === 'ArrowLeft' ? -12 : 12);
  }

  return <div ref={stage} id="heroStage" className="stage" role="group" aria-label="3D-модели пакетов — перетащите или используйте стрелки" tabIndex={0} {...drag} onKeyDown={onKeyDown}>
    {heroModels.map(({ product, yaw, slot, logo }) => <div key={slot} className={`slot ${slot}`} style={{ '--ry': `calc(var(--drag-yaw, 0deg) + var(--sway, ${yaw}deg))` } as CSSProperties}><PaperBag product={product} logo={logo} /></div>)}
    <div className="chip c1">{dimensions(products[0])}<small>маленький</small></div>
    <div className="chip c2">{dimensions(products[3])}<small>большой</small></div>
    <div className="chip c3">Логотип — по запросу<small>обсуждается индивидуально</small></div>
    <div className="drag"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" /></svg>Потяните, чтобы повернуть</div>
  </div>;
}

export function ProductConfigurator({ catalog }: { catalog: Product[] }) {
  const [product, setProduct] = useState(catalog[2]);
  const { surface, controls, viewIndex, aim, changeSize } = useBagCamera();

  return <div className="cfg">
    <div id="cfgStage" ref={surface} className="cstage rv" role="group" aria-label="Вращение модели пакета" {...controls}>
      <div className="hint">Крутите пальцем во все стороны</div>
      <div className="views" role="group" aria-label="Вид пакета">
        {bagViews.map(({ label }, i) => <button key={label} type="button" aria-pressed={viewIndex === i} onClick={() => aim(i)} className={viewIndex === i ? 'on' : undefined}>{label}</button>)}
      </div>
      <div id="cfgBag"><PaperBag product={product} /></div>
      <div className="rotation-surface" aria-hidden="true" />
      <div className="dim dh"><small>Высота</small>{product.height} мм</div>
      <div className="dim dd"><small>Глубина</small>{product.depth} мм</div>
      <div className="dbar"><div className="dim dw"><small>Ширина</small>{product.width} мм</div><div className="dim dp"><small>Плотность</small>115 г/м²</div></div>
    </div>
    <div className="rv" style={{ '--dl': '.1s' } as CSSProperties}>
      <div className="tabs" role="group" aria-label="Вариант пакета">
        {catalog.map(item => <button key={item.id} type="button" aria-pressed={item === product} className={item === product ? 'on' : undefined} onClick={() => { setProduct(item); changeSize(); }}>
          <b>{item.name.replace(/ (?:без ручек|с ручками)$/, '')}</b><span>{item.handles ? 'с ручками' : 'без ручек'}</span>
        </button>)}
      </div>
      <div className="pcard">
        <h3 aria-live="polite">{product.name}</h3><div className="meta">{product.description}</div>
        <div className="spec">{[['Высота',product.height],['Ширина',product.width],['Глубина',product.depth]].map(([name, value]) => <div key={name}><small>{name}</small><b>{value} мм</b></div>)}</div>
        <div className="tiers">{tiers.map(({ name, range }, i) => <div key={name}><span>{name}<small>{range}</small></span><b>{formatNumber(product.prices[i], 1)} сом</b></div>)}</div>
        <p className="meta" style={{ margin: 0 }}><b style={{ color: 'var(--ink)' }}>Подходит для:</b> {product.use}</p>
      </div>
    </div>
  </div>;
}
