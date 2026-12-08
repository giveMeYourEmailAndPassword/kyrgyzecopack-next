export type FieldKind = 'text' | 'long' | 'phone' | 'instagram';
export type Field = { key: string; label: string; initial: string; kind: FieldKind };
export type ContentGroup = { id: string; title: string; fields: Field[] };
const field = (key: string, label: string, initial: string, kind: FieldKind = 'text'): Field => ({key, label, initial, kind});
const sections = [
  [
    "sizes",
    "Ассортимент",
    "Виды и размеры пакетов",
    "Выберите пакет, чтобы увидеть его характеристики. Размеры указаны в миллиметрах."
  ],
  [
    "prices",
    "Цены",
    "Чем больше партия — тем ниже цена",
    "В розницу от 300 шт, оптом от 3 000 шт. Нанесение логотипа обсуждается индивидуально."
  ],
  [
    "uses",
    "Применение",
    "Для чего подходят наши пакеты",
    "Один крафт-пакет — разные задачи. Вот как его используют кафе, магазины и сервисы доставки."
  ],
  [
    "real",
    "Производство",
    "Собственное производство в Кыргызстане",
    "Мы сами выпускаем крафт-пакеты в своём цехе и работаем с клиентами напрямую, без посредников."
  ]
];
export const defaultFaq = [
  [
    "Какой минимальный заказ?",
    "От 300 штук. От 3 000 шт действуют оптовые цены."
  ],
  [
    "Сколько стоит один пакет?",
    "От {minPrice} до {maxPrice} сом в зависимости от вида пакета и объёма заказа. Все цены — в разделе «Цены» выше, там же можно посчитать сумму заказа."
  ],
  [
    "Можно ли нанести наш логотип?",
    "Да, нанесение логотипа обсуждается индивидуально. Позвоните в отдел продаж по номеру {phone} — расскажем о возможностях и стоимости."
  ],
  [
    "Работаете ли вы с крупными оптовиками на постоянной основе?",
    "Да, мы готовы обсудить долгосрочное сотрудничество: регулярные поставки, объёмы и условия под ваш бизнес."
  ],
  [
    "Какая плотность бумаги?",
    "{density}"
  ],
  [
    "Как получить заказ и какие сроки?",
    "Сроки производства и способ получения зависят от объёма — их согласует отдел продаж при оформлении заказа."
  ]
];
export const groups: ContentGroup[] = [
  {id:'hero',title:'Первый экран',fields:[field('hero.title','Заголовок','Крафт‑пакеты'),field('hero.accent','Выделенная часть','от производителя'),field('hero.description','Описание','Собственный цех в Кыргызстане. Розница, опт и долгосрочные поставки для крупного бизнеса.','long')]},
  {id:'contacts',title:'Отдел продаж',fields:[field('sales.phone','Телефон и WhatsApp (с кодом страны)','996507889955','phone'),field('sales.instagram','Имя в Instagram','kyrgyzecopack','instagram'),field('sales.title','Заголовок','Позвоните — посчитаем ваш заказ'),field('sales.text','Описание','Звонок или WhatsApp. Ответим по ценам, размерам, срокам и нанесению логотипа.','long')]},
  {id:'sections',title:'Разделы главной',fields:sections.flatMap(([id,label,title,lead]) => [field(id+'.title',label+' — заголовок',title),field(id+'.lead',label+' — описание',lead,'long')])},
  {id:'faq',title:'Частые вопросы',fields:defaultFaq.flatMap(([q,a],i)=>[field('faq.'+i+'.q','Вопрос '+(i+1),q),field('faq.'+i+'.a','Ответ '+(i+1),a,'long')])},
];
export const initialFields: Record<string,string> = Object.fromEntries(groups.flatMap(g => g.fields.map(f=>[f.key,f.initial])));
