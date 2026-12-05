import { z } from 'zod';
import { db } from '../../../lib/db';
import { placements } from '../../../lib/measurement';

const base=z.object({ view:z.uuid(),source:z.string().trim().max(100),medium:z.string().trim().max(100),campaign:z.string().trim().max(120),referrer:z.string().max(253).regex(/^[a-z\d.\-:\[\]]*$/i) });
const eventSchema=z.discriminatedUnion('kind',[base.extend({kind:z.literal('view')}),base.extend({kind:z.literal('whatsapp'),placement:z.enum(placements),event:z.uuid()})]);
export async function POST(request: Request) {
  const h=request.headers;
  const origin=h.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host!==h.get('host') || h.get('sec-fetch-site')==='cross-site') return new Response(null,{status:403});
  if (!h.get('content-type')?.startsWith('application/json')) return new Response(null,{status:415});
  const ua=h.get('user-agent')||'';
  if (h.get('dnt')==='1'||h.get('sec-gpc')==='1'||/bot\b|crawler|spider|preview/i.test(ua)) return new Response(null,{status:204});
  const size=Number(h.get('content-length'));
  if(size>4096) return new Response(null,{status:413});
  const reader=request.body?.getReader(); if(!reader) return new Response(null,{status:400});
  const decoder=new TextDecoder();let text='',length=0;
  for (;;) { const {done,value}=await reader.read(); if(done)break; length+=value.byteLength; if(length>4096){await reader.cancel();return new Response(null,{status:413});}text+=decoder.decode(value,{stream:true}); }
  let payload:unknown;try{ payload=JSON.parse(text+decoder.decode()); }catch{return new Response(null,{status:400});}
  const result=eventSchema.safeParse(payload);if(!result.success) return new Response(null,{status:400});
  const e=result.data;
  const vercel=process.env.VERCEL==='1';
  const region=vercel?h.get('x-vercel-ip-country')||'':'';
  const country=/^[A-Z]{2}$/.test(region)?region:'';
  let city='';if(vercel){try{city=decodeURIComponent(h.get('x-vercel-ip-city')||'').slice(0,100);}catch{/* Malformed geo header: location unknown. */}}
  const device=/ipad|tablet/i.test(ua)?'Планшет':/mobi|android|iphone/i.test(ua)?'Телефон':'Компьютер';
  const sql=db();
  await sql.begin(async tx=>{
    await tx`INSERT INTO eco_visits (id,source,medium,campaign,referrer,country,city,device) VALUES (${e.view},${e.source},${e.medium},${e.campaign},${e.referrer},${country},${city},${device}) ON CONFLICT (id) DO NOTHING`;
    if(e.kind==='whatsapp') await tx`INSERT INTO eco_clicks (id,visit,placement) VALUES (${e.event},${e.view},${e.placement}) ON CONFLICT (id) DO NOTHING`;
    if(e.kind==='view') await tx`DELETE FROM eco_visits WHERE started<now()-interval '90 days'`;
  });
  return new Response(null,{status:204});
}
