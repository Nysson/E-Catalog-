'use client';

import { useEffect, useState } from 'react';

export type TelegramUser = {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
};

type WebAppUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
};

type ThemeParams = Record<string, string | undefined>;

type WebApp = {
  ready: () => void;
  expand: () => void;
  themeParams: ThemeParams;
  colorScheme: 'light' | 'dark';
  initDataUnsafe?: { user?: WebAppUser };
  MainButton: {
    setText: (text: string) => void;
    show: () => void;
    hide: () => void;
    onClick: (handler: () => void) => void;
    offClick: (handler: () => void) => void;
  };
  HapticFeedback?: { impactOccurred: (style: string) => void };
};

declare global {
  interface Window {
    Telegram?: { WebApp?: WebApp };
  }
}

/**
 * Telegram Mini App muhitiga ulanish.
 *
 * Telegram'dan tashqarida ochilganda ham sahifa ishlashda davom etadi —
 * shunchaki foydalanuvchi maʼlumoti boʻlmaydi va MainButton koʻrinmaydi.
 */
export function useTelegram() {
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [isReady, setReady] = useState(false);
  const [isTelegram, setIsTelegram] = useState(false);

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;

    if (!webApp) {
      setReady(true);
      return;
    }

    setIsTelegram(true);
    webApp.ready();
    webApp.expand();

    // Telegram mavzusidagi ranglarni sahifa oʻzgaruvchilariga koʻchiramiz —
    // ilova foydalanuvchining qorongʻi/yorugʻ rejimiga moslashadi.
    const theme = webApp.themeParams;
    const root = document.documentElement;
    const map: Array<[string, string | undefined]> = [
      ['--bg', theme.bg_color],
      ['--surface', theme.secondary_bg_color ?? theme.bg_color],
      ['--surface-alt', theme.secondary_bg_color],
      ['--ink', theme.text_color],
      ['--ink-muted', theme.hint_color],
      ['--accent', theme.button_color],
      ['--accent-deep', theme.button_color],
    ];

    for (const [variable, value] of map) {
      if (value) root.style.setProperty(variable, value);
    }

    const telegramUser = webApp.initDataUnsafe?.user;
    if (telegramUser) {
      setUser({
        id: telegramUser.id,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name,
        username: telegramUser.username,
      });
    }

    setReady(true);
  }, []);

  return { user, isReady, isTelegram };
}
