export type ProductId = 'small' | 'plain' | 'medium' | 'large';

export type Product = {
  id: ProductId;
  name: string;
  shortName: string;
  height: number;
  width: number;
  depth: number;
  handles: boolean;
  prices: readonly [number, number, number];
  description: string;
  use: string;
};

const handled = 'Крафт-бумага 115 г/м², кручёные бумажные ручки';

export const products: readonly Product[] = [
  { id: 'small', name: 'Маленький с ручками', shortName: 'Маленький', height: 280, width: 240, depth: 140, handles: true, prices: [10.2, 9.5, 8.5], description: handled, use: 'Кофейни, кондитерские, косметика, аксессуары и подарки.' },
  { id: 'plain', name: 'Маленький без ручек', shortName: 'Маленький без ручек', height: 280, width: 240, depth: 140, handles: false, prices: [9.2, 8.5, 7.5], description: 'Крафт-бумага 115 г/м², устойчивое прямоугольное дно', use: 'Фастфуд, выпечка, еда навынос и доставка.' },
  { id: 'medium', name: 'Средний с ручками', shortName: 'Средний', height: 350, width: 260, depth: 150, handles: true, prices: [10.5, 9.8, 8.8], description: handled, use: 'Магазины одежды, бутики, книжные, аптеки и ланч-боксы.' },
  { id: 'large', name: 'Большой с ручками', shortName: 'Большой', height: 370, width: 310, depth: 180, handles: true, prices: [10.8, 10.1, 9.1], description: handled, use: 'Доставка еды, супермаркеты, обувь и крупные покупки.' },
];

export const tiers = [
  { name: 'Розница', range: 'от 300 до 2 999 шт', min: 300 },
  { name: 'Опт', range: 'от 3 000 до 34 999 шт', min: 3000 },
  { name: 'Крупный опт', range: 'от 35 000 шт', min: 35000 },
] as const;

export const phoneLabel = '0507 88 99 55';
const phone = '996507889955';
export const phoneHref = `tel:+${phone}`;
export const instagramHref = 'https://www.instagram.com/kyrgyzecopack/';

const integerFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const decimalFormat = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function formatNumber(value: number, precision = 0): string {
  if (precision === 0) return integerFormat.format(value);
  if (precision === 1) return decimalFormat.format(value);
  return value.toLocaleString('ru-RU', { minimumFractionDigits: precision, maximumFractionDigits: precision });
}

export function dimensions({ height, width, depth }: Product): string {
  return `${height}×${width}×${depth}`;
}

export function whatsappHref(message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
