import styles from '../admin.module.css';

const messages = {
  saved: 'Изменения сохранены.', deleted: 'Товар удалён.', assigned: 'Фото прикреплено к товару.',
  invalid: 'Проверьте поля формы и повторите попытку.', prices: 'Оптовая цена не может быть выше розничной.',
  conflict: 'Товар уже изменился. Проверьте текущую версию и повторите действие.',
  'photo-required': 'Товар без 3D-модели должен иметь фото. Сначала загрузите другое фото или скройте товар.',
  image: 'Не удалось загрузить фото. Выберите файл JPG, PNG или WebP до 3 МБ.',
  missing: 'Товар или фото больше недоступны. Проверьте текущий каталог.',
};

export function ProductNotice({ status }: { status?: string }) {
  if (!status || !Object.hasOwn(messages, status)) return null;
  const ok = status === 'saved' || status === 'deleted' || status === 'assigned';
  return <p role={ok ? 'status' : 'alert'} className={ok ? styles.success : styles.error}>{messages[status as keyof typeof messages]}</p>;
}
