import type { CSSProperties } from 'react';
import { HeroBags, ProductConfigurator } from '../components/bag-models';
import { FeatureMarquee } from '../components/feature-marquee';
import { OrderCalculator, ContactForm } from '../components/order';
import { ProductGallery } from '../components/gallery';
import { SiteHeader } from '../components/site-header';
import { formatPrice, tiers, whatsappHref } from '../lib/catalog';
import { publishedCatalog } from '../lib/catalog-store';
import { loadContent } from '../lib/content';
import { defaultFaq } from '../lib/content-fields';
import { SiteAnalytics } from '../components/site-analytics';
import { connection } from 'next/server';

const useCases = [
  { id: 'fast-food', title: 'Кафе и фастфуд', text: 'Бургеры, комбо и заказы навынос.', matches: /фастфуд|навынос|бургер/iu },
  { id: 'bakery', title: 'Пекарни', text: 'Багеты, лепёшки и свежая выпечка.', matches: /пекар|выпечк|багет/iu },
  { id: 'coffee', title: 'Кофейни', text: 'Кофе с собой, десерты и зерно.', matches: /кофе|кондитерск|десерт/iu },
  { id: 'clothing', title: 'Магазины одежды', text: 'Одежда, обувь и аксессуары.', matches: /одежд|обув|бутик/iu },
  { id: 'flowers', title: 'Цветы и подарки', text: 'Небольшие букеты и подарочные наборы.', matches: /цвет[ыо]|букет|подар/iu },
  { id: 'groceries', title: 'Продуктовые магазины', text: 'Овощи, фрукты, зелень и бакалея.', matches: /продукт|супермаркет|овощ|фрукт/iu },
  { id: 'cosmetics', title: 'Косметика и аптеки', text: 'Небольшие покупки в аккуратной упаковке.', matches: /косметик|аптек/iu },
  { id: 'delivery', title: 'Доставка и маркетплейсы', text: 'Онлайн-заказы и курьерская доставка.', matches: /доставк|маркетплейс|курьер/iu },
];

export default async function Home() {
  await connection();
  const [{ values, sales }, catalog] = await Promise.all([loadContent(), publishedCatalog()]);
  const available = catalog.length > 0;
  const { phone, phoneLabel, phoneHref, instagram, instagramHref } = sales;
  let minWholesale = Infinity, maxRetail = 0;
  const densities = new Set<number>();
  for (const product of catalog) {
    minWholesale = Math.min(minWholesale, product.prices[1]);
    maxRetail = Math.max(maxRetail, product.prices[0]);
    densities.add(product.density);
  }
  const minPrice = available ? formatPrice(minWholesale) : '';
  const maxPrice = available ? formatPrice(maxRetail) : '';
  const density = densities.size === 1 ? `${densities.values().next().value} г/м²` : null;
  const densityAnswer = density ? `Плотность материала: ${density}.` : available ?
    'Плотность зависит от товара и указана в его характеристиках.' : 'Уточните характеристики в отделе продаж.';
  return <>
    <SiteHeader sales={sales} />
    <main id="top">
    <section className={available ? 'hero' : 'hero hero--empty'}>
      <div className="wrap">
        <div>
          <div className="tag up"><i className="kgf" role="img" aria-label="Флаг Кыргызстана"></i>ОсОО «Кыргыз Эко Пак» · Кыргызстан</div>
          <h1 className="up" style={{ "--dl": ".1s" } as CSSProperties}>{values['hero.title']} <span>{values['hero.accent']}</span></h1>
          <p className="sub up" style={{ "--dl": ".2s" } as CSSProperties}>{values['hero.description']}</p>
          <div className="cta up" style={{ "--dl": ".3s" } as CSSProperties}>
            <a className="btn b-lime" href={available ? '#prices' : '#contacts'}>{available ? 'Рассчитать стоимость' : 'Связаться с отделом продаж'}</a>
            <a className="btn b-ghost" href={phoneHref}>{phoneLabel}</a>
          </div>
          <div className="kpis up" style={{ "--dl": ".4s" } as CSSProperties}>
            {available && <div><b>от {minPrice} сом</b><span>за пакет</span></div>}
            <div><b>от 300 шт</b><span>минимальный заказ</span></div>
            {density && <div><b>{density}</b><span>плотность материала</span></div>}
          </div>
        </div>
        {available && <HeroBags catalog={catalog}/>}
      </div>
    </section>

    <FeatureMarquee features={useCases.map(({title}) => title)} />

    <section id="sizes">
      <div className="wrap">
        <div className="head rv">
          <div><div className="tag"><i></i>Ассортимент</div><h2>{values['sizes.title']}</h2><p className="lead">{values['sizes.lead']}</p></div>
        </div>
        <ProductConfigurator catalog={catalog} />
      </div>
    </section>

    <section id="photos" style={{ paddingTop: "0" }}>
      <div className="wrap">
        <ProductGallery catalog={catalog}/>
      </div>
    </section>

    <section className="prices" id="prices">
      <div className="wrap">
        <div className="head rv">
          <div><div className="tag"><i></i>Цены за 1 пакет</div><h2>{values['prices.title']}</h2><p className="lead">{values['prices.lead']}</p></div>
          <a className="btn b-dark" href={phoneHref}>Уточнить: {phoneLabel}</a>
        </div>
        <OrderCalculator products={catalog} sales={sales} />
      </div>
    </section>

    <section id="uses">
      <div className="wrap">
        <div className="head rv"><div><div className="tag"><i></i>Применение</div><h2>{values['uses.title']}</h2><p className="lead">{values['uses.lead']}</p></div></div>
        <div className="ugrid">
          {useCases.map(({ id, title, matches, text }, i) => {
            const recommended = catalog.filter(product => matches.test(product.use)).map(product => product.shortName);
            return <article key={id} className="use rv" style={{ '--dl': (i % 4) * .06 + 's' } as CSSProperties}>
            <svg viewBox="0 0 220 200" aria-hidden="true">
              <ellipse cx="112" cy="188" rx="80" ry="8" fill="#000" opacity=".08" />
              {id !== 'fast-food' && <path d="M98 62C98 18 158 18 158 62" fill="none" stroke="#a8794a" strokeWidth="5" />}
              <path d="M50 70L80 56H180L150 70Z" fill="#8a5f34" />
              <use className="it" href={`/assets/use-case-items.svg#${id}`} />
              <path d="M150 70L180 56V170L150 186Z" fill="#b5844f" /><path d="M165 63V178" stroke="#9a6c3d" />
              <rect x="50" y="70" width="100" height="116" fill="#cf9f69" /><rect x="50" y="70" width="100" height="11" fill="#c4935d" />
              <path d="M50 158H150" stroke="#b8874f" strokeWidth="1.5" />
              {id !== 'fast-food' && <path d="M78 76C78 30 122 30 122 76" fill="none" stroke="#9c6d3e" strokeWidth="5.5" strokeLinecap="round" />}
            </svg>
            <h3>{title}</h3><p>{text}</p>{recommended.length > 0 && <span className="rec">Подойдёт: {recommended.join(', ')}</span>}
          </article>;
          })}
        </div>
      </div>
    </section>

    <section className="whole" id="opt">
      <div className="wrap wgrid">
        <div className="rv">
          <div className="tag"><i></i>Крупным оптовикам</div>
          <h2>Готовы к <span>долгосрочному сотрудничеству</span></h2>
          <p className="lead">Работаете с большими объёмами? Мы как производитель готовы обсудить с вами постоянные поставки и условия, которые подойдут вашему бизнесу.</p>
          <div className="cta"><a className="btn b-lime" href={phoneHref}>Обсудить: {phoneLabel}</a><a className="btn b-ghost" data-wa="wholesale" href={whatsappHref("Здравствуйте! Интересует долгосрочное сотрудничество по крафт-пакетам, крупный опт.", phone)} target="_blank" rel="noopener">Написать в WhatsApp</a></div>
        </div>
        <div className="rv" style={{ "--dl": ".1s" } as CSSProperties}>
          {available && <><div className="big">{minPrice} <small>сом за пакет</small></div>
          <p style={{ color: "#a9c3b0", margin: "8px 0 22px" }}>минимальная цена при заказе {tiers[1].range}</p></>}
          <div className="wlist">
            <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 7h18M3 12h18M3 17h12"/></svg><div><b>Регулярные поставки</b><span>График и объёмы обсуждаем под ваш спрос</span></div></div>
            <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/></svg><div><b>Пакеты с вашим логотипом</b><span>Нанесение обсуждается индивидуально</span></div></div>
            <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 20V10l8-6 8 6v10H4z"/><path d="M9 20v-6h6v6"/></svg><div><b>Напрямую с производства</b><span>Без посредников — общаетесь с цехом</span></div></div>
          </div>
        </div>
      </div>
    </section>

    <section id="real">
      <div className="wrap">
        <div className="head rv"><div><div className="tag"><i></i>Производство</div><h2>{values['real.title']}</h2><p className="lead">{values['real.lead']}</p></div></div>
            <div className="facts" style={{ marginTop: "0" }}>
          {density && <div className="rv"><b>{density}</b><span>плотность материала опубликованных товаров</span></div>}
          <div className="rv" style={{ "--dl": ".06s" } as CSSProperties}><b>Свой цех</b><span>производим сами, а не перепродаём импорт</span></div>
          <div className="rv" style={{ "--dl": ".12s" } as CSSProperties}><b>Эко</b><span>бумага вместо пластика, перерабатывается</span></div>
          <div className="rv" style={{ "--dl": ".18s" } as CSSProperties}><b style={{ display: "flex", alignItems: "center", gap: "10px" }}><i className="kgf" role="img" aria-label="Флаг Кыргызстана"></i>Кыргызстан</b><span>местное производство — без ожидания контейнеров</span></div>
        </div>
      </div>
    </section>

    <section style={{ paddingTop: "0" }}>
      <div className="wrap">
        <div className="head rv"><div><div className="tag"><i></i>Как заказать</div><h2>Четыре шага до готовой партии</h2></div></div>
        <div className="steps">
          <div className="step rv"><h3>Звоните или пишите</h3><p>Отдел продаж: {phoneLabel} — звонок или WhatsApp.</p></div>
          <div className="step rv" style={{ "--dl": ".06s" } as CSSProperties}><h3>Выбираете пакет</h3><p>Помогаем подобрать размер и количество под вашу задачу.</p></div>
          <div className="step rv" style={{ "--dl": ".12s" } as CSSProperties}><h3>Согласуем условия</h3><p>Фиксируем цену по объёму, сроки и, при необходимости, логотип.</p></div>
          <div className="step rv" style={{ "--dl": ".18s" } as CSSProperties}><h3>Получаете заказ</h3><p>Готовую партию передаём упакованной в коробки.</p></div>
        </div>
      </div>
    </section>

    <section className="contact" id="contacts">
      <div className="wrap cgrid">
        <div className="ccard rv">
          <div className="tag" style={{ background: "rgba(169,216,76,.14)", color: "var(--lime2)", margin: "0", alignSelf: "flex-start" }}><i></i>Отдел продаж</div>
          <h2 style={{ fontSize: "clamp(26px,3vw,36px)" }}>{values['sales.title']}</h2>
          <a className="ph" href={phoneHref}>{phoneLabel}</a>
          <p>{values['sales.text']}</p>
          <div className="cta"><a className="btn b-lime" href={phoneHref}>Позвонить</a><a className="btn b-ghost" data-wa="contacts" href={whatsappHref("Здравствуйте! Хочу узнать о крафт-пакетах Кыргыз Эко Пак.", phone)} target="_blank" rel="noopener">WhatsApp</a><a className="btn b-ghost" href={instagramHref} target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>Instagram</a></div>
          <dl><dt>Компания</dt><dd>ОсОО «Кыргыз Эко Пак» (KyrgyzEcoPack)</dd><dt>Продукция</dt><dd>Крафт-пакеты</dd><dt>Страна</dt><dd>Кыргызстан</dd><dt>Телефон</dt><dd>{phoneLabel}</dd><dt>Instagram</dt><dd><a href={instagramHref} target="_blank" rel="noopener">@{instagram}</a></dd></dl>
        </div>
        <ContactForm products={catalog} sales={sales} />
      </div>
    </section>

    <section id="faq">
      <div className="wrap">
        <div className="head rv"><div><div className="tag"><i></i>Вопросы</div><h2>Частые вопросы</h2></div></div>
        <div className="faq rv">
          {defaultFaq.map((_,i) => {
            const answer = values['faq.'+i+'.a'];
            const text = !available && (answer.includes('{minPrice}') || answer.includes('{maxPrice}')) ?
              'Пока нет опубликованных цен. Уточните стоимость в отделе продаж.' :
              answer.replaceAll('{phone}',phoneLabel).replaceAll('{minPrice}',minPrice).replaceAll('{maxPrice}',maxPrice).replaceAll('{density}',densityAnswer);
            return <details key={i}><summary>{values['faq.'+i+'.q']}</summary><p>{text}</p></details>;
          })}
        </div>
      </div>
    </section>
    </main>

    <footer>
      <div className="wrap">
        <div className="fg">
          <div><a className="brand" href="#top"><img src="/assets/logo.png" alt="" /><span><b>Кыргыз Эко Пак</b><small>KyrgyzEcoPack · Экологиялык таштактар</small></span></a><p style={{ marginTop: "16px", maxWidth: "340px", fontSize: "15px" }}>ОсОО «Кыргыз Эко Пак» — производство крафт-пакетов в Кыргызстане.</p></div>
          <div><h4>Разделы</h4><ul><li><a href="#sizes">Размеры</a></li><li><a href="#prices">Цены</a></li><li><a href="#uses">Применение</a></li><li><a href="#opt">Оптовикам</a></li></ul></div>
          <div><h4>Отдел продаж</h4><ul><li><a href={phoneHref} style={{ fontSize: "20px", fontWeight: "800" }}>{phoneLabel}</a></li><li><a data-wa="footer" href={whatsappHref("Здравствуйте! Хочу узнать о крафт-пакетах Кыргыз Эко Пак.", phone)} target="_blank" rel="noopener">WhatsApp</a></li><li><a href={instagramHref} target="_blank" rel="noopener">Instagram @{instagram}</a></li><li style={{ display: "flex", alignItems: "center", gap: "8px" }}><i className="kgf" role="img" aria-label="Флаг Кыргызстана"></i>Кыргызстан</li></ul></div>
        </div>
        <div className="legal"><span>© {new Date().getFullYear()} ОсОО «Кыргыз Эко Пак» · KyrgyzEcoPack</span><span style={{ display: "flex", alignItems: "center", gap: "8px" }}><i className="kgf" role="img" aria-label="Флаг Кыргызстана"></i>Сделано в Кыргызстане · {phoneLabel}</span></div>
      </div>
    </footer>
    <SiteAnalytics />
  </>;
}
