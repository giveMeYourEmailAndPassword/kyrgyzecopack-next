'use client';

import { useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';

type Group = 'handles' | 'plain';
const filters: { id: Group; title: string }[] = [{ id: 'handles', title: 'С ручками' }, { id: 'plain', title: 'Без ручек' }];
const viewNames = { overview: 'Общий вид', front: 'Спереди', side: 'Сбоку', detail: 'Деталь' };
const angles = ['overview', 'front', 'side', 'detail'] as const;

export function ProductGallery() {
  const [group, setGroup] = useState<Group>('handles');
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const photos = angles.map((angle) => ({
    src: `/assets/${group}-${angle}.jpg`,
    label: angle === 'detail' ? group === 'handles' ? 'Кручёные ручки' : 'Край пакета' : viewNames[angle],
  }));
  const description = group === 'handles' ? 'с ручками' : 'без ручек';
  const current = photos[active];

  function move(direction: number) {
    setActive((index) => (index + direction + angles.length) % angles.length);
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
      <div><div className="tag"><i />Фото пакетов</div><h2>Пакеты крупным планом</h2><p className="lead">Плотная крафт-бумага 115 г/м², аккуратные сгибы и устойчивое прямоугольное дно. Нажмите на фото, чтобы увеличить.</p></div>
      <div role="group" aria-label="Виды фотографий" className="gtabs">
        {filters.map(({ id, title }) => <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)} className={group === id ? 'on' : undefined}>{title}</button>)}
      </div>
    </div>
    <div className="rv"><div key={group} className="gal on">
      {photos.map(({ src, label }, i) => <button key={src} type="button" onClick={(event) => openPhoto(event, i)} aria-label={`Открыть фото: ${label}`}>
        <img src={src} alt={`Крафт-пакет ${description}: ${label.toLowerCase()}`} width="560" height="560" loading="lazy" decoding="async" />
        <span>{label}</span>
      </button>)}
    </div></div>
    <dialog ref={dialog} aria-labelledby="photo-caption" onKeyDown={handleKeys} onClose={() => trigger.current?.focus()} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }} className="lb">
      <img src={current.src} alt={`Крафт-пакет ${description}: ${current.label.toLowerCase()}`} loading="lazy" />
      <button autoFocus type="button" aria-label="Закрыть фото" onClick={() => dialog.current?.close()} className="x">×</button>
      <button type="button" aria-label="Предыдущее фото" onClick={() => move(-1)} className="pv">‹</button>
      <button type="button" aria-label="Следующее фото" onClick={() => move(1)} className="nx2">›</button>
      <p id="photo-caption" aria-live="polite">{current.label} · {description}</p>
    </dialog>
  </>;
}
