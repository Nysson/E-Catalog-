import { webhookCallback } from 'grammy';
import { getBot } from '@/lib/telegram/bot';
import { serverEnv } from '@/lib/supabase/server-env';

export const dynamic = 'force-dynamic';

/**
 * Telegram webhook.
 *
 * Har bir soʻrov `X-Telegram-Bot-Api-Secret-Token` sarlavhasi boʻyicha
 * tekshiriladi — bu manzil ochiq boʻlgani uchun yagona himoya shu.
 * Secret sozlanmagan boʻlsa, webhook umuman qabul qilinmaydi: himoyasiz
 * ishlagandan koʻra ishlamagani xavfsizroq.
 */
export async function POST(request: Request): Promise<Response> {
  const bot = getBot();
  const secret = serverEnv.TELEGRAM_WEBHOOK_SECRET;

  if (!bot || !secret) {
    return new Response('Telegram sozlanmagan', { status: 503 });
  }

  if (request.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    return new Response('Ruxsat yoʻq', { status: 401 });
  }

  try {
    return await webhookCallback(bot, 'std/http')(request);
  } catch (error) {
    console.error('Telegram webhook xatosi:', error);
    // Telegram 200 olmasa, xabarni qayta-qayta yuboradi — shuning uchun 200.
    return new Response('ok', { status: 200 });
  }
}
