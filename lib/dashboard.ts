import 'server-only';
import { db } from './db';
import type { Placement } from './measurement';

type Slice = { category:'total'|'source'|'country'|'device'; label:string|null; views:number; converted:number; clicks:number };
export async function report(days: number) {
  const sql=db();
  const since=new Date(Date.now()-days*86400000);
  const [slices,buttons,recent]=await Promise.all([
    sql<Slice[]>`WITH population AS (
      SELECT v.id,COALESCE(NULLIF(v.country,''),'—') AS geo,v.device,
      concat_ws(' / ',COALESCE(NULLIF(v.source,''),NULLIF(v.referrer,''),'Прямой / неизвестно'),NULLIF(v.medium,''),NULLIF(v.campaign,'')) AS channel,
      c.id AS click FROM eco_visits v LEFT JOIN eco_clicks c ON c.visit=v.id WHERE v.started>=${since}
    ) SELECT CASE WHEN grouping(channel)=0 THEN 'source' WHEN grouping(geo)=0 THEN 'country' WHEN grouping(device)=0 THEN 'device' ELSE 'total' END AS category,
      coalesce(channel,geo,device) AS label,count(distinct id)::int AS views,
      (count(distinct id) FILTER (WHERE click IS NOT NULL))::int AS converted,count(click)::int AS clicks
      FROM population GROUP BY GROUPING SETS ((),(channel),(geo),(device)) ORDER BY views DESC, label`,
    sql<{placement:Placement; clicks:number; views:number}[]>`SELECT placement,count(*)::int AS clicks,count(distinct c.visit)::int AS views FROM eco_clicks c JOIN eco_visits v ON v.id=c.visit WHERE v.started>=${since} GROUP BY placement ORDER BY clicks DESC`,
    sql<{started:Date;source:string;medium:string;campaign:string;referrer:string;country:string;city:string;device:string;clicks:number}[]>`SELECT v.started,v.source,v.medium,v.campaign,v.referrer,v.country,v.city,v.device,(SELECT count(*)::int FROM eco_clicks c WHERE c.visit=v.id) AS clicks FROM eco_visits v WHERE v.started>=${since} ORDER BY started DESC LIMIT 25`
  ]);
  return { total:slices.find(s=>s.category==='total')!, slices,buttons,recent };
}
