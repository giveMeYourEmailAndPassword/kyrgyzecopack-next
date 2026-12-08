import { isAdmin } from '../../lib/admin-session';
import {
  analyticsTimeZone, coverageLabels, formatMetric, formatPeriod, localDate, metricValue, metrics, presets, selectPeriod,
} from '../../lib/analytics-period';
import { report } from '../../lib/dashboard';
import { placements, placementLabels } from '../../lib/measurement';
import { AdminBar } from './admin-bar';
import { AnalyticsChart } from './analytics-chart';
import { LoginForm } from './login-form';
import styles from './admin.module.css';
import analytics from './analytics.module.css';

const countries = new Intl.DisplayNames(['ru'], { type: 'region' });
const localTime = new Intl.DateTimeFormat('ru-RU', { timeZone: analyticsTimeZone, dateStyle: 'short', timeStyle: 'short' });
const breakdowns = [
  { id: 'source', title: 'Откуда приходят · источник / канал / кампания', column: 'Источник' },
  { id: 'country', title: 'Страны посещений', column: 'Страна' },
  { id: 'device', title: 'Устройства', column: 'Устройство' },
] as const;

function region(code: string) {
  return /^[A-Z]{2}$/.test(code) ? countries.of(code) ?? 'Не определено' : 'Не определено';
}

export default async function Admin({ searchParams }: PageProps<'/admin'>) {
  const params = await searchParams;
  if (!await isAdmin()) return <LoginForm error={typeof params.error === 'string' ? params.error : undefined}/>;
  const today = localDate(new Date());
  const { period, preset, invalid } = selectPeriod(params, today);
  const { total, slices, buttons, recent, points, partial, collectionStart, retentionStart, observedUntil } = await report(period);
  const singleDay = period.from === period.to;
  const emptyMessage = total ? 'За период нет открытий.' : 'Нет данных за выбранный период.';

  return <>
    <AdminBar active="stats"/>
    <h1>Статистика сайта</h1>
    <section className={styles.panel} aria-labelledby="analytics-period">
      <h2 id="analytics-period">Период · время Бишкека</h2>
      <nav className={styles.tabs} aria-label="Готовые периоды статистики">
        {presets.map(({ id, label }) => <a key={id} href={`/admin?period=${id}`} aria-current={id === preset ? 'page' : undefined}>{label}</a>)}
      </nav>
      <form className={analytics.range} action="/admin" method="get" aria-describedby="analytics-period-help">
        <label>С даты<input type="date" name="from" defaultValue={period.from} max={today} required/></label>
        <label>По дату включительно<input type="date" name="to" defaultValue={singleDay ? '' : period.to} max={today}/></label>
        <button className={styles.primary}>Показать</button>
      </form>
      <p id="analytics-period-help" className={styles.muted}>Для одного дня оставьте поле «По дату» пустым.</p>
      {invalid && <p className={styles.error} role="alert">Укажите корректные даты по порядку, не позже сегодняшнего дня. Показан период по умолчанию.</p>}
      <p><strong>{formatPeriod(period.from, period.to)}</strong></p>
      <p className={styles.muted}>
        {collectionStart ? `Самое раннее известное открытие: ${localTime.format(collectionStart)}.` : 'Пока нет зафиксированных открытий; начало сбора неизвестно.'}
        {' '}Данные хранятся до 90 дней. {collectionStart && +retentionStart > +collectionStart && `Граница хранения: ${localTime.format(retentionStart)}. `}
        Отчёт на {localTime.format(observedUntil)}.
      </p>
      {partial && <p><strong>Неполный период.</strong> Итоги включают только доступную часть выбранного периода.</p>}
      {!total && <p><strong>Нет данных за выбранный период.</strong> Это не означает ноль открытий или нажатий.</p>}
    </section>
    <div className={styles.cards}>
      {metrics.map(({ id, label }) => {
        const value = metricValue(total, id);
        return <div key={id} className={styles.card}><span>{label}</span><strong>
          {value === null ? total ? '—' : 'Нет данных' : formatMetric(value, id)}
        </strong></div>;
      })}
    </div>
    <p className={styles.muted}>Конверсия — доля открытий страницы, с которых хотя бы раз нажали WhatsApp. Клики относятся к дате открытия страницы. Повторные нажатия добавляют клики, но не увеличивают число открытий с переходом. Это переход в чат, а не подтверждённый заказ.</p>
    <p className={styles.muted}>Каждая загрузка публичной страницы считается отдельно. Вернувшихся посетителей не распознаём. Открытия админки и посещения с отключённой аналитикой не учитываются.</p>
    <section className={styles.panel} aria-labelledby="analytics-chart">
      <h2 id="analytics-chart">Динамика · {singleDay ? 'по часам' : 'по дням'}</h2>
      <AnalyticsChart key={`${period.from}/${period.to}`} points={points}/>
      <details className={analytics.tableDetails}>
        <summary>Показать таблицу по {singleDay ? 'часам' : 'дням'}</summary>
        <div className={styles.table}><table aria-label={`Динамика ${singleDay ? 'по часам' : 'по дням'} · ${formatPeriod(period.from, period.to)}`}>
          <thead><tr><th scope="col">{singleDay ? 'Час' : 'Дата'}</th>
            {metrics.map(({ id, label }) => <th key={id} scope="col">{label}</th>)}
            <th scope="col">Доступность</th>
          </tr></thead>
          <tbody>{points.map(({ label, coverage, metrics: row }) => <tr key={label}>
            <th scope="row">{label}</th>
            {metrics.map(({ id }) => {
              const value = metricValue(row, id);
              return <td key={id}>{value === null ? '—' : formatMetric(value, id)}</td>;
            })}
            <td>{coverageLabels[coverage]}</td>
          </tr>)}</tbody>
        </table></div>
      </details>
    </section>
    {breakdowns.map(({ id, title, column }) => <section key={id} className={styles.panel} aria-labelledby={`analytics-${id}`}>
      <h2 id={`analytics-${id}`}>{title}</h2>
      {!total?.views ? <p>{emptyMessage}</p> : <div className={styles.table}><table aria-labelledby={`analytics-${id}`}>
        <thead><tr><th scope="col">{column}</th>
          {metrics.map(({ id, label }) => <th key={id} scope="col">{label}</th>)}
        </tr></thead>
        <tbody>{slices.filter(slice => slice.category === id).map(slice => <tr key={slice.label}>
          <th scope="row">{id === 'country' ? region(slice.label ?? '') : slice.label}</th>
          {metrics.map(({ id }) => {
            const value = metricValue(slice, id);
            return <td key={id}>{value === null ? '—' : formatMetric(value, id)}</td>;
          })}
        </tr>)}</tbody>
      </table></div>}
    </section>)}
    <section className={styles.panel} aria-labelledby="analytics-buttons">
      <h2 id="analytics-buttons">Какие кнопки ведут в WhatsApp</h2>
      <div className={styles.table}><table aria-labelledby="analytics-buttons">
        <thead><tr><th scope="col">Место на сайте</th><th scope="col">Все нажатия</th><th scope="col">Открытия с нажатием</th></tr></thead>
        <tbody>{placements.map(placement => {
          const button = buttons.find(row => row.placement === placement);
          return <tr key={placement}><th scope="row">{placementLabels[placement]}</th>
            <td>{total ? formatMetric(button?.clicks ?? 0, 'clicks') : '—'}</td>
            <td>{total ? formatMetric(button?.views ?? 0, 'views') : '—'}</td>
          </tr>;
        })}</tbody>
      </table></div>
    </section>
    <section className={styles.panel} aria-labelledby="analytics-recent">
      <h2 id="analytics-recent">Последние 25 открытий</h2>
      <p className={styles.muted}>Время Бишкека. Страна и город определяются по данным Vercel, когда они доступны. Имена, IP и содержимое заявок здесь не сохраняются.</p>
      {!recent.length ? <p>{emptyMessage}</p> : <div className={styles.table}><table aria-labelledby="analytics-recent">
        <thead><tr><th scope="col">Когда</th><th scope="col">Откуда</th><th scope="col">Источник</th><th scope="col">Устройство</th><th scope="col">WhatsApp</th></tr></thead>
        <tbody>{recent.map((visit, index) => <tr key={index}>
          <td>{localTime.format(new Date(visit.started))}</td>
          <td>{[region(visit.country), visit.city].filter(Boolean).join(', ')}</td>
          <td>{visit.channel}</td><td>{visit.device}</td><td>{formatMetric(visit.clicks, 'clicks')}</td>
        </tr>)}</tbody>
      </table></div>}
    </section>
  </>;
}
