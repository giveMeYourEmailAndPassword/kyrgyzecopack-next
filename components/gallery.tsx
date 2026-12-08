'use client';

import { useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';

import type { Product } from '../lib/catalog';

export function ProductGallery({ catalog }: { catalog: Product[] }) {
  const [selected, setSelected] = useState('');
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const albums = catalog.filter(product => product.photos.length > 0);
  const product = albums.find(item => item.id === selected) ?? albums[0];
  if (!product) return <div className="head rv"><div><div className="tag"><i/>Фото пакетов</div><h2>Пакеты крупным планом</h2><p className="lead">Фотографий пока нет.</p></div></div>;
  const { photos, name } = product;
  const current = photos[active] ?? photos[0];

  function move(direction: number) {
    setActive(index => ((index >= photos.length ? 0 : index) + direction + photos.length) % photos.length);
  }

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function openPhoto(event: MouseEvent<HTMLButtonElement>, index: number) {
    trigger.current = event.currentTarget;
    setActive(index);
    dialog.current?.showModal();
  }

  return <>
    <div className="head rv">
      <div><div className="tag"><i />Фото пакетов</div><h2>Пакеты крупным планом</h2><p className="lead">Выберите товар и нажмите на фото, чтобы увеличить.</p></div>
      {albums.length > 1 && <div role="group" aria-label="Фотографии по товарам" className="gtabs">
        {albums.map(({ id, shortName }) => <button key={id} type="button" aria-pressed={product.id === id} onClick={() => { setSelected(id); setActive(0); }} className={product.id === id ? 'on' : undefined}>{shortName}</button>)}
      </div>}
    </div>
    <div className="rv"><div key={product.id} className="gal on">
      {photos.map(({ id, src, label }, i) => <button key={id} type="button" onClick={(event) => openPhoto(event, i)} aria-label={`Открыть фото: ${label}`}>
        <img src={src} alt={`${name}: ${label}`} width="560" height="560" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        <span>{label}</span>
      </button>)}
    </div></div>
    <dialog ref={dialog} aria-labelledby="photo-caption" onKeyDown={handleKeys} onClose={() => trigger.current?.focus()} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }} className="lb">
      <img src={current.src} alt={`${name}: ${current.label}`} loading="lazy" referrerPolicy="no-referrer" />
      <button autoFocus type="button" aria-label="Закрыть фото" onClick={() => dialog.current?.close()} className="x">×</button>
      {photos.length > 1 && <><button type="button" aria-label="Предыдущее фото" onClick={() => move(-1)} className="pv">‹</button>
      <button type="button" aria-label="Следующее фото" onClick={() => move(1)} className="nx2">›</button></>}
      <p id="photo-caption" aria-live="polite">{current.label} · {name}</p>
    </dialog>
  </>;
}
