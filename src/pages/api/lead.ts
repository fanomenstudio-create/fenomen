import type { NextApiRequest, NextApiResponse } from 'next';
import { getCloudflareContext } from '@opennextjs/cloudflare';

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getIp(req: NextApiRequest) {
  const cf = req.headers['cf-connecting-ip'];
  if (typeof cf === 'string' && cf) return cf;
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff) return xff.split(',')[0].trim();
  return 'unknown';
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { name, phone, car, service } = req.body ?? {};

    if ([name, phone, car, service].some((f) => typeof f !== 'string' || !f.trim())) {
      return res
        .status(400)
        .json({ error: 'Заповніть усі обов’язкові поля заявки.' });
    }

    const digits = phone.replace(/\D/g, '');
    if (!/^(380\d{9}|0\d{9})$/.test(digits)) {
      return res.status(400).json({ error: 'Некоректний номер телефону.' });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      console.error('Telegram env variables are missing');
      return res
        .status(500)
        .json({ error: 'Не налаштовані змінні Telegram на сервері.' });
    }

    // --- Ліміт: 1 заявка за 5 хвилин з одного IP ---
    const { env } = getCloudflareContext();
    const limitKey = `lead:${getIp(req)}`;

    if (await env.RATE_LIMIT.get(limitKey)) {
      return res.status(429).json({
        error: 'Заявку вже надіслано. Спробуйте ще раз через 5 хвилин.',
      });
    }

    const text = [
      '🚗 <b>Нова заявка з сайту Detailing</b>',
      '',
      `👤 <b>Ім’я:</b> ${escapeHtml(name.trim().slice(0, 100))}`,
      `📞 <b>Телефон:</b> ${escapeHtml(phone.trim().slice(0, 25))}`,
      `🚘 <b>Авто:</b> ${escapeHtml(car.trim().slice(0, 100))}`,
      `🛠 <b>Послуга:</b> ${escapeHtml(service.trim().slice(0, 100))}`,
    ].join('\n');

    const tgResponse = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
      },
    );

    if (!tgResponse.ok) {
      console.error('Telegram error:', await tgResponse.text());
      return res
        .status(502)
        .json({ error: 'Не вдалося відправити повідомлення в Telegram.' });
    }

    // Запам'ятовуємо IP на 5 хвилин (300 секунд) лише після успіху
    await env.RATE_LIMIT.put(limitKey, '1', { expirationTtl: 300 });

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Lead handler error:', error);
    return res.status(500).json({ error: 'Внутрішня помилка сервера.' });
  }
}