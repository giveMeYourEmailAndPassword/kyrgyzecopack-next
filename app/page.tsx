import type { ReactNode } from 'react';
import { HeroBags, ProductConfigurator } from '../components/bag-models';
import { OrderCalculator, ContactForm } from '../components/order';
import { ProductGallery } from '../components/gallery';
import { Brand, ContactIcon, SiteHeader } from '../components/site-header';
import { formatNumber, instagramHref, phoneHref, phoneLabel, products, tiers, whatsappHref } from '../lib/catalog';

const salesChat = whatsappHref('Здравствуйте! Хочу узнать о крафт-пакетах Кыргыз Эко Пак.');
const wholesaleChat = whatsappHref('Здравствуйте! Интересуют регулярные поставки крафт-пакетов.');
const limeAction = 'action bg-leaf text-forest hover:bg-[#c4e97c]';
const lightAction = 'action border border-white/30 bg-white/8 text-white hover:bg-white/15';
const sectionHeading = 'section-title mt-4';

function Label({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-bold ${dark ? 'bg-leaf/15 text-[#c8ec7c]' : 'bg-[#edf5e2] text-[#1d5d3b]'}`}>
    <span aria-hidden="true" className="size-1.5 rounded-full bg-leaf ring-[3px] ring-leaf/25" />{children}
  </span>;
}

function SectionIntro({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return <div className="mb-9 sm:mb-12">
    <Label>{label}</Label><h2 className={sectionHeading}>{title}</h2>
    {children && <p className="mt-3 max-w-[650px] text-lg text-quiet">{children}</p>}
  </div>;
}

const highlights = [['от 7,5 сом', 'за пакет'], ['от 300 шт', 'минимальный заказ'], ['115 г/м²', 'плотность бумаги']];
const useCases = [
  { title: 'Кафе и фастфуд', text: 'Бургеры, комбо и заказы навынос.', size: 'Маленький без ручек', color: '#da7547', path: 'M12 25h48m-43-4c2-16 37-16 40 0M16 30h40l-5 8H21l-5-8Z' },
  { title: 'Пекарни', text: 'Багеты, лепёшки и свежая выпечка.', size: 'Средний', color: '#c98038', path: 'M16 39 31 9c5-10 16-5 12 4L30 39m9 0L48 6c3-9 14-6 11 3l-9 30M25 23l9 3m-5-13 9 3m8 5 8 2' },
  { title: 'Кофейни', text: 'Кофе с собой, десерты и зерно.', size: 'Маленький', color: '#7d5140', path: 'M14 13h44m-39 0 4 26h26l4-26M20 9h32M20 24h32' },
  { title: 'Магазины одежды', text: 'Одежда, обувь и аксессуары.', size: 'Средний или большой', color: '#496fa6', path: 'M25 10 10 19l7 10 8-5v15h22V24l8 5 7-10-15-9c-4 7-18 7-22 0Z' },
  { title: 'Цветы и подарки', text: 'Небольшие букеты и подарочные наборы.', size: 'Большой', color: '#d46189', path: 'M35 38V15m0 12-14-8m14 3 14-8M21 11a4 4 0 1 0 0 8 4 4 0 1 0 0-8Zm14-7a5 5 0 1 0 0 10 5 5 0 1 0 0-10Zm14 2a4 4 0 1 0 0 8 4 4 0 1 0 0-8Z' },
  { title: 'Продуктовые магазины', text: 'Овощи, фрукты, зелень и бакалея.', size: 'Большой', color: '#6b9d42', path: 'M13 25c2-8 14-8 19-2 5-6 17-7 21 1 5 10-4 18-10 17l-11-3-10 3c-5 1-13-7-9-16Zm19-4c-1-9 5-13 12-13' },
  { title: 'Косметика и аптеки', text: 'Небольшие покупки в аккуратной упаковке.', size: 'Маленький', color: '#729849', path: 'M34 11V4h14m-8 7V4m-9 7h12l5 8v21H26V19l5-8ZM27 24h20' },
  { title: 'Доставка и маркетплейсы', text: 'Онлайн-заказы и курьерская доставка.', size: 'Средний или большой', color: '#2d6547', path: 'M13 15h46v24H13Zm23 0v24M19 15c-8-9 6-16 17 0 11-16 25-9 17 0M13 23h46' },
];
const production = [
  ['115 г/м²', 'Плотность крафт-бумаги всех наших пакетов'], ['Свой цех', 'Производим сами, а не перепродаём импорт'],
  ['Эко', 'Бумажные пакеты можно сдавать на переработку'], ['Кыргызстан', 'Местное производство без ожидания импортных поставок'],
];
const steps = [
  ['Звоните или пишите', `Отдел продаж: ${phoneLabel} — звонок или WhatsApp.`],
  ['Выбираете пакет', 'Помогаем подобрать размер и количество под вашу задачу.'],
  ['Согласуем условия', 'Фиксируем цену по объёму, сроки и, при необходимости, логотип.'],
  ['Получаете заказ', 'Готовую партию передаём упакованной в коробки.'],
];
const questions = [
  ['Какой минимальный заказ?', 'От 300 штук. От 3 000 штук действуют оптовые цены, а от 35 000 штук — цены крупного опта.'],
  ['Сколько стоит один пакет?', 'От 7,5 до 10,8 сом. Цена зависит от вида пакета и количества. Точную сумму можно посмотреть в калькуляторе выше.'],
  ['Можно ли нанести наш логотип?', `Да, нанесение обсуждается индивидуально. Позвоните в отдел продаж по номеру ${phoneLabel}, чтобы уточнить возможности и стоимость.`],
  ['Работаете ли вы с крупными оптовиками на постоянной основе?', 'Да. Обсудим график поставок, объёмы и условия под ваш бизнес.'],
  ['Какая плотность бумаги?', 'Все пакеты, с ручками и без, изготовлены из крафт-бумаги плотностью 115 г/м².'],
  ['Как получить заказ и какие сроки?', 'Сроки производства и способ получения зависят от объёма. Их определит отдел продаж при оформлении заказа.'],
];

export default function Home() {
  return <>
    <SiteHeader />
    <main id="top">
      <section className="overflow-hidden bg-[radial-gradient(ellipse_at_76%_34%,#1b5839_0%,#0c3220_57%,#081f15_100%)] pt-25 text-white min-[901px]:pt-35" aria-labelledby="main-heading">
        <div className="shell grid items-center gap-7 min-[901px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="relative z-10 min-w-0 pb-0 min-[901px]:pb-14">
            <span className="inline-flex items-center gap-2 rounded-full bg-leaf/15 px-3.5 py-2 text-sm font-semibold text-[#c8ec7c]">
              <img src="/assets/kyrgyzstan.png" alt="" width="27" height="16" className="h-4 w-[27px] shrink-0 rounded-sm object-cover" />ОсОО «Кыргыз Эко Пак» · Кыргызстан
            </span>
            <h1 id="main-heading" className="mt-5 text-[clamp(32px,4.5vw,58px)] leading-[1.04] text-wrap">Крафт-пакеты <span className="text-leaf">от производителя</span></h1>
            <p className="mt-6 max-w-[530px] text-[clamp(16.5px,1.5vw,19px)] text-[#c4d6ca]">Собственный цех в Кыргызстане. Пакеты с кручёными ручками и без ручек из крафт-бумаги плотностью 115 г/м². Розница, опт и долгосрочные поставки для крупного бизнеса.</p>
            <div className="mt-7 flex flex-wrap gap-3 max-[560px]:*:grow"><a href="#prices" className={limeAction}>Рассчитать стоимость</a><a href={phoneHref} className={lightAction}>{phoneLabel}</a></div>
            <dl className="mt-8 grid max-w-136 grid-cols-3 gap-2 sm:mt-11 sm:gap-3">
              {highlights.map(([value, label]) => <div key={label} className="min-w-0 rounded-2xl border border-white/12 bg-white/5 px-2.5 py-3 sm:p-4">
                <dt className="font-heading text-[clamp(13px,3.7vw,24px)] leading-tight font-semibold">{value}</dt><dd className="mt-1.5 text-xs text-[#a9bfae] sm:text-sm">{label}</dd>
              </div>)}
            </dl>
          </div>
          <HeroBags />
        </div>
      </section>
      <div aria-hidden="true" className="overflow-hidden bg-leaf px-[5vw] py-4 text-forest">
        <div className="mx-auto flex w-max items-center gap-7 font-heading text-[clamp(14px,1.5vw,18px)] font-semibold">
          {['Сделано в Кыргызстане', 'Крафт-бумага 115 г/м²', 'От 300 штук', 'Пакеты с логотипом', 'Поставки напрямую с производства'].map((item) => <span key={item} className="flex items-center gap-7 after:size-2 after:rounded-full after:bg-forest">{item}</span>)}
        </div>
      </div>

      <section id="sizes" className="section-pad shell">
        <SectionIntro label="Ассортимент" title="Четыре вида пакетов">Выберите пакет: модель покажет его настоящие пропорции. Размеры указаны в миллиметрах.</SectionIntro>
        <ProductConfigurator />
      </section>

      <section id="photos" className="section-pad bg-sand"><div className="shell">
        <SectionIntro label="Фото пакетов" title="Пакеты крупным планом">Плотная крафт-бумага 115 г/м², аккуратные сгибы и устойчивое прямоугольное дно. Нажмите на фото, чтобы увеличить.</SectionIntro>
        <ProductGallery />
      </div></section>

      <section id="prices" className="section-pad shell">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <SectionIntro label="Цены за 1 пакет" title="Чем больше партия — тем ниже цена">Три уровня цен в зависимости от объёма заказа. Нанесение логотипа обсуждается индивидуально.</SectionIntro>
          <a className="action mb-8 border border-forest text-forest hover:bg-sand" href={phoneHref}>Уточнить: {phoneLabel}</a>
        </div>
        <div className="mb-9 grid gap-4 min-[901px]:grid-cols-3">
          {tiers.map(({ name, range }, i) => <article key={name} className={`relative rounded-3xl border p-5 sm:p-7 ${i === 2 ? 'border-forest bg-forest text-white' : 'border-line bg-sand'}`}>
            {i === 2 && <span className="mb-2 inline-block rounded-full bg-leaf px-2.5 py-0.5 text-xs font-bold text-forest">Лучшая цена</span>}
            <h3 className="text-[clamp(21px,3vw,27px)]">{name}</h3><p className={`mb-3 mt-1 ${i === 2 ? 'text-white/75' : 'text-quiet'}`}>{range}</p>
            <dl className="divide-y divide-current/12">
              {products.map((product) => <div key={product.id} className="flex items-center justify-between gap-2 py-2.5"><dt>{product.shortName}</dt><dd className={`shrink-0 font-bold ${i === 2 ? 'text-leaf' : 'text-forest'}`}>{formatNumber(product.prices[i], 1)} сом</dd></div>)}
            </dl>
          </article>)}
        </div>
        <OrderCalculator />
      </section>

      <section id="uses" className="section-pad bg-sand"><div className="shell">
        <SectionIntro label="Применение" title="Для чего подходят наши пакеты">Один крафт-пакет — разные задачи. Вот как его используют кафе, магазины и сервисы доставки.</SectionIntro>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {useCases.map(({ title, text, size, color, path }, index) => <article key={title} className="min-w-0 rounded-[22px] bg-white p-3.5 sm:p-5">
            <svg aria-hidden="true" className="mx-auto mb-3 h-auto w-full max-w-46" viewBox="0 0 160 128" fill="none">
              <ellipse cx="80" cy="118" rx="55" ry="5" fill="#dfd8c9" />
              <path d="M30 51 52 43h77l-18 8v64l18-11V43l-18 8H30Z" fill="#aa7949" />
              <path d={path} transform="translate(40 12)" stroke={color} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
              <path d="M29 51h82v64H29Z" fill="#d5a975" /><path d="M29 101h82m11-55v62" stroke="#ad8051" />
              {index !== 0 && <path d="M52 56V41a18 18 0 1 1 36 0v15" stroke="#9b7147" strokeWidth="4" strokeLinecap="round" />}
            </svg>
            <h3 className="text-base [overflow-wrap:anywhere] sm:text-lg">{title}</h3><p className="mt-2 text-sm text-quiet">{text}</p><p className="mt-2 text-sm font-bold text-forest">Подойдёт: {size}</p>
          </article>)}
        </div>
      </div></section>

      <section id="opt" className="section-pad bg-[radial-gradient(ellipse_at_75%_55%,#1c5336,#0c3220_65%)] text-white"><div className="shell grid items-center gap-8 min-[901px]:grid-cols-2">
        <div><Label dark>Крупным оптовикам</Label><h2 className={sectionHeading}>Готовы к долгосрочному сотрудничеству</h2>
          <p className="mt-4 max-w-[540px] text-lg text-[#c4d6ca]">Работаете с большими объёмами? Мы как производитель готовы обсудить с вами постоянные поставки и условия, которые подойдут вашему бизнесу.</p>
          <div className="mt-6 flex flex-wrap gap-3"><a href={phoneHref} className={limeAction}>Обсудить: {phoneLabel}</a><a href={wholesaleChat} target="_blank" rel="noreferrer" className={lightAction}>Написать в WhatsApp</a></div>
        </div>
        <div className="rounded-[28px] border border-white/15 bg-white/6 p-6 sm:p-8">
          <p className="font-heading text-[clamp(34px,5vw,60px)] leading-tight font-semibold text-leaf">7,5 сом <small className="text-lg font-medium text-white">за пакет</small></p>
          <p className="mt-1 text-white/75">Минимальная цена при заказе от 35 000 шт</p>
          <ul className="mt-4 divide-y divide-white/15 text-white/80">
            {[['Регулярные поставки', 'График и объёмы обсуждаем под ваш спрос'], ['Пакеты с вашим логотипом', 'Нанесение обсуждается индивидуально'], ['Напрямую с производства', 'Без посредников — общаетесь с цехом']].map(([title, text]) => <li key={title} className="py-2.5"><b className="block text-white">{title}</b>{text}</li>)}
          </ul>
        </div>
      </div></section>

      <section id="real" className="section-pad shell">
        <SectionIntro label="Производство" title="Собственное производство в Кыргызстане">Мы сами выпускаем крафт-пакеты в своём цехе и работаем с клиентами напрямую, без посредников.</SectionIntro>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {production.map(([title, text]) => <article key={title} className="min-w-0 rounded-[20px] border border-line p-3.5 sm:p-5"><h3 className="text-[clamp(17px,2.2vw,22px)] text-forest [overflow-wrap:anywhere]">{title}</h3><p className="mt-2 text-sm text-quiet">{text}</p></article>)}
        </div>
      </section>

      <section className="section-pad bg-sand"><div className="shell">
        <SectionIntro label="Как заказать" title="Четыре шага до готовой партии" />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text], i) => <li key={title} className="rounded-[22px] bg-white p-6"><span aria-hidden="true" className="mb-4 inline-grid size-11 place-items-center rounded-[14px] bg-forest font-heading font-semibold text-leaf">{i + 1}</span><h3 className="text-lg">{title}</h3><p className="mt-2 text-sm text-quiet">{text}</p></li>)}
        </ol>
      </div></section>

      <section id="contacts" aria-labelledby="contacts-heading" className="section-pad bg-sand"><div className="shell grid gap-6 min-[901px]:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] min-[901px]:gap-12">
        <article className="flex min-w-0 flex-col rounded-[28px] bg-forest p-6 text-white sm:p-9">
          <Label dark>Отдел продаж</Label><h2 id="contacts-heading" className="mt-4 max-w-[320px] text-[clamp(28px,3.25vw,36px)]">Позвоните — посчитаем ваш заказ</h2>
          <a className="my-6 font-heading text-[clamp(24px,6.6vw,44px)] leading-tight font-semibold whitespace-nowrap text-leaf" href={phoneHref}>{phoneLabel}</a>
          <p className="text-[#c4d6ca]">Звонок или WhatsApp. Ответим по ценам, размерам, срокам и нанесению логотипа.</p>
          <div className="mb-4 mt-5 flex flex-wrap gap-3"><a className={limeAction} href={phoneHref}>Позвонить</a><a className={lightAction} href={salesChat} target="_blank" rel="noreferrer">WhatsApp</a><a className={lightAction} href={instagramHref} target="_blank" rel="noreferrer"><ContactIcon name="instagram" />Instagram</a></div>
          <dl className="mt-auto grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 border-t border-white/15 pt-4 text-sm sm:gap-x-6">
            <dt className="text-white/65">Компания</dt><dd>ОсОО «Кыргыз Эко Пак» (KyrgyzEcoPack)</dd><dt className="text-white/65">Продукция</dt><dd>Крафт-пакеты</dd><dt className="text-white/65">Страна</dt><dd>Кыргызстан</dd><dt className="text-white/65">Телефон</dt><dd><a href={phoneHref}>{phoneLabel}</a></dd><dt className="text-white/65">Instagram</dt><dd><a href={instagramHref} target="_blank" rel="noreferrer">@kyrgyzecopack</a></dd>
          </dl>
        </article>
        <ContactForm />
      </div></section>

      <section id="faq" className="section-pad shell">
        <SectionIntro label="Вопросы" title="Частые вопросы" />
        <div className="max-w-[820px] space-y-3">
          {questions.map(([question, answer]) => <details className="group rounded-2xl border border-line bg-white" key={question}><summary className="flex items-center justify-between gap-4 px-5 py-4 font-bold [&::-webkit-details-marker]:hidden"><span>{question}</span><span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-sand text-lg text-forest group-open:rotate-45">+</span></summary><p className="px-5 pb-4 text-quiet">{answer}</p></details>)}
        </div>
      </section>
    </main>
    <footer className="bg-[#092719] pb-24 pt-12 text-white/80 min-[701px]:pb-8"><div className="shell">
      <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="text-white"><Brand /><p className="mt-4 max-w-[350px] text-sm text-white/70">ОсОО «Кыргыз Эко Пак» — производство крафт-пакетов в Кыргызстане.</p></div>
        <div><b className="text-white">Разделы</b><ul className="mt-2 space-y-1.5 text-sm"><li><a href="#sizes">Размеры пакетов</a></li><li><a href="#prices">Цены и калькулятор</a></li><li><a href="#opt">Крупным оптовикам</a></li><li><a href="#faq">Частые вопросы</a></li></ul></div>
        <div><b className="text-white">Отдел продаж</b><ul className="mt-2 space-y-1.5 text-sm"><li><a href={phoneHref} className="text-lg font-bold text-white">{phoneLabel}</a></li><li><a href={salesChat} target="_blank" rel="noreferrer">WhatsApp</a></li><li><a href={instagramHref} target="_blank" rel="noreferrer">Instagram @kyrgyzecopack</a></li></ul></div>
      </div>
      <p className="mt-9 border-t border-white/15 pt-5 text-sm">© {new Date().getFullYear()} Кыргыз Эко Пак. Кыргызстан.</p>
    </div></footer>
  </>;
}
