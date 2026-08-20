import 'server-only';
import { Bot, InlineKeyboard, type Context } from 'grammy';
import { serverEnv } from '@/lib/supabase/server-env';
import { searchAll } from '@/lib/search/queries';
import { getProductDetail } from '@/lib/catalog/product';
import { pickLocalized } from '@/lib/catalog/schema';
import { formatPrice } from '@/lib/utils/format';
import { routes } from '@/lib/routes';
import { absoluteUrl } from '@/lib/seo/json-ld';

/**
 * Telegram bot.
 *
 * Asosiy stsenariylar:
 *  /start        — Mini App tugmasi va asosiy menyu
 *  artikul (SKU) — mahsulot kartochkasi rasm bilan
 *  rasm          — operatorga yuboriladi, admin chatga forward qilinadi
 *  inline rejim  — @bot carrara → mahsulotlar roʻyxati
 */
let cachedBot: Bot | null = null;

export function getBot(): Bot | null {
  const token = serverEnv.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  if (cachedBot) return cachedBot;

  const bot = new Bot(token);
  registerHandlers(bot);
  cachedBot = bot;
  return bot;
}

const MINI_APP_URL = absoluteUrl(`/uz${routes.telegramApp}`);

function mainKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .webApp('🧱 Katalogni ochish', MINI_APP_URL)
    .row()
    .url('📐 m² kalkulyator', absoluteUrl(`/uz${routes.calculator}`))
    .row()
    .url('📍 Doʻkonlar', absoluteUrl(`/uz${routes.stores}`));
}

function registerHandlers(bot: Bot): void {
  bot.command('start', async (ctx) => {
    await ctx.reply(
      [
        '<b>Stroy Dom</b> — keramik plitka katalogi.',
        '',
        'Katalogni shu yerda ochishingiz mumkin. Artikul (kod) yozsangiz —',
        'oʻsha plitkani topib beraman. Rasm yuborsangiz — operatorga uzataman.',
      ].join('\n'),
      { parse_mode: 'HTML', reply_markup: mainKeyboard() },
    );
  });

  bot.command('help', async (ctx) => {
    await ctx.reply(
      [
        'Nima qila olaman:',
        '• Artikul yuboring — mahsulot kartochkasini qaytaraman',
        '• Nom yozing — mos plitkalarni topaman',
        '• Rasm yuboring — operator oʻxshashini tanlab beradi',
      ].join('\n'),
      { reply_markup: mainKeyboard() },
    );
  });

  // Rasm — operatorga uzatiladi.
  bot.on('message:photo', async (ctx) => {
    const adminChat = serverEnv.TELEGRAM_ADMIN_CHAT_ID;

    if (adminChat) {
      try {
        await ctx.api.forwardMessage(adminChat, ctx.chat.id, ctx.msg.message_id);
        const from = ctx.from;
        await ctx.api.sendMessage(
          adminChat,
          `📷 Rasm: ${from?.first_name ?? ''} ${from?.username ? `@${from.username}` : ''} (id ${from?.id ?? '—'})`,
        );
      } catch {
        // Admin chat sozlanmagan yoki bot unga qoʻshilmagan — mijozga bu koʻrinmasin.
      }
    }

    await ctx.reply(
      'Rasm operatorga yuborildi — oʻxshashini topib beramiz. Shu orada katalogni koʻrishingiz mumkin.',
      { reply_markup: mainKeyboard() },
    );
  });

  // Matn — artikul yoki nom boʻyicha qidiruv.
  bot.on('message:text', async (ctx) => {
    const query = ctx.msg.text.trim();
    if (query.startsWith('/')) return;

    const result = await searchAll(query, 5);

    if (result.products.length === 0) {
      await ctx.reply(
        'Bunday plitka topilmadi. Nomni yoki artikulni tekshirib qayta yuboring.',
        { reply_markup: mainKeyboard() },
      );
      return;
    }

    const first = result.products[0];
    if (!first) return;

    // Aniq artikul kiritilgan boʻlsa — toʻliq kartochka rasm bilan.
    const exact = result.products.find(
      (product) => product.sku.toLowerCase() === query.toLowerCase(),
    );
    const target = exact ?? first;

    await sendProductCard(ctx, target.slug);

    if (!exact && result.products.length > 1) {
      const keyboard = new InlineKeyboard();
      for (const product of result.products.slice(1, 5)) {
        keyboard
          .url(
            `${pickLocalized(product.name, 'uz')} · ${product.sku}`,
            absoluteUrl(`/uz${routes.product(product.slug)}`),
          )
          .row();
      }
      await ctx.reply('Yana mos keladiganlari:', { reply_markup: keyboard });
    }
  });

  // Inline rejim: @stroydom_bot carrara
  bot.on('inline_query', async (ctx) => {
    const query = ctx.inlineQuery.query.trim();

    if (query.length < 2) {
      await ctx.answerInlineQuery([], { cache_time: 10 });
      return;
    }

    const result = await searchAll(query, 10);

    await ctx.answerInlineQuery(
      result.products.map((product) => {
        const name = pickLocalized(product.name, 'uz');
        const url = absoluteUrl(`/uz${routes.product(product.slug)}`);
        const price =
          product.price_per_sqm !== null
            ? `${formatPrice(product.price_per_sqm, 'uz')} soʻm/m²`
            : 'Narxni soʻrang';

        return {
          type: 'article' as const,
          id: product.slug.slice(0, 64),
          title: name,
          description: `${product.sku} · ${product.size.replace('x', '×')} · ${price}`,
          thumbnail_url: product.image ? absoluteUrl(product.image) : undefined,
          input_message_content: {
            message_text: `<b>${escapeHtml(name)}</b>\nKod: ${escapeHtml(product.sku)}\n${price}\n${url}`,
            parse_mode: 'HTML' as const,
          },
          reply_markup: new InlineKeyboard().url('Batafsil', url),
        };
      }),
      { cache_time: 60 },
    );
  });
}

async function sendProductCard(ctx: Context, slug: string): Promise<void> {
  const detail = await getProductDetail(slug);
  if (!detail) return;

  const { product } = detail;
  const name = pickLocalized(product.name, 'uz');
  const url = absoluteUrl(`/uz${routes.product(slug)}`);

  const inStock = detail.stock
    .filter((row) => row.status === 'bor' || row.status === 'kam')
    .map((row) => `${pickLocalized(row.store_name, 'uz')}: ${row.qty_sqm} m²`);

  const caption = [
    `<b>${escapeHtml(name)}</b>`,
    `Kod: <code>${escapeHtml(product.sku)}</code>`,
    `Oʻlcham: ${product.size.replace('x', '×')} sm`,
    product.price_per_sqm !== null
      ? `Narx: <b>${formatPrice(product.price_per_sqm, 'uz')} soʻm/m²</b>`
      : 'Narx: soʻrov boʻyicha',
    product.sqm_per_box ? `Qutida: ${product.sqm_per_box} m²` : '',
    inStock.length > 0 ? `\nQoldiq:\n${inStock.join('\n')}` : '\nOmborda hozircha yoʻq',
  ]
    .filter(Boolean)
    .join('\n');

  const keyboard = new InlineKeyboard()
    .url('Batafsil koʻrish', url)
    .row()
    .webApp('Katalogni ochish', MINI_APP_URL);

  const image = detail.images[0];

  if (image) {
    try {
      await ctx.replyWithPhoto(absoluteUrl(image.url), {
        caption,
        parse_mode: 'HTML',
        reply_markup: keyboard,
      });
      return;
    } catch {
      // Rasm yuborilmasa (masalan SVG), matn bilan davom etamiz.
    }
  }

  await ctx.reply(caption, { parse_mode: 'HTML', reply_markup: keyboard });
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export { MINI_APP_URL };
