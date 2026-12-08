'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import {
  coverageLabels, formatMetric, metrics, metricValue, type AnalyticsPoint, type Metric,
} from '../../lib/analytics-period';
import styles from './analytics.module.css';

export function AnalyticsChart({ points }: { points: AnalyticsPoint[] }) {
  const [metric, setMetric] = useState<Metric>('views');
  const [active, setActive] = useState(0);
  const targets = useRef<(HTMLButtonElement | null)[]>([]);
  const values = points.map(point => metricValue(point.metrics, metric));
  const max = metric === 'conversion' ? 1 : Math.max(1, ...values.map(value => value ?? 0));
  const selected = points[active];
  const value = values[active];
  const metricLabel = metrics.find(option => option.id === metric)!.label;
  const tickStep = Math.ceil(points.length / 6);

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let destination: number;
    switch (event.key) {
      case 'ArrowLeft': destination = Math.max(0, index - 1); break;
      case 'ArrowRight': destination = Math.min(points.length - 1, index + 1); break;
      case 'Home': destination = 0; break;
      case 'End': destination = points.length - 1; break;
      default: return;
    }
    event.preventDefault();
    targets.current[destination]?.focus();
  }

  return <>
    <div className={styles.chartTools}>
      <label>Показатель<select value={metric} onChange={event => setMetric(event.target.value as Metric)}>
        {metrics.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
      </select></label>
      <output className={styles.readout}>
        <strong>{selected.label}</strong> · {value === null
          ? (selected.metrics ? 'Нет открытий' : coverageLabels[selected.coverage])
          : <>{metricLabel}: <strong>{formatMetric(value, metric)}</strong>
            {metric === 'conversion' && selected.metrics && ` (${selected.metrics.converted} из ${selected.metrics.views})`}</>}
        {selected.coverage === 'partial' && <> · {coverageLabels.partial}</>}
      </output>
    </div>
    <div className={styles.graph}>
      <div className={styles.axis} aria-hidden="true">
        <span>{formatMetric(max, metric)}</span><span>{formatMetric(0, metric)}</span>
      </div>
      <div className={styles.graphScroll}>
        <div className={styles.columns} role="group" aria-label={metricLabel} aria-describedby="analytics-chart-help"
          style={{ gridTemplateColumns: `repeat(${points.length}, minmax(1.5rem, 1fr))` }}>
          {points.map((point, index) => {
            const value = values[index];
            return <div key={point.label} className={styles.column}>
              <button type="button" className={styles.point} data-coverage={point.coverage} data-active={active === index}
                tabIndex={active === index ? 0 : -1} ref={node => { targets.current[index] = node; }}
                aria-label={`${point.label}: ${value === null ? point.metrics ? 'Нет открытий' : coverageLabels[point.coverage] : formatMetric(value, metric)}${point.coverage === 'partial' ? `, ${coverageLabels.partial}` : ''}`}
                onPointerEnter={event => { if (event.pointerType === 'mouse') setActive(index); }}
                onFocus={() => setActive(index)} onClick={() => setActive(index)} onKeyDown={event => move(event, index)}>
                {value !== null && <span className={styles.bar} aria-hidden="true" style={{ height: `${value / max * 100}%` }}/>}
              </button>
              <span className={styles.tick} aria-hidden="true">{index % tickStep === 0 ? point.shortLabel : ''}</span>
            </div>;
          })}
        </div>
      </div>
    </div>
    <p id="analytics-chart-help" className={styles.help}>Наведите указатель, коснитесь столбца или выберите его стрелками. Серые интервалы — без данных, штриховка — за часть интервала.</p>
  </>;
}
