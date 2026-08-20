import 'server-only';
import { serverEnv } from '@/lib/supabase/server-env';

type LeadNotification = {
  name: string;
  phone: string;
  message?: string;
  productSlug?: string;
  source: string;
  locale: string;
};

/**
 * Yangi ariza haqida admin chatiga xabar.
 * Bot tokeni yoki chat ID sozlanmagan boʻlsa — jimgina hech narsa qilmaydi:
 * Telegram ishlamayotgani ariza qabul qilinishiga toʻsqinlik qilmasligi kerak.
 */
export async function notifyNewLead(lead: LeadNotification): Promise<void> {
  const token = serverEnv.TELEGRAM_BOT_TOKEN;
  const chatId = serverEnv.TELEGRAM_ADMIN_CHAT_ID;

  if (!token || !chatId) return;

  const lines = [
    '🧾 <b>Yangi ariza</b>',
    `👤 ${escapeHtml(lead.name)}`,
    `📞 ${escapeHtml(lead.phone)}`,
    lead.productSlug ? `🧱 ${escapeHtml(lead.productSlug)}` : '',
    lead.message ? `💬 ${escapeHtml(lead.message)}` : '',
    `🌐 ${lead.source} · ${lead.locale}`,
  ].filter(Boolean);

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
  } catch (error) {
    // Xabar yuborilmasa ham ariza bazada saqlangan — bu kritik xato emas.
    console.error('Telegram xabari yuborilmadi:', error);
  }
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
