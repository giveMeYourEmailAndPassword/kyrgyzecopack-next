'use server';
import { redirect } from 'next/navigation';
import { requireAdmin } from '../../../lib/admin-session';
import { db } from '../../../lib/db';
import { groups, type FieldKind } from '../../../lib/content-fields';

function valid(kind: FieldKind, value: string) {
  if (!value || value.length > (kind==='long'?3000:kind==='image'?1500:180)) return false;
  switch (kind) {
    case 'price': return /^\d+(\.\d)?$/.test(value) && Number(value)>0 && Number(value)<=100000;
    case 'phone': return /^[1-9]\d{7,14}$/.test(value);
    case 'instagram': return /^[a-zA-Z0-9._]{1,30}$/.test(value);
    case 'image': return /^\/assets\/[\w.-]+$/.test(value) || (URL.canParse(value) && new URL(value).protocol==='https:' && !new URL(value).username && !new URL(value).password);
    default: return true;
  }
}
export async function publish(form: FormData) {
  await requireAdmin();
  const group = groups.find(g=>g.id===form.get('group'));
  if (!group) redirect('/admin/content?status=invalid');
  const url = '/admin/content?group='+group.id;
  const patch: Record<string,string> = {};
  for (const f of group.fields) {
    const raw = form.get(f.key);
    const value = typeof raw==='string' ? raw.trim() : '';
    if (!valid(f.kind,value)) redirect(url+'&status=invalid&field='+encodeURIComponent(f.key));
    patch[f.key] = value;
  }
  const version = Number(form.get('version'));
  if (!Number.isSafeInteger(version) || version<0) redirect(url+'&status=invalid');
  const prices=group.fields.filter(f=>f.kind==='price').map(f=>Number(patch[f.key]));
  if (prices.some((p,i)=>i>0 && p>prices[i-1])) redirect(url+'&status=prices');
  const sql=db();
  const changed=await sql`UPDATE eco_content SET fields=fields || ${sql.json(patch)}, version=version+1 WHERE id=1 AND version=${version} RETURNING version`;
  redirect(url+'&status='+(changed.length?'saved':'conflict'));
}
