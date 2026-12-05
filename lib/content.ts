import 'server-only';
import { db } from './db';
import { initialFields } from './content-fields';
import { products, type Product } from './catalog';

export async function loadContent() {
  const [row] = await db()<{fields:Record<string,string>; version:number}[]>`SELECT fields,version FROM eco_content WHERE id=1`;
  const values = { ...initialFields, ...row.fields };
  const phone = values['sales.phone'];
  const instagram = values['sales.instagram'];
  const sales = { phone, instagram, phoneHref:'tel:+'+phone, phoneLabel:/^996\d{9}$/.test(phone) ? '0'+phone.slice(3).replace(/(\d{3})(\d{2})(\d{2})(\d{2})/,'$1 $2 $3 $4') : '+'+phone, instagramHref:'https://www.instagram.com/'+instagram+'/' };
  const catalog: Product[] = products.map(p => ({ ...p, name:values[p.id+'.name'], shortName:values[p.id+'.short'], description:values[p.id+'.description'], use:values[p.id+'.use'], prices:[Number(values[p.id+'.price0']),Number(values[p.id+'.price1']),Number(values[p.id+'.price2'])] }));
  return { values, catalog, sales, version:row.version };
}
