export const analyticsTimeZone = 'Asia/Bishkek';

const dayMs = 86_400_000;
const hourMs = 3_600_000;
const dateKey = new Intl.DateTimeFormat('sv-SE', {
  timeZone: analyticsTimeZone, year: 'numeric', month: '2-digit', day: '2-digit',
});
const offset = new Intl.DateTimeFormat('en', { timeZone: analyticsTimeZone, timeZoneName: 'longOffset' });
const fullDate = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric',
});
const shortDate = new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const ratio = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat('ru-RU');

export const presets = [
  { id: 'today', label: 'Сегодня', days: 1, endOffset: 0 },
  { id: 'yesterday', label: 'Вчера', days: 1, endOffset: -1 },
  { id: '7', label: '7 дней', days: 7, endOffset: 0 },
  { id: '30', label: '30 дней', days: 30, endOffset: 0 },
  { id: '90', label: '90 дней', days: 90, endOffset: 0 },
] as const;

type Param = string | string[] | undefined;
export type AnalyticsPeriod = { from: string; to: string };
export type Metrics = { views: number; clicks: number; converted: number };
export type Coverage = 'available' | 'partial' | 'unavailable' | 'future';
export type AnalyticsPoint = { label: string; shortLabel: string; coverage: Coverage; metrics: Metrics | null };

type TimedMetrics = Metrics & { bucket: string };

export const metrics = [
  { id: 'views', label: 'Открытия страницы' },
  { id: 'clicks', label: 'Нажатия на WhatsApp' },
  { id: 'converted', label: 'Открытия с переходом' },
  { id: 'conversion', label: 'Конверсия в переход' },
] as const;
export type Metric = (typeof metrics)[number]['id'];

export function formatMetric(value: number, metric: Metric) {
  return metric === 'conversion' ? ratio.format(value) : integer.format(value);
}

export function metricValue(row: Metrics | null, metric: Metric) {
  if (row === null) return null;
  return metric === 'conversion' ? (row.views ? row.converted / row.views : null) : row[metric];
}

export const coverageLabels = {
  available: 'Данные доступны',
  partial: 'Неполный интервал',
  unavailable: 'Нет данных',
  future: 'Ещё не наступило',
} satisfies Record<Coverage, string>;

function calendarDate(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

function isDate(value: Param): value is string {
  if (typeof value !== 'string' || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = calendarDate(value);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

function shiftDay(date: string, days: number) {
  return new Date(+calendarDate(date) + days * dayMs).toISOString().slice(0, 10);
}

export function localDate(date: Date) {
  return dateKey.format(date);
}

export function formatDate(date: string) {
  return fullDate.format(calendarDate(date));
}

export function formatPeriod(from: string, to: string) {
  return from === to ? formatDate(from) : `${formatDate(from)} — ${formatDate(to)}`;
}

export function selectPeriod(params: { from?: Param; to?: Param; period?: Param; days?: Param }, today: string) {
  const preset = presets.find(({ id }) => id === params.period)
    ?? presets.find(({ id }) => id === (params.days === '1' ? 'today' : params.days))
    ?? presets[2];
  const to = shiftDay(today, preset.endOffset);
  const fallback = { from: shiftDay(to, 1 - preset.days), to };
  if (params.from === undefined && params.to === undefined) return { period: fallback, preset: preset.id, invalid: false };
  const start = params.from;
  const end = params.to === '' || params.to === undefined ? start : params.to;
  if (isDate(start) && isDate(end) && start <= end && end <= today) {
    return { period: { from: start, to: end }, preset: null, invalid: false };
  }
  return { period: fallback, preset: preset.id, invalid: true };
}

function localMidnight(date: string) {
  const utc = +calendarDate(date);
  const zoneOffset = offset.formatToParts(utc).find(part => part.type === 'timeZoneName')?.value;
  const fields = zoneOffset?.match(/^GMT([+-])(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!fields) throw new Error(`Invalid ${analyticsTimeZone} offset: ${zoneOffset}`);
  const [, sign, hours, minutes, seconds = '0'] = fields;
  return utc - (sign === '+' ? 1 : -1) * (+hours * hourMs + +minutes * 60_000 + +seconds * 1000);
}

export function analyticsPoints(
  period: AnalyticsPeriod,
  availableFrom: Date | null,
  observedUntil: Date,
  series: TimedMetrics[],
): AnalyticsPoint[] {
  const hourly = period.from === period.to;
  const until = +observedUntil;
  const since = availableFrom ? +availableFrom : Infinity;
  const data = new Map(series.map(row => [row.bucket, row]));
  function point(bucket: string, label: string, shortLabel: string, start: number, end: number): AnalyticsPoint {
    const coverage = start >= until ? 'future' : end <= since ? 'unavailable'
      : start < since || end > until ? 'partial' : 'available';
    const row = coverage === 'available' || coverage === 'partial' ? data.get(bucket) ?? { views: 0, clicks: 0, converted: 0 } : null;
    return { label, shortLabel, coverage, metrics: row && { views: row.views, clicks: row.clicks, converted: row.converted } };
  }
  if (hourly) {
    const midnight = localMidnight(period.from);
    return Array.from({ length: 24 }, (_, hour) => {
      const time = `${String(hour).padStart(2, '0')}:00`;
      return point(`${period.from}T${time}`, `${time}–${String(hour + 1).padStart(2, '0')}:00`, time,
        midnight + hour * hourMs, midnight + (hour + 1) * hourMs);
    });
  }

  const result: AnalyticsPoint[] = [];
  let firstDay = period.from;
  // Bound the chart by retained data, not by how far back the selected dates go.
  const availableDay = availableFrom ? localDate(availableFrom) : shiftDay(period.to, 1);
  if (firstDay < availableDay) {
    const lastMissing = availableDay > period.to ? period.to : shiftDay(availableDay, -1);
    result.push({ label: formatPeriod(firstDay, lastMissing), shortLabel: 'Нет данных', coverage: 'unavailable', metrics: null });
    firstDay = shiftDay(lastMissing, 1);
  }
  for (let day = firstDay; day <= period.to; day = shiftDay(day, 1)) {
    result.push(point(`${day}T00:00`, formatDate(day), shortDate.format(calendarDate(day)),
      localMidnight(day), localMidnight(shiftDay(day, 1))));
  }
  return result;
}
