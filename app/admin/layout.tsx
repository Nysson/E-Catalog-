import type { Metadata } from 'next';
import { inter, manrope } from '@/lib/fonts';
import { TooltipProvider } from '@/components/ui/tooltip';
import { adminText } from '@/lib/admin/strings';
import '../globals.css';

export const metadata: Metadata = {
  title: {
    default: adminText.brand,
    template: `%s — ${adminText.brand}`,
  },
  // Boshqaruv paneli hech qachon indekslanmasin.
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Admin panelning oʻz root layout'i: til prefiksi, ommaviy header va footer
 * bu yerda kerak emas. Auth tekshiruvi har bir sahifada `requireStaff()` /
 * `requireAdmin()` orqali bajariladi — layout'da emas, chunki kirish sahifasi
 * ham shu layout ichida.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz-UZ" className={`${inter.variable} ${manrope.variable}`}>
      <body className="bg-bg text-ink min-h-dvh antialiased">
        <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
      </body>
    </html>
  );
}
