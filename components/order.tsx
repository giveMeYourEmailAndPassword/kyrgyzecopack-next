'use client';

import { useState, type FormEvent } from 'react';
import { dimensions, formatNumber, phoneHref, phoneLabel, products, tiers, whatsappHref } from '../lib/catalog';

const presets = [300, 1000, 3000, 10000, 35000, 100000];
const minimum = tiers[0].min;
const sliderMax = 150000;
const sliderSteps = 1000;
const sliderSpan = Math.log(sliderMax / minimum);
const field = 'min-h-13 w-full min-w-0 rounded-[14px] border border-line bg-white px-4 py-2.5 font-medium text-ink';
const label = 'block text-sm font-semibold text-quiet';

export function OrderCalculator() {
  const [productIndex, setProductIndex] = useState(2);
  const [rawQuantity, setRawQuantity] = useState('1000');
  const product = products[productIndex];
  const quantity = Number(rawQuantity);
  const tierIndex = quantity >= tiers[2].min ? 2 : quantity >= tiers[1].min ? 1 : 0;
  const tier = tiers[tierIndex];
  const unit = product.prices[tierIndex];
  const validQuantity = rawQuantity !== '' && quantity >= minimum && Number.isSafeInteger(quantity) && Number.isSafeInteger(Math.round(unit * 10) * quantity);
  const sum = validQuantity ? Math.round(unit * 10) * quantity / 10 : null;
  const formattedUnit = formatNumber(unit, 1);
  const formattedSum = sum === null ? null : formatNumber(sum, Number.isInteger(sum) ? 0 : 1);
  const sliderQuantity = Math.min(sliderMax, Math.max(minimum, quantity || minimum));
  const sliderValue = Math.round(sliderSteps * Math.log(sliderQuantity / minimum) / sliderSpan);
  const nextTier = tierIndex < 2 ? tiers[tierIndex + 1] : null;
  const message = formattedSum === null ? `Здравствуйте! Интересуют крафт-пакеты: ${product.name}.` : [
    'Здравствуйте! Хочу заказать крафт-пакеты.', `Пакет: ${product.name}`, `Количество: ${formatNumber(quantity)} шт`,
    `Цена: ${formattedUnit} сом/шт (${tier.name})`, `Сумма: ${formattedSum} сом`,
  ].join('\n');

  return <div className="grid gap-6 rounded-[28px] border border-line bg-sand p-4 sm:p-8 min-[901px]:grid-cols-2" aria-labelledby="calculator-heading">
    <div className="min-w-0">
      <h3 id="calculator-heading" className="mb-5 text-2xl">Калькулятор заказа</h3>
      <div className="space-y-4">
        <label className={label}>Пакет
          <select className={`${field} mt-1.5`} value={productIndex} onChange={(e) => setProductIndex(Number(e.target.value))}>
            {products.map((p, index) => <option value={index} key={p.id}>{p.name} · {dimensions(p)}</option>)}
          </select>
        </label>
        <label className={label}>Количество, шт
          <input className={`${field} mt-1.5`} type="number" min={minimum} step="1" inputMode="numeric" value={rawQuantity} onChange={(e) => setRawQuantity(e.target.value)} />
        </label>
        <input className="block w-full cursor-pointer accent-forest" aria-label="Количество пакетов" aria-valuetext={`${formatNumber(sliderQuantity)} штук`} type="range" min="0" max={sliderSteps} value={sliderValue} onChange={(e) => setRawQuantity(String(Math.round(minimum * Math.exp(Number(e.target.value) * sliderSpan / sliderSteps) / 100) * 100))} />
        <div className="flex flex-wrap gap-2" aria-label="Популярные количества">
          {presets.map((n) => <button type="button" className={`rounded-xl border px-3 py-1.5 text-sm font-bold ${quantity === n ? 'border-forest bg-forest text-white' : 'border-line bg-white text-forest hover:border-forest'}`} key={n} onClick={() => setRawQuantity(String(n))}>{formatNumber(n)}</button>)}
        </div>
      </div>
    </div>
    <div className="flex min-w-0 flex-col justify-center rounded-[22px] bg-forest p-5 text-white sm:p-7">
      <div role="status" aria-atomic="true">
        {formattedSum !== null ? <>
          <div className="flex flex-wrap justify-between gap-x-3 text-sm text-white/85"><span>Уровень цены: <b className="text-white">{tier.name}</b></span><b>{formattedUnit} сом/шт</b></div>
          <p className="mt-3 font-heading text-[clamp(26px,5vw,48px)] leading-tight font-semibold text-leaf [overflow-wrap:anywhere]">{formattedSum} сом</p>
          <p className="mt-1">{product.name} × {formatNumber(quantity)} шт</p>
          <p className="mt-3 text-sm text-white/75">{nextTier ? `До цены «${nextTier.name}» осталось ${formatNumber(nextTier.min - quantity)} шт.` : 'Лучшая цена. Готовы обсудить долгосрочное сотрудничество.'}</p>
        </> : <p className="font-heading text-[clamp(20px,5vw,32px)] font-semibold text-leaf">{quantity < minimum ? 'Минимальный заказ — 300 пакетов' : 'Введите целое количество в допустимом диапазоне'}</p>}
      </div>
      <a className="action mt-5 self-start bg-leaf text-forest hover:bg-[#c4e97c]" href={whatsappHref(message)} target="_blank" rel="noreferrer">{formattedSum === null ? 'Уточнить в WhatsApp' : 'Заказать в WhatsApp'}</a>
      <p className="mt-3 text-xs text-white/75">Расчёт предварительный. Итоговую сумму подтвердит отдел продаж: <a className="underline" href={phoneHref}>{phoneLabel}</a>.</p>
    </div>
  </div>;
}

export function ContactForm() {
  const [preparedLink, setPreparedLink] = useState<string>();

  function prepareOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const fields = [
      ['Имя', values.get('name')], ['Телефон', values.get('phone')], ['Компания', values.get('company')],
      ['Пакет', values.get('pack')], ['Количество, шт', values.get('quantity')], ['Комментарий', values.get('comment')],
    ];
    const message = ['Заявка с сайта Кыргыз Эко Пак'];
    for (const [name, value] of fields) {
      if (typeof value === 'string' && value.trim()) message.push(`${name}: ${value.trim()}`);
    }
    const href = whatsappHref(message.join('\n'));
    setPreparedLink(href);
    window.open(href, '_blank', 'noopener,noreferrer');
  }

  return <form aria-labelledby="order-heading" onSubmit={prepareOrder} className="min-w-0 rounded-[28px] bg-white p-5 sm:p-9">
    <h3 id="order-heading" className="text-2xl">Заявка на заказ</h3>
    <p className="mt-1.5 text-[15px] text-quiet">Заявка откроется в WhatsApp отдела продаж — {phoneLabel}.</p>
    <div className="mt-5 grid gap-4 min-[521px]:grid-cols-2">
      <label className={label}>Имя<input className={`${field} mt-1.5`} name="name" autoComplete="name" required pattern={'.*\\S.*'} /></label>
      <label className={label}>Телефон<input className={`${field} mt-1.5`} name="phone" type="tel" autoComplete="tel" placeholder="0XXX XX XX XX" required pattern=".*[0-9].*" /></label>
      <label className={label}>Компания<input className={`${field} mt-1.5`} name="company" autoComplete="organization" /></label>
      <label className={label}>Количество, шт<input className={`${field} mt-1.5`} name="quantity" type="number" inputMode="numeric" min={minimum} step="1" placeholder="от 300" /></label>
      <label className={`${label} min-[521px]:col-span-2`}>Пакет
        <select className={`${field} mt-1.5`} name="pack" defaultValue={`${products[2].name} ${dimensions(products[2])}`}>
          {products.map((pack) => <option key={pack.id}>{pack.name} {dimensions(pack)}</option>)}
          <option>Несколько видов</option>
          <option>С логотипом — нужна консультация</option>
        </select>
      </label>
      <label className={`${label} min-[521px]:col-span-2`}>Комментарий<textarea className={`${field} mt-1.5 min-h-24 resize-y`} name="comment" rows={3} placeholder="Сроки, регулярность поставок, пожелания" /></label>
    </div>
    <button type="submit" className="action mt-4 w-full bg-forest text-white hover:bg-[#175638]">Отправить заявку</button>
    {preparedLink && <p role="status" className="mt-3 text-sm text-quiet">Если WhatsApp не открылся, <a className="font-bold text-forest underline" href={preparedLink} target="_blank" rel="noreferrer">откройте заявку по ссылке</a>.</p>}
  </form>;
}
