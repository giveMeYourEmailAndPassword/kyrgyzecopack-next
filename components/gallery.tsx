'use client';

import { useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';

type Group = 'handles' | 'plain';
const filters: { id: Group; title: string }[] = [{ id: 'handles', title: 'С ручками' }, { id: 'plain', title: 'Без ручек' }];
const viewNames = { overview: 'Общий вид', front: 'Спереди', side: 'Сбоку', detail: 'Деталь' };
const angles = ['overview', 'front', 'side', 'detail'] as const;
const dialogButton = 'absolute grid size-11 place-items-center rounded-xl bg-white text-2xl font-bold text-forest hover:bg-leaf';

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
    <div role="group" aria-label="Виды фотографий" className="mb-5 inline-flex gap-1 rounded-[14px] border border-line bg-[#eeeae2] p-1">
      {filters.map(({ id, title }) => <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)} className={`min-h-11 rounded-[10px] px-4 text-sm font-bold ${group === id ? 'bg-white shadow-sm' : 'hover:bg-white/60'}`}>{title}</button>)}
    </div>
    <div className="grid grid-cols-2 gap-2.5 min-[801px]:grid-cols-4 min-[801px]:gap-4">
      {photos.map(({ src, label }, i) => <button key={src} type="button" onClick={(event) => openPhoto(event, i)} aria-label={`Открыть фото: ${label}`} className="group relative aspect-square overflow-hidden rounded-2xl bg-[#e8e2d7] sm:rounded-[20px]">
        <img src={src} alt={`Крафт-пакет ${description}: ${label.toLowerCase()}`} width="560" height="560" className="size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
        <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] rounded-lg bg-white/95 px-2 py-1 text-left text-xs font-bold text-ink sm:bottom-3 sm:left-3 sm:px-2.5 sm:text-sm">{label}</span>
      </button>)}
    </div>
    <dialog ref={dialog} aria-labelledby="photo-caption" onKeyDown={handleKeys} onClose={() => trigger.current?.focus()} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }} className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-3 text-center text-white backdrop:bg-[#081a11]/95 open:grid open:place-items-center">
      <figure className="grid max-h-full max-w-full place-items-center gap-2">
        <img src={current.src} alt={`Крафт-пакет ${description}: ${current.label.toLowerCase()}`} className="max-h-[76dvh] max-w-full rounded-2xl object-contain sm:max-w-[min(86vw,900px)]" />
        <figcaption id="photo-caption" aria-live="polite" className="font-semibold">{current.label} · {description}</figcaption>
      </figure>
      <button autoFocus type="button" aria-label="Закрыть фото" onClick={() => dialog.current?.close()} className={`${dialogButton} right-3 top-3 sm:right-5 sm:top-5`}>×</button>
      <button type="button" aria-label="Предыдущее фото" onClick={() => move(-1)} className={`${dialogButton} left-3 top-1/2 -translate-y-1/2 sm:left-5`}>‹</button>
      <button type="button" aria-label="Следующее фото" onClick={() => move(1)} className={`${dialogButton} right-3 top-1/2 -translate-y-1/2 sm:right-5`}>›</button>
    </dialog>
  </>;
}
