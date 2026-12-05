import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Кыргыз Эко Пак (KyrgyzEcoPack) — крафт-пакеты',
  description: 'ОсОО «Кыргыз Эко Пак» — производство крафт-пакетов в Кыргызстане. Розница от 300 шт, опт от 3 000 шт, крупный опт от 35 000 шт. Отдел продаж: 0507 88 99 55.',
  icons: { icon: '/assets/logo.png' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>;
}
