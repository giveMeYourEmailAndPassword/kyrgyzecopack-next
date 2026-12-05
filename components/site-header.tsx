'use client';

import { useEffect, useState } from 'react';
import { instagramHref, phoneHref, phoneLabel, whatsappHref } from '../lib/catalog';

export const navigation = [
  ['sizes', 'Размеры'], ['photos', 'Фото'], ['prices', 'Цены'], ['uses', 'Применение'],
  ['opt', 'Оптовикам'], ['real', 'Производство'], ['contacts', 'Контакты'],
] as const;

const whatsapp = whatsappHref('Здравствуйте! Хочу узнать о крафт-пакетах Кыргыз Эко Пак.');

export function ContactIcon({ name }: { name: 'phone' | 'instagram' }) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {name === 'phone' ? <path d="M7.5 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2.5L16 14l-2 2c-2.7-1.2-4.8-3.3-6-6l2-2-2.5-5Z" /> : <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></>}
  </svg>;
}

export function Brand() {
  return <a href="#top" className="inline-flex min-w-0 items-center gap-3">
    <img src="/assets/logo.png" width="46" height="46" alt="" className="size-10 shrink-0 rounded-full sm:size-[46px]" />
    <span className="leading-tight"><strong className="block font-heading text-[clamp(13px,3.5vw,16px)] font-semibold">Кыргыз Эко Пак</strong><small className="mt-0.5 block text-[11.5px] opacity-75">KyrgyzEcoPack</small></span>
  </a>;
}

export function SiteHeader() {
  const [onWhite, setOnWhite] = useState(false);
  useEffect(() => {
    const update = () => setOnWhite(window.scrollY > 38);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return <>
    <header className={`fixed inset-x-0 top-0 z-30 transition-colors ${onWhite ? 'bg-white/95 text-ink shadow-[0_1px_0_var(--color-line)] backdrop-blur-md' : 'text-white'}`}>
      <div className="shell flex h-[76px] items-center justify-between gap-2 sm:gap-5">
        <Brand />
        <nav aria-label="Меню" className="hidden items-center gap-5 text-[15px] font-semibold min-[1180px]:flex">
          {navigation.map(([id, title]) => <a className="hover:underline" key={id} href={`#${id}`}>{title}</a>)}
        </nav>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a aria-label="Instagram" href={instagramHref} target="_blank" rel="noreferrer" className="grid size-10 place-items-center rounded-xl border border-current"><ContactIcon name="instagram" /></a>
          <a aria-label={`Отдел продаж: ${phoneLabel}`} href={phoneHref} className="flex items-center gap-2.5 font-bold leading-tight">
            <span className="grid size-10 place-items-center rounded-xl bg-leaf text-forest"><ContactIcon name="phone" /></span>
            <span className="hidden min-[561px]:block">{phoneLabel}<small className="mt-1 block text-[11px] opacity-70">Отдел продаж</small></span>
          </a>
        </div>
      </div>
    </header>
    <aside aria-label="Быстрая связь" className="fixed inset-x-2.5 bottom-[max(10px,env(safe-area-inset-bottom))] z-40 grid grid-cols-2 gap-2 min-[701px]:hidden">
      <a href={phoneHref} className="action bg-forest text-white shadow-lg"><ContactIcon name="phone" />Позвонить</a>
      <a href={whatsapp} target="_blank" rel="noreferrer" className="action bg-leaf text-forest shadow-lg">WhatsApp</a>
    </aside>
  </>;
}
