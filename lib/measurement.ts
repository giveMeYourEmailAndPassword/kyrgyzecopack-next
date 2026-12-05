export const placements = ['wholesale','contacts','footer','mobile','calculator','order','retry'] as const;
export type Placement = typeof placements[number];
export const placementLabels: Record<Placement,string> = { wholesale:'Оптовикам', contacts:'Блок контактов', footer:'Подвал', mobile:'Мобильная панель', calculator:'Калькулятор', order:'Форма заявки', retry:'Повтор из формы' };
