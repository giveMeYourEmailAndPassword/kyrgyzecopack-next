'use server';

import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import type { TransactionSql } from 'postgres';
import { z } from 'zod';
import { requireAdmin } from '../../../lib/admin-session';
import { canModel } from '../../../lib/catalog';
import { photoId, productId } from '../../../lib/catalog-store';
import { db } from '../../../lib/db';

const root = '/admin/products';
const text = (max: number) => z.string().trim().min(1).max(max);
const size = (max: number) => z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(max));
const price = z.string().regex(/^\d+(?:[.,]\d{1,2})?$/).transform(value => Number(value.replace(',', '.')))
  .pipe(z.number().positive().max(100000));
const fields = z.object({ name: text(180), shortName: text(100), description: text(3000), use: text(3000),
  height: size(10000), width: size(10000), depth: size(10000), density: size(10000), material: text(120),
  handles: z.string().trim().max(120), retail: price, wholesale: price });
const versionField = z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().max(2147483647));

type Status = 'saved' | 'deleted' | 'assigned' | 'invalid' | 'prices' | 'conflict' | 'photo-required' | 'image' | 'missing';
function finish(path: string, status: Status): never {
  if (status === 'saved' || status === 'deleted' || status === 'assigned') revalidatePath('/');
  redirect(`${path}?status=${status}`);
}

function mutate<T>(fn: (tx: TransactionSql) => Promise<T>) {
  return db().begin(async tx => {
    await tx`SELECT pg_advisory_xact_lock(157681221)`;
    return fn(tx);
  });
}

function currentProduct(tx: TransactionSql, id: string) {
  return tx<{ published: boolean; material: string; handles: string; version: number; has_photo: boolean }[]>`
    SELECT p.published,p.material,p.handles,p.version,
      EXISTS(SELECT 1 FROM eco_product_photos f WHERE f.product_id=p.id) AS has_photo
    FROM eco_products p WHERE p.id=${id}`;
}

export async function saveProduct(id: string | null, form: FormData) {
  await requireAdmin();
  if (id !== null && !productId.test(id)) finish(root, 'missing');
  const path = `${root}/${id ?? 'new'}`;
  const parsed = fields.safeParse(Object.fromEntries(form));
  if (!parsed.success) finish(path, 'invalid');
  const data = parsed.data;
  if (data.wholesale > data.retail) finish(path, 'prices');
  const { name, shortName, description, use, height, width, depth, material, density, handles, retail, wholesale } = data;
  const version = versionField.safeParse(form.get('version'));
  if (id !== null && !version.success) finish(path, 'invalid');

  const newId = id ?? randomUUID();
  const status = await mutate<Status>(async tx => {
    if (id === null) {
      await tx`INSERT INTO eco_products (id,name,short_name,description,application,height,width,depth,material,density,handles,retail,wholesale,position)
        VALUES (${newId},${name},${shortName},${description},${use},${height},${width},${depth},${material},${density},${handles},${retail},${wholesale},
          (SELECT coalesce(max(position),0)+1 FROM eco_products))`;
      return 'saved';
    }
    const [current] = await currentProduct(tx, id);
    if (!current) return 'missing';
    if (current.version !== version.data) return 'conflict';
    if (current.published && !current.has_photo && !canModel(data)) return 'photo-required';
    await tx`UPDATE eco_products SET name=${name},short_name=${shortName},description=${description},application=${use},height=${height},width=${width},depth=${depth},
      material=${material},density=${density},handles=${handles},retail=${retail},wholesale=${wholesale},version=version+1 WHERE id=${id}`;
    return 'saved';
  });
  finish(status === 'missing' ? root : `${root}/${newId}`, status);
}

type Direction = 'up' | 'down';
function nextItem<T extends { id: string }>(items: T[], id: string, direction: Direction) {
  const index = items.findIndex(item => item.id === id);
  return index < 0 ? undefined : items[index + (direction === 'up' ? -1 : 1)];
}

export async function manageProduct(id: string, form: FormData) {
  await requireAdmin();
  if (!productId.test(id)) finish(root, 'missing');
  const intent = form.get('intent');
  const status = await mutate<Status>(async tx => {
    const [current] = await currentProduct(tx, id);
    if (!current) return 'missing';
    if (intent === 'up' || intent === 'down') {
      const rows = await tx<{ id: string; position: string }[]>`SELECT id,position FROM eco_products ORDER BY position,id`;
      const neighbor = nextItem(rows, id, intent);
      if (neighbor) await tx`UPDATE eco_products SET position=CASE WHEN id=${id} THEN ${neighbor.position}::bigint
        ELSE (SELECT position FROM eco_products WHERE id=${id}) END WHERE id IN (${id},${neighbor.id})`;
      return 'saved';
    }
    if (intent === 'publish' || intent === 'hide') {
      if (intent === 'publish' && !current.has_photo && !canModel(current)) return 'photo-required';
      await tx`UPDATE eco_products SET published=${intent === 'publish'},version=version+1 WHERE id=${id}`;
      return 'saved';
    }
    if (intent === 'delete' && form.get('confirm') === 'yes') {
      const version = versionField.safeParse(form.get('version'));
      if (!version.success || current.version !== version.data) return 'conflict';
      await tx`DELETE FROM eco_products WHERE id=${id}`;
      return 'deleted';
    }
    return 'invalid';
  });
  finish(status === 'deleted' || status === 'missing' || intent === 'up' || intent === 'down' ? root : `${root}/${id}`, status);
}

async function readImage(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size < 12 || file.size > 3 * 1024 * 1024) return;
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? 'image/jpeg'
    : bytes.subarray(0, 8).equals(pngSignature) ? 'image/png'
    : bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP' ? 'image/webp' : undefined;
  if (mime) return { bytes, mime };
}
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export async function managePhoto(id: string, form: FormData) {
  await requireAdmin();
  if (!productId.test(id)) finish(root, 'missing');
  const path = `${root}/${id}`;
  const intent = form.get('intent');
  const label = text(180).safeParse(form.get('label'));
  const file = form.get('file');
  const image = intent === 'add' || (intent === 'save' && file instanceof File && file.size > 0) ? await readImage(file) : undefined;
  if ((intent === 'add' && !image) || (file instanceof File && file.size > 0 && !image)) finish(path, 'image');
  if ((intent === 'add' || intent === 'save') && !label.success) finish(path, 'invalid');

  const status = await mutate<Status>(async tx => {
    const [product] = await currentProduct(tx, id);
    if (!product) return 'missing';
    if (intent === 'add' && image && label.success) {
      await tx`INSERT INTO eco_product_photos (product_id,label,mime,bytes,position,is_main)
        VALUES (${id},${label.data},${image.mime},${image.bytes},
          (SELECT coalesce(max(position),0)+1 FROM eco_product_photos WHERE product_id=${id}),${!product.has_photo})`;
      return 'saved';
    }
    const key = form.get('photo');
    if (typeof key !== 'string' || !photoId.test(key)) return 'invalid';
    const rows = await tx<{ id: string; position: string; is_main: boolean }[]>`SELECT id,position,is_main FROM eco_product_photos WHERE product_id=${id} ORDER BY position,id`;
    const photo = rows.find(item => item.id === key);
    if (!photo) return 'missing';
    if (intent === 'save' && label.success) {
      if (image) await tx`UPDATE eco_product_photos SET label=${label.data},legacy_src=NULL,mime=${image.mime},bytes=${image.bytes} WHERE id=${key}`;
      else await tx`UPDATE eco_product_photos SET label=${label.data} WHERE id=${key}`;
    } else if (intent === 'main') {
      await tx`UPDATE eco_product_photos SET is_main=false WHERE product_id=${id} AND is_main`;
      await tx`UPDATE eco_product_photos SET is_main=true WHERE id=${key}`;
    } else if (intent === 'up' || intent === 'down') {
      const neighbor = nextItem(rows, key, intent);
      if (neighbor) await tx`UPDATE eco_product_photos SET position=CASE WHEN id=${key} THEN ${neighbor.position}::bigint
        ELSE ${photo.position}::bigint END WHERE id IN (${key},${neighbor.id})`;
    } else if (intent === 'delete' && form.get('confirm') === 'yes') {
      if (rows.length === 1 && product.published && !canModel(product)) return 'photo-required';
      await tx`DELETE FROM eco_product_photos WHERE id=${key}`;
      if (photo.is_main && rows.length > 1) {
        const first = rows[0] === photo ? rows[1] : rows[0];
        await tx`UPDATE eco_product_photos SET is_main=true WHERE id=${first.id}`;
      }
    } else return 'invalid';
    return 'saved';
  });
  finish(path, status);
}

export async function assignPhoto(form: FormData) {
  await requireAdmin();
  const id = form.get('product'), key = form.get('photo');
  if (typeof id !== 'string' || !productId.test(id) || typeof key !== 'string' || !photoId.test(key)) finish(root, 'invalid');
  const status = await mutate<Status>(async tx => {
    const [product] = await currentProduct(tx, id);
    if (!product) return 'missing';
    const rows = await tx`UPDATE eco_product_photos SET product_id=${id},is_main=${!product.has_photo},
      position=(SELECT coalesce(max(position),0)+1 FROM eco_product_photos WHERE product_id=${id})
      WHERE id=${key} AND product_id IS NULL RETURNING id`;
    return rows.length ? 'assigned' : 'missing';
  });
  finish(root, status);
}
