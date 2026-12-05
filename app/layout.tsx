import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Кыргыз Эко Пак — крафт-пакеты от производителя',
  description: 'Производство крафт-пакетов в Кыргызстане. Пакеты с ручками и без. Заказы от 300 штук, розница и опт. Отдел продаж: 0507 88 99 55.',
  icons: { icon: '/assets/logo.png' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>;
}
