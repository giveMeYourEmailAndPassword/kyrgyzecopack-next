'use client';

import { useEffect, useRef, useState } from 'react';
import { whatsappHref, type Sales } from '../lib/catalog';

const navigation = [
  ['sizes', 'Размеры'], ['photos', 'Фото'], ['prices', 'Цены'], ['uses', 'Применение'],
  ['opt', 'Оптовикам'], ['real', 'Производство'], ['contacts', 'Контакты'],
] as const;

const phoneIcon = <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg>;

export function SiteHeader({ sales }: { sales: Sales }) {
  const { instagramHref, instagram, phoneHref, phoneLabel } = sales;
  const whatsapp = whatsappHref('Здравствуйте! Хочу узнать о крафт-пакетах Кыргыз Эко Пак.', sales.phone);
  const [onWhite, setOnWhite] = useState(false);
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => setOnWhite(window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.setAttribute('data-visible', '');
        observer.unobserve(entry.target);
      }
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.rv').forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return <>
    <header id="hdr" className={onWhite ? 'solid' : undefined}>
      <div className="wrap">
        <a className="brand" href="#top"><img src="/assets/logo.png" alt="Логотип Кыргыз Эко Пак" /><span><b>Кыргыз Эко Пак</b><small>KyrgyzEcoPack</small></span></a>
        <nav aria-label="Меню">{navigation.map(([id, title]) => <a key={id} href={`#${id}`}>{title}</a>)}</nav>
        <div className="header-actions">
          <a className="ig" aria-label={`Instagram ${instagram}`} href={instagramHref} target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg></a>
          <a className="hp" aria-label={`Отдел продаж: ${phoneLabel}`} href={phoneHref}><span>{phoneIcon}</span><div>{phoneLabel}<small>Отдел продаж</small></div></a>
          <button className="menu-toggle" type="button" popoverTarget="section-menu" aria-label="Меню разделов">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
          </button>
        </div>
      </div>
      <nav ref={menu} id="section-menu" popover="auto" aria-label="Разделы сайта">
        {navigation.map(([id,title]) => <a key={id} href={`#${id}`} onClick={() => menu.current?.hidePopover()}>{title}</a>)}
        <a href={instagramHref} target="_blank" rel="noreferrer">Instagram @{instagram}</a>
      </nav>
    </header>
    <aside aria-label="Быстрая связь" className="mbar">
      <a href={phoneHref}>{phoneIcon}Позвонить</a>
      <a data-wa="mobile" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
    </aside>
  </>;
}
