import 'server-only';
import { analyticsPoints, analyticsTimeZone, type AnalyticsPeriod, type Metrics } from './analytics-period';
import { db } from './db';
import type { Placement } from './measurement';

type Slice = Metrics & { category: 'total' | 'source' | 'country' | 'device' | 'bucket'; label: string | null };
type Button = { placement: Placement; clicks: number; views: number };
type Recent = { started: string; channel: string; country: string; city: string; device: string; clicks: number };
type ReportRow = {
  range_start: Date;
  range_end: Date;
  observed_until: Date;
  collection_start: Date | null;
  retention_start: Date;
  available_from: Date | null;
  slices: Slice[];
  buttons: Button[];
  recent: Recent[];
};

export async function report(period: AnalyticsPeriod) {
  const sql = db();
  const granularity = period.from === period.to ? 'hour' : 'day';
  const [row] = await sql<ReportRow[]>`
    WITH bounds AS (
      SELECT
        ${period.from}::date::timestamp AT TIME ZONE ${analyticsTimeZone} AS range_start,
        (${period.to}::date + 1)::timestamp AT TIME ZONE ${analyticsTimeZone} AS range_end,
        now() AS observed_until, now() - interval '90 days' AS retention_start,
        (SELECT started FROM eco_analytics_collection WHERE id = 1) AS collection_start
    ), coverage AS (
      SELECT *,
        CASE WHEN collection_start IS NOT NULL THEN greatest(collection_start, retention_start) END AS available_from
      FROM bounds
    ), visits AS (
      SELECT v.id, v.started, v.country, v.city, v.device,
        concat_ws(' / ', coalesce(nullif(v.source, ''), nullif(v.referrer, ''), 'Прямой / неизвестно'),
          nullif(v.medium, ''), nullif(v.campaign, '')) AS channel,
        to_char(date_trunc(${granularity}, v.started AT TIME ZONE ${analyticsTimeZone}), 'YYYY-MM-DD"T"HH24:MI') AS bucket
      FROM eco_visits v CROSS JOIN coverage b
      WHERE v.started >= b.range_start AND v.started < b.range_end
        AND v.started >= b.available_from AND v.started < b.observed_until
    ), clicks AS (
      SELECT c.visit, c.placement FROM eco_clicks c JOIN visits v ON v.id = c.visit
    ), click_counts AS (
      SELECT visit, count(*)::int AS clicks FROM clicks GROUP BY visit
    ), population AS (
      SELECT v.*, coalesce(c.clicks, 0) AS clicks FROM visits v LEFT JOIN click_counts c ON c.visit = v.id
    ), slices AS (
      SELECT CASE WHEN grouping(channel) = 0 THEN 'source' WHEN grouping(country) = 0 THEN 'country'
        WHEN grouping(device) = 0 THEN 'device' WHEN grouping(bucket) = 0 THEN 'bucket' ELSE 'total' END AS category,
        coalesce(channel, country, device, bucket) AS label,
        count(*)::int AS views, (count(*) FILTER (WHERE clicks > 0))::int AS converted,
        coalesce(sum(clicks), 0)::int AS clicks
      FROM population GROUP BY GROUPING SETS ((), (channel), (country), (device), (bucket))
    ), buttons AS (
      SELECT placement, count(*)::int AS clicks, count(DISTINCT visit)::int AS views FROM clicks GROUP BY placement
    ), recent AS (
      SELECT started, channel, country, city, device, clicks FROM population ORDER BY started DESC, id LIMIT 25
    )
    SELECT b.*,
      (SELECT jsonb_agg(s ORDER BY views DESC, label) FROM slices s) AS slices,
      coalesce((SELECT jsonb_agg(p ORDER BY clicks DESC, placement) FROM buttons p), '[]') AS buttons,
      coalesce((SELECT jsonb_agg(r ORDER BY started DESC) FROM recent r), '[]') AS recent
    FROM coverage b`;
  const { available_from: availableFrom } = row;
  const available = availableFrom !== null
    && Math.max(+row.range_start, +availableFrom) < Math.min(+row.range_end, +row.observed_until);
  const partial = available && (+row.range_start < +availableFrom || +row.range_end > +row.observed_until);
  return {
    total: available ? row.slices.find(slice => slice.category === 'total')! : null,
    slices: row.slices.filter(slice => slice.category !== 'total' && slice.category !== 'bucket'),
    buttons: row.buttons,
    recent: row.recent,
    points: analyticsPoints(period, availableFrom, row.observed_until,
      row.slices.flatMap(slice => slice.category === 'bucket' ? [{ ...slice, bucket: slice.label! }] : [])),
    partial,
    collectionStart: row.collection_start,
    retentionStart: row.retention_start,
    observedUntil: row.observed_until,
  };
}
