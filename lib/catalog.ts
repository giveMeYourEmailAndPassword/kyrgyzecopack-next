export type ProductPhoto = { id: string; label: string; src: string; main: boolean };

export type Product = {
  id: string;
  name: string;
  shortName: string;
  height: number;
  width: number;
  depth: number;
  material: string;
  density: number;
  handles: string;
  prices: readonly [number, number];
  description: string;
  use: string;
  photos: ProductPhoto[];
};

export function canModel(product: Pick<Product, 'material' | 'handles'>) {
  return /^крафт[- ]бумага$/i.test(product.material)
    && (!product.handles || /^круч[её]ные бумажные$/i.test(product.handles));
}

export function mainPhoto(product: Product) {
  return product.photos.find(photo => photo.main) ?? product.photos[0];
}

export const tiers = [
  { name: 'Розница', range: 'от 300 до 2 999 шт', min: 300 },
  { name: 'Оптом', range: 'от 3 000 шт', min: 3000 },
] as const;

export type Sales = { phone: string; phoneLabel: string; phoneHref: string; instagram: string; instagramHref: string };

const integerFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const decimalFormat = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const priceFormat = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
export function formatPrice(value: number) { return priceFormat.format(value); }

export function formatNumber(value: number, precision = 0): string {
  if (precision === 0) return integerFormat.format(value);
  if (precision === 1) return decimalFormat.format(value);
  return value.toLocaleString('ru-RU', { minimumFractionDigits: precision, maximumFractionDigits: precision });
}

export function dimensions({ height, width, depth }: Pick<Product, 'height' | 'width' | 'depth'>): string {
  return `${height}×${width}×${depth}`;
}

export function whatsappHref(message: string, phone: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
