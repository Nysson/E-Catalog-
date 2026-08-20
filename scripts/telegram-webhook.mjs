#!/usr/bin/env node
/**
 * Telegram webhook manzilini oʻrnatadi yoki oʻchiradi.
 *
 *   node scripts/telegram-webhook.mjs set    # .env.local dagi qiymatlar bilan
 *   node scripts/telegram-webhook.mjs delete
 *   node scripts/telegram-webhook.mjs info
 *
 * Talab: TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, NEXT_PUBLIC_SITE_URL.
 */
import { readFileSync, existsSync } from 'node:fs';

const envFile = new URL('../.env.local', import.meta.url);

if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
}

const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const command = process.argv[2] ?? 'info';

if (!token) {
  console.error('TELEGRAM_BOT_TOKEN topilmadi (.env.local ni tekshiring).');
  process.exit(1);
}

const api = (method, body) =>
  fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  }).then((response) => response.json());

if (command === 'set') {
  if (!secret || secret.length < 16) {
    console.error('TELEGRAM_WEBHOOK_SECRET kamida 16 belgi boʻlishi kerak.');
    process.exit(1);
  }
  if (!siteUrl || siteUrl.startsWith('http://localhost')) {
    console.error('NEXT_PUBLIC_SITE_URL ommaviy https manzil boʻlishi kerak.');
    process.exit(1);
  }

  const url = `${siteUrl.replace(/\/$/, '')}/api/telegram/webhook`;
  const result = await api('setWebhook', {
    url,
    secret_token: secret,
    allowed_updates: ['message', 'inline_query', 'callback_query'],
    drop_pending_updates: true,
  });

  console.log(result.ok ? `✓ Webhook oʻrnatildi: ${url}` : `✗ ${result.description}`);
} else if (command === 'delete') {
  const result = await api('deleteWebhook', { drop_pending_updates: true });
  console.log(result.ok ? '✓ Webhook oʻchirildi' : `✗ ${result.description}`);
} else {
  const result = await api('getWebhookInfo');
  console.log(JSON.stringify(result.result ?? result, null, 2));
}
