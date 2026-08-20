'use client';

import { useEffect, useRef } from 'react';

/**
 * Koʻrishlar hisoblagichi. Server komponentda hisoblash sahifani dinamik
 * qilib qoʻyardi (ISR buzilardi), shuning uchun mijoz tarafdan bir marta
 * yuboriladi.
 */
export function ViewTracker({ slug }: { slug: string }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;

    const controller = new AbortController();
    void fetch('/api/mahsulot/korish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
      signal: controller.signal,
      keepalive: true,
    }).catch(() => {
      // Hisoblagich yangilanmasa ham sahifa ishlashda davom etadi.
    });

    return () => controller.abort();
  }, [slug]);

  return null;
}
