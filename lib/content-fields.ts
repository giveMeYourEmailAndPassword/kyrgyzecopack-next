import { products } from './catalog';

export type FieldKind = 'text' | 'long' | 'price' | 'phone' | 'instagram' | 'image';
export type Field = { key: string; label: string; initial: string; kind: FieldKind };
export type ContentGroup = { id: string; title: string; fields: Field[] };
const field = (key: string, label: string, initial: string, kind: FieldKind = 'text'): Field => ({key, label, initial, kind});
export const photoGroups = ['handles', 'plain'] as const;
export const photoAngles = ['overview', 'front', 'side', 'detail'] as const;
const sections = [
  [
    "sizes",
    "Ассортимент",
    "Четыре вида пакетов",
    "Выберите пакет: модель покажет его настоящие пропорции. Размеры указаны в миллиметрах."
  ],
  [
    "prices",
    "Цены",
    "Чем больше партия — тем ниже цена",
    "Три уровня цен в зависимости от объёма заказа. Нанесение логотипа обсуждается индивидуально."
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
    "От 300 штук. От 3 000 шт действуют оптовые цены, от 35 000 шт — цены для крупного опта."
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
    "Все наши пакеты — с ручками и без ручек — изготавливаются из крафт-бумаги плотностью 115 г/м²."
  ],
  [
    "Как получить заказ и какие сроки?",
    "Сроки производства и способ получения зависят от объёма — их согласует отдел продаж при оформлении заказа."
  ]
];
export const groups: ContentGroup[] = [
  {id:'hero',title:'Первый экран',fields:[field('hero.title','Заголовок','Крафт‑пакеты'),field('hero.accent','Выделенная часть','от производителя'),field('hero.description','Описание',"Собственный цех в Кыргызстане. Пакеты с кручёными ручками и без ручек из крафт-бумаги плотностью 115 г/м². Розница, опт и долгосрочные поставки для крупного бизнеса.",'long')]},
  {id:'contacts',title:'Отдел продаж',fields:[field('sales.phone','Телефон и WhatsApp (с кодом страны)','996507889955','phone'),field('sales.instagram','Имя в Instagram','kyrgyzecopack','instagram'),field('sales.title','Заголовок','Позвоните — посчитаем ваш заказ'),field('sales.text','Описание','Звонок или WhatsApp. Ответим по ценам, размерам, срокам и нанесению логотипа.','long')]},
  {id:'sections',title:'Разделы главной',fields:sections.flatMap(([id,label,title,lead]) => [field(id+'.title',label+' — заголовок',title),field(id+'.lead',label+' — описание',lead,'long')])},
  ...products.map(p => ({id:p.id,title:'Каталог · '+p.name,fields:[field(p.id+'.name','Название',p.name),field(p.id+'.short','Краткое название в прайсе',p.shortName),field(p.id+'.description','Материал и особенности',p.description,'long'),field(p.id+'.use','Подходит для',p.use,'long'),...p.prices.map((price,i)=>field(p.id+'.price'+i,['Розница','Опт','Крупный опт'][i]+' (сом/шт)',String(price),'price'))]})),
  ...photoGroups.map(group=>({id:'photo-'+group,title:'Фото · '+(group==='handles'?'с ручками':'без ручек'),fields:photoAngles.flatMap((angle,i)=>[field(group+'.'+angle+'.src','Фотография '+(i+1)+' — URL','/assets/'+group+'-'+angle+'.jpg','image'),field(group+'.'+angle+'.label','Подпись '+(i+1),['Общий вид','Спереди','Сбоку',group==='handles'?'Кручёные ручки':'Край пакета'][i])])})),
  {id:'faq',title:'Частые вопросы',fields:defaultFaq.flatMap(([q,a],i)=>[field('faq.'+i+'.q','Вопрос '+(i+1),q),field('faq.'+i+'.a','Ответ '+(i+1),a,'long')])},
];
export const initialFields: Record<string,string> = Object.fromEntries(groups.flatMap(g => g.fields.map(f=>[f.key,f.initial])));
