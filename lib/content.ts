import 'server-only';
import { db } from './db';
import { initialFields } from './content-fields';

export async function loadContent() {
  const [row] = await db()<{fields:Record<string,string>; version:number}[]>`SELECT fields,version FROM eco_content WHERE id=1`;
  const values = { ...initialFields, ...row.fields };
  const phone = values['sales.phone'];
  const instagram = values['sales.instagram'];
  const sales = { phone, instagram, phoneHref:'tel:+'+phone, phoneLabel:/^996\d{9}$/.test(phone) ? '0'+phone.slice(3).replace(/(\d{3})(\d{2})(\d{2})(\d{2})/,'$1 $2 $3 $4') : '+'+phone, instagramHref:'https://www.instagram.com/'+instagram+'/' };
  return { values, sales, version:row.version };
}
