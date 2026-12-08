'use client';

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { dimensions, formatNumber, formatPrice, tiers, whatsappHref, type Product, type Sales } from '../lib/catalog';
import { trackOrderIntent } from './site-analytics';

type OrderProps = { products: Product[]; sales: Sales };

const presets = [300, 1000, 3000, 10000, 35000, 100000];
const minimum = tiers[0].min;
const sliderMax = 150000;
const sliderSteps = 1000;
const sliderSpan = Math.log(sliderMax / minimum);


function AnimatedSum({ value, formatted }: { value: number; formatted: string }) {
  const amount = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const from = shown.current;
    if (value === from || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown.current = value;
      return;
    }
    const element = amount.current!;
    const start = performance.now();
    let frame: number;
    function update(now: number) {
      const progress = Math.min(1, (now - start) / 500);
      shown.current = value + (from - value) * (1 - progress) ** 3;
      element.textContent = progress === 1 ? formatted : formatNumber(shown.current);
      if (progress < 1) frame = requestAnimationFrame(update);
    }
    update(start);
    return () => cancelAnimationFrame(frame);
  }, [value, formatted]);
  return <><span ref={amount} aria-hidden="true">{formatted}</span><span className="visually-hidden">{formatted}</span></>;
}

export function OrderCalculator({ products, sales: {phone, phoneHref, phoneLabel} }: OrderProps) {
  const [selected, setSelected] = useState('');
  const [rawQuantity, setRawQuantity] = useState('1000');
  const product = products.find(item => item.id === selected) ?? products[0];
  if (!product) return <p>Цены и калькулятор появятся после публикации товаров. Уточнить условия можно в отделе продаж.</p>;
  const quantity = Number(rawQuantity);
  const tierIndex = quantity >= tiers[1].min ? 1 : 0;
  const tier = tiers[tierIndex];
  const unit = product.prices[tierIndex];
  const minorUnit = Math.round(unit * 100);
  const validQuantity = rawQuantity !== '' && quantity >= minimum && Number.isSafeInteger(quantity) && Number.isSafeInteger(minorUnit * quantity);
  const sum = validQuantity ? minorUnit * quantity / 100 : null;
  const formattedUnit = formatPrice(unit);
  const formattedSum = sum === null ? null : Number.isInteger(sum) ? formatNumber(sum) : formatPrice(sum);
  const sliderQuantity = Math.min(sliderMax, Math.max(minimum, quantity || minimum));
  const sliderValue = Math.round(sliderSteps * Math.log(sliderQuantity / minimum) / sliderSpan);
  const message = formattedSum === null ? `Здравствуйте! Интересуют крафт-пакеты: ${product.name}.` : [
    'Здравствуйте! Хочу заказать крафт-пакеты.', `Пакет: ${product.name}`, `Количество: ${formatNumber(quantity)} шт`,
    `Цена по сайту: ${formattedUnit} сом/шт (${tier.name})`, `Сумма: ${formattedSum} сом`,
  ].join('\n');

  return <>
    <div className="pgrid">
      {tiers.map(({name,range},i) => <article key={name} aria-current={validQuantity && i === tierIndex ? 'true' : undefined} className={`tier rv${validQuantity && i === tierIndex ? ' on' : ''}`} style={{ '--dl': `${i * .08}s` } as CSSProperties}>
        <div className="tn">{name}</div><div className="tq">{range}</div>
        <ul>{products.map(p => <li key={p.id}>{p.shortName}<b>{formatPrice(p.prices[i])} сом</b></li>)}</ul>
      </article>)}
    </div>
    <div className="calc rv" aria-labelledby="calculator-heading">
      <div>
        <h3 id="calculator-heading">Калькулятор заказа</h3>
        <div className="fld"><label htmlFor="cP">Пакет</label>
          <select id="cP" value={product.id} onChange={(e) => setSelected(e.target.value)}>
            {products.map(p => <option value={p.id} key={p.id}>{p.name} · {dimensions(p)}</option>)}
          </select>
        </div>
        <div className="fld"><label htmlFor="cQ">Количество, шт</label><input id="cQ" type="number" min={minimum} step="1" inputMode="numeric" value={rawQuantity} onChange={(e) => setRawQuantity(e.target.value)} /></div>
        <input aria-label="Количество пакетов" aria-valuetext={`${formatNumber(sliderQuantity)} штук`} type="range" min="0" max={sliderSteps} value={sliderValue}
          onKeyDown={(e) => {
            const up = e.key === 'ArrowRight' || e.key === 'ArrowUp';
            if (!up && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            const hundreds = sliderQuantity / 100;
            setRawQuantity(String(Math.min(sliderMax, Math.max(minimum, (up ? Math.floor(hundreds) + 1 : Math.ceil(hundreds) - 1) * 100))));
          }}
          onChange={(e) => setRawQuantity(String(Math.round(minimum * Math.exp(Number(e.target.value) * sliderSpan / sliderSteps) / 100) * 100))} />
        <div className="quick" aria-label="Популярные количества">
          {presets.map(n => <button type="button" aria-pressed={quantity === n} key={n} onClick={() => setRawQuantity(String(n))}>{formatNumber(n)}</button>)}
        </div>
      </div>
      <div className="res">
        <div className="rt1"><span>Уровень цены: <b>{validQuantity ? tier.name : '—'}</b></span><span>{validQuantity && `${formattedUnit} сом/шт`}</span></div>
        <div className="sum" role="status">{formattedSum !== null ? <><AnimatedSum value={sum!} formatted={formattedSum} /> сом</> : 'от 300 шт'}</div>
        <div className="per">{validQuantity ? `${product.name} × ${formatNumber(quantity)} шт` : quantity < minimum ? 'Минимальный заказ — 300 пакетов' : 'Введите целое количество в допустимом диапазоне'}</div>
        <div className="nx">{validQuantity && (tierIndex === 0 ? `До оптовой цены осталось ${formatNumber(tiers[1].min - quantity)} шт — тогда пакет будет стоить ${formatPrice(product.prices[1])} сом вместо ${formattedUnit} сом.` : 'Готовы обсудить долгосрочное сотрудничество.')}</div>
        <a data-wa="calculator" className="btn b-lime" href={whatsappHref(message,phone)} target="_blank" rel="noreferrer">{validQuantity ? 'Заказать в WhatsApp' : 'Уточнить в WhatsApp'}</a>
        <div className="note">Предварительный расчёт. Итоговую сумму подтвердит отдел продаж: <a href={phoneHref}>{phoneLabel}</a>.</div>
      </div>
    </div>
  </>;
}

export function ContactForm({ products, sales: {phone, phoneLabel} }: OrderProps) {
  const [selection, setSelection] = useState('');
  const [prepared, setPrepared] = useState<{ href: string; phone: string; pack: string }>();
  const chosen = products.find(product => product.id === selection) ?? products[0];
  const mixed = selection === ':mixed' && products.length > 1;
  const logo = selection === ':logo' && products.length > 0;
  const pack = mixed ? 'Несколько видов' : logo ? 'С логотипом — нужна консультация' : chosen ? `${chosen.name} ${dimensions(chosen)}` : '';
  const selected = mixed || logo ? selection : chosen?.id ?? '';
  const preparedLink = prepared?.phone === phone && prepared.pack === pack ? prepared.href : undefined;

  function prepareOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const fields = [
      ['Имя', values.get('name')], ['Телефон', values.get('phone')], ['Компания', values.get('company')],
      ['Пакет', pack], ['Количество, шт', values.get('quantity')], ['Комментарий', values.get('comment')],
    ];
    const message = ['Заявка с сайта Кыргыз Эко Пак'];
    for (const [name, value] of fields) {
      if (typeof value === 'string' && value.trim()) message.push(`${name}: ${value.trim()}`);
    }
    const href = whatsappHref(message.join('\n'),phone);
    trackOrderIntent();
    setPrepared({ href, phone, pack });
    window.open(href, '_blank', 'noopener,noreferrer');
  }

  return <form aria-labelledby="order-heading" onSubmit={prepareOrder} onChange={() => setPrepared(undefined)} className="of rv" style={{ '--dl': '.1s' } as CSSProperties}>
    <h3 id="order-heading">{products.length ? 'Заявка на заказ' : 'Вопрос отделу продаж'}</h3>
    <p>Заявка откроется в WhatsApp отдела продаж — {phoneLabel}.</p>
    <div className="f2">
      <div className="fld"><label htmlFor="fN">Имя</label><input id="fN" name="name" autoComplete="name" required pattern={'.*\\S.*'} /></div>
      <div className="fld"><label htmlFor="fT">Телефон</label><input id="fT" name="phone" type="tel" autoComplete="tel" placeholder="0XXX XX XX XX" required pattern=".*[0-9].*" /></div>
      <div className="fld"><label htmlFor="fC">Компания</label><input id="fC" name="company" autoComplete="organization" /></div>
      {products.length > 0 && <>
        <div className="fld"><label htmlFor="fQ">Количество, шт</label><input id="fQ" name="quantity" type="number" inputMode="numeric" min={minimum} step="1" placeholder="от 300" /></div>
        <div className="fld full"><label htmlFor="fP">Пакет</label>
          <select id="fP" value={selected} onChange={event => setSelection(event.target.value)}>
            {products.map(product => <option value={product.id} key={product.id}>{product.name} {dimensions(product)}</option>)}
            {products.length > 1 && <option value=":mixed">Несколько видов</option>}
            <option value=":logo">С логотипом — нужна консультация</option>
          </select>
        </div>
      </>}
      <div className="fld full"><label htmlFor="fM">Комментарий</label><textarea id="fM" name="comment" placeholder="Сроки, регулярность поставок, пожелания" /></div>
    </div>
    <button type="submit" className="btn b-dark">{products.length ? 'Отправить заявку' : 'Связаться в WhatsApp'}</button>
    {preparedLink && <div role="status" className="ok">Если WhatsApp не открылся, <a data-wa="retry" href={preparedLink} target="_blank" rel="noreferrer">откройте заявку по ссылке</a>.</div>}
  </form>;
}
