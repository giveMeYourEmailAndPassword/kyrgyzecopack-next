import 'server-only';

type AdminMailConfig = { key: string; from: string; origin: string };

export function adminMailConfig(): AdminMailConfig | null {
  const key = process.env.ECOPACK_RESEND_API_KEY?.trim();
  const from = process.env.ECOPACK_ADMIN_MAIL_FROM?.trim();
  const value = process.env.ECOPACK_ADMIN_ORIGIN?.trim();
  if (!key || !from || !value) return null;
  let url: URL;
  try { url = new URL(value); }
  catch { return null; }
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null;
  const loopback = process.env.NODE_ENV !== 'production' && url.protocol === 'http:' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !loopback) return null;
  return { key, from, origin: url.origin };
}

const templates = {
  verify: {
    path: '/admin/account/verify',
    subject: 'Подтверждение почты администратора',
    text: 'Подтвердите почту администратора сайта «Кыргыз Эко Пак» по ссылке (действует 24 часа):',
  },
  reset: {
    path: '/admin/recovery/reset',
    subject: 'Восстановление пароля администратора',
    text: 'Задайте новый пароль администратора сайта «Кыргыз Эко Пак» по одноразовой ссылке (действует 30 минут):',
  },
};

export async function sendAdminLink(config: AdminMailConfig, purpose: keyof typeof templates, to: string, token: string) {
  const template = templates[purpose];
  const url = new URL(template.path, config.origin);
  url.searchParams.set('token', token);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: config.from, to: [to], subject: template.subject,
      text: `${template.text}\n\n${url}\n\nЕсли вы не запрашивали это письмо, просто проигнорируйте его.` }),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
  await response.body?.cancel();
  if (!response.ok) throw new Error(`Сервис почты ответил HTTP ${response.status}.`);
}
