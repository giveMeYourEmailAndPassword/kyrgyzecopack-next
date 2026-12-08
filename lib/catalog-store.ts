import 'server-only';
import type { Product, ProductPhoto } from './catalog';
import { db } from './db';

export const productId = /^(?:[a-z]{1,16}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
export const photoId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export type EditableProduct = Product & { published: boolean; version: number };
type ProductRow = Omit<EditableProduct, 'photos' | 'prices'> & { retail: string; wholesale: string; photos: PhotoRow[] };
type PhotoRow = { id: string; label: string; main: boolean; legacy: string | null };

function photo(row: PhotoRow, admin: boolean): ProductPhoto {
  return { id: row.id, label: row.label, main: row.main, src: row.legacy ?? (admin ? '/admin/products/photos/' : '/product-photos/') + row.id };
}

function mapProduct({ published: _published, version: _version, retail, wholesale, photos, ...row }: ProductRow, admin: boolean): Product {
  return { ...row, prices: [Number(retail), Number(wholesale)], photos: photos.map(item => photo(item, admin)) };
}

async function productRows(publishedOnly: boolean, id: string | null = null) {
  return db()<ProductRow[]>`
    SELECT p.id,p.name,p.short_name AS "shortName",p.description,p.application AS "use",p.height,p.width,p.depth,
      p.material,p.density,p.handles,p.retail,p.wholesale,p.published,p.version,
      coalesce(f.photos,'[]'::json) AS photos
    FROM eco_products p LEFT JOIN LATERAL (
      SELECT json_agg(json_build_object('id',f.id,'label',f.label,'main',f.is_main,'legacy',f.legacy_src) ORDER BY f.position,f.id) AS photos
      FROM eco_product_photos f WHERE f.product_id=p.id
    ) f ON true
    WHERE (NOT ${publishedOnly} OR p.published) AND (${id}::text IS NULL OR p.id=${id})
    ORDER BY p.position,p.id`;
}

export async function publishedCatalog(): Promise<Product[]> {
  return (await productRows(true)).map(row => mapProduct(row, false));
}

export async function editableProduct(id: string): Promise<EditableProduct | undefined> {
  const [row] = await productRows(false, id);
  if (row) return { ...mapProduct(row, true), published: row.published, version: row.version };
}

export function catalogIndex() {
  return db()<{ id: string; name: string; published: boolean }[]>`SELECT id,name,published FROM eco_products ORDER BY position,id`;
}

export async function unassignedPhotos() {
  const rows = await db()<PhotoRow[]>`SELECT id,label,is_main AS main,legacy_src AS legacy FROM eco_product_photos WHERE product_id IS NULL ORDER BY position,id`;
  return rows.map(row => photo(row, true));
}

export async function serveProductPhoto(id: string, publicOnly: boolean) {
  if (!photoId.test(id)) return new Response(null, { status: 404 });
  const [row] = await db()<{ mime: string; bytes: Buffer }[]>`
    SELECT f.mime,f.bytes FROM eco_product_photos f LEFT JOIN eco_products p ON p.id=f.product_id
    WHERE f.id=${id} AND f.bytes IS NOT NULL AND (NOT ${publicOnly} OR p.published)`;
  if (!row) return new Response(null, { status: 404 });
  return new Response(row.bytes as Uint8Array<ArrayBuffer>, { headers: {
    'Content-Type': row.mime, 'Content-Length': String(row.bytes.length),
    'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store',
  } });
}
