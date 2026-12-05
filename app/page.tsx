import type { CSSProperties } from 'react';
import { HeroBags, ProductConfigurator } from '../components/bag-models';
import { FeatureMarquee } from '../components/feature-marquee';
import { OrderCalculator, ContactForm } from '../components/order';
import { ProductGallery } from '../components/gallery';
import { SiteHeader } from '../components/site-header';
import { instagramHref, phoneHref, whatsappHref } from '../lib/catalog';

const useCases = [
  { id: 'fast-food', title: 'Кафе и фастфуд', text: 'Бургеры, комбо и заказы навынос.', size: 'Маленький без ручек' },
  { id: 'bakery', title: 'Пекарни', text: 'Багеты, лепёшки и свежая выпечка.', size: 'Средний' },
  { id: 'coffee', title: 'Кофейни', text: 'Кофе с собой, десерты и зерно.', size: 'Маленький' },
  { id: 'clothing', title: 'Магазины одежды', text: 'Одежда, обувь и аксессуары.', size: 'Средний или большой' },
  { id: 'flowers', title: 'Цветы и подарки', text: 'Небольшие букеты и подарочные наборы.', size: 'Большой' },
  { id: 'groceries', title: 'Продуктовые магазины', text: 'Овощи, фрукты, зелень и бакалея.', size: 'Большой' },
  { id: 'cosmetics', title: 'Косметика и аптеки', text: 'Небольшие покупки в аккуратной упаковке.', size: 'Маленький' },
  { id: 'delivery', title: 'Доставка и маркетплейсы', text: 'Онлайн-заказы и курьерская доставка.', size: 'Средний или большой' },
];

export default function Home() {
  return <>
    <SiteHeader />
    <main id="top">
    <section className="hero">
      <div className="wrap">
        <div>
          <div className="tag up"><i className="kgf" role="img" aria-label="Флаг Кыргызстана"></i>ОсОО «Кыргыз Эко Пак» · Кыргызстан</div>
          <h1 className="up" style={{ "--dl": ".1s" } as CSSProperties}>Крафт‑пакеты <span>от производителя</span></h1>
          <p className="sub up" style={{ "--dl": ".2s" } as CSSProperties}>Собственный цех в Кыргызстане. Пакеты с кручёными ручками и без ручек из крафт-бумаги плотностью 115 г/м². Розница, опт и долгосрочные поставки для крупного бизнеса.</p>
          <div className="cta up" style={{ "--dl": ".3s" } as CSSProperties}>
            <a className="btn b-lime" href="#prices">Рассчитать стоимость</a>
            <a className="btn b-ghost" href={phoneHref}>0507 88 99 55</a>
          </div>
          <div className="kpis up" style={{ "--dl": ".4s" } as CSSProperties}>
            <div><b>от 7,5 сом</b><span>за пакет</span></div>
            <div><b>от 300 шт</b><span>минимальный заказ</span></div>
            <div><b>115 г/м²</b><span>плотность бумаги</span></div>
          </div>
        </div>
        <HeroBags />
      </div>
    </section>

    <FeatureMarquee features={useCases.map(({title}) => title)} />

    <section id="sizes">
      <div className="wrap">
        <div className="head rv">
          <div><div className="tag"><i></i>Ассортимент</div><h2>Четыре вида пакетов</h2><p className="lead">Выберите пакет: модель покажет его настоящие пропорции. Размеры указаны в миллиметрах.</p></div>
        </div>
        <ProductConfigurator />
      </div>
    </section>

    <section id="photos" style={{ paddingTop: "0" }}>
      <div className="wrap">
        <ProductGallery />
      </div>
    </section>

    <section className="prices" id="prices">
      <div className="wrap">
        <div className="head rv">
          <div><div className="tag"><i></i>Цены за 1 пакет</div><h2>Чем больше партия — тем ниже цена</h2><p className="lead">Три уровня цен в зависимости от объёма заказа. Нанесение логотипа обсуждается индивидуально.</p></div>
          <a className="btn b-dark" href={phoneHref}>Уточнить: 0507 88 99 55</a>
        </div>
        <OrderCalculator />
      </div>
    </section>

    <section id="uses">
      <div className="wrap">
        <div className="head rv"><div><div className="tag"><i></i>Применение</div><h2>Для чего подходят наши пакеты</h2><p className="lead">Один крафт-пакет — разные задачи. Вот как его используют кафе, магазины и сервисы доставки.</p></div></div>
        <div className="ugrid">
          {useCases.map(({ id, title, size, text }, i) => <article key={id} className="use rv" style={{ '--dl': (i % 4) * .06 + 's' } as CSSProperties}>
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
            <h3>{title}</h3><p>{text}</p><span className="rec">Подойдёт: {size}</span>
          </article>)}
        </div>
      </div>
    </section>

    <section className="whole" id="opt">
      <div className="wrap wgrid">
        <div className="rv">
          <div className="tag"><i></i>Крупным оптовикам</div>
          <h2>Готовы к <span>долгосрочному сотрудничеству</span></h2>
          <p className="lead">Работаете с большими объёмами? Мы как производитель готовы обсудить с вами постоянные поставки и условия, которые подойдут вашему бизнесу.</p>
          <div className="cta"><a className="btn b-lime" href={phoneHref}>Обсудить: 0507 88 99 55</a><a className="btn b-ghost" href={whatsappHref("Здравствуйте! Интересует долгосрочное сотрудничество по крафт-пакетам, крупный опт.")} target="_blank" rel="noopener">Написать в WhatsApp</a></div>
        </div>
        <div className="rv" style={{ "--dl": ".1s" } as CSSProperties}>
          <div className="big">7,5 <small>сом за пакет</small></div>
          <p style={{ color: "#a9c3b0", margin: "8px 0 22px" }}>минимальная цена при заказе от 35 000 шт</p>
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
        <div className="head rv"><div><div className="tag"><i></i>Производство</div><h2>Собственное производство в Кыргызстане</h2><p className="lead">Мы сами выпускаем крафт-пакеты в своём цехе и работаем с клиентами напрямую, без посредников.</p></div></div>
            <div className="facts" style={{ marginTop: "0" }}>
          <div className="rv"><b>115 г/м²</b><span>плотность крафт-бумаги всех наших пакетов</span></div>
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
          <div className="step rv"><h3>Звоните или пишите</h3><p>Отдел продаж: 0507 88 99 55 — звонок или WhatsApp.</p></div>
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
          <h2 style={{ fontSize: "clamp(26px,3vw,36px)" }}>Позвоните — посчитаем ваш заказ</h2>
          <a className="ph" href={phoneHref}>0507 88 99 55</a>
          <p>Звонок или WhatsApp. Ответим по ценам, размерам, срокам и нанесению логотипа.</p>
          <div className="cta"><a className="btn b-lime" href={phoneHref}>Позвонить</a><a className="btn b-ghost" href={whatsappHref("Здравствуйте! Хочу узнать о крафт-пакетах Кыргыз Эко Пак.")} target="_blank" rel="noopener">WhatsApp</a><a className="btn b-ghost" href={instagramHref} target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>Instagram</a></div>
          <dl><dt>Компания</dt><dd>ОсОО «Кыргыз Эко Пак» (KyrgyzEcoPack)</dd><dt>Продукция</dt><dd>Крафт-пакеты</dd><dt>Страна</dt><dd>Кыргызстан</dd><dt>Телефон</dt><dd>0507 88 99 55</dd><dt>Instagram</dt><dd><a href={instagramHref} target="_blank" rel="noopener">@kyrgyzecopack</a></dd></dl>
        </div>
        <ContactForm />
      </div>
    </section>

    <section id="faq">
      <div className="wrap">
        <div className="head rv"><div><div className="tag"><i></i>Вопросы</div><h2>Частые вопросы</h2></div></div>
        <div className="faq rv">
          <details><summary>Какой минимальный заказ?</summary><p>От 300 штук. От 3 000 шт действуют оптовые цены, от 35 000 шт — цены для крупного опта.</p></details>
          <details><summary>Сколько стоит один пакет?</summary><p>От 7,5 до 10,8 сом в зависимости от вида пакета и объёма заказа. Все цены — в разделе «Цены» выше, там же можно посчитать сумму заказа.</p></details>
          <details><summary>Можно ли нанести наш логотип?</summary><p>Да, нанесение логотипа обсуждается индивидуально. Позвоните в отдел продаж по номеру 0507 88 99 55 — расскажем о возможностях и стоимости.</p></details>
          <details><summary>Работаете ли вы с крупными оптовиками на постоянной основе?</summary><p>Да, мы готовы обсудить долгосрочное сотрудничество: регулярные поставки, объёмы и условия под ваш бизнес.</p></details>
          <details><summary>Какая плотность бумаги?</summary><p>Все наши пакеты — с ручками и без ручек — изготавливаются из крафт-бумаги плотностью 115 г/м².</p></details>
          <details><summary>Как получить заказ и какие сроки?</summary><p>Сроки производства и способ получения зависят от объёма — их согласует отдел продаж при оформлении заказа.</p></details>
        </div>
      </div>
    </section>
    </main>

    <footer>
      <div className="wrap">
        <div className="fg">
          <div><a className="brand" href="#top"><img src="/assets/logo.png" alt="" /><span><b>Кыргыз Эко Пак</b><small>KyrgyzEcoPack · Экологиялык таштактар</small></span></a><p style={{ marginTop: "16px", maxWidth: "340px", fontSize: "15px" }}>ОсОО «Кыргыз Эко Пак» — производство крафт-пакетов в Кыргызстане.</p></div>
          <div><h4>Разделы</h4><ul><li><a href="#sizes">Размеры</a></li><li><a href="#prices">Цены</a></li><li><a href="#uses">Применение</a></li><li><a href="#opt">Оптовикам</a></li></ul></div>
          <div><h4>Отдел продаж</h4><ul><li><a href={phoneHref} style={{ fontSize: "20px", fontWeight: "800" }}>0507 88 99 55</a></li><li><a href={whatsappHref("Здравствуйте! Хочу узнать о крафт-пакетах Кыргыз Эко Пак.")} target="_blank" rel="noopener">WhatsApp</a></li><li><a href={instagramHref} target="_blank" rel="noopener">Instagram @kyrgyzecopack</a></li><li style={{ display: "flex", alignItems: "center", gap: "8px" }}><i className="kgf" role="img" aria-label="Флаг Кыргызстана"></i>Кыргызстан</li></ul></div>
        </div>
        <div className="legal"><span>© {new Date().getFullYear()} ОсОО «Кыргыз Эко Пак» · KyrgyzEcoPack</span><span style={{ display: "flex", alignItems: "center", gap: "8px" }}><i className="kgf" role="img" aria-label="Флаг Кыргызстана"></i>Сделано в Кыргызстане · 0507 88 99 55</span></div>
      </div>
    </footer>
  </>;
}
