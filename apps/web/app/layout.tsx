import type { Metadata } from 'next';
import { Sora, Inter } from 'next/font/google';
import Link from 'next/link';
import { Logomark } from '@wei/ui';
import { NotificationBadge } from '@/components/NotificationBadge';
import './globals.css';

// WEI-DEC-0006: Sora for display/headings, Inter for body. Loaded once here as CSS variables
// (--font-sora/--font-inter), consumed by tailwind.config.js's fontFamily.display/body — the
// font *choice* lives in @wei/ui/tokens.ts, Next.js just owns the loading/optimization.
const sora = Sora({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-sora' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'WEI — We Carry Each Other',
  description: 'WE + I = Together, We Change Lives. A civic impact infrastructure platform for Nigeria.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${inter.variable}`}>
      <body className="font-body">
        <header className="border-b border-light-border dark:border-dark-border">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold">
              <Logomark size={32} />
              WEI
            </Link>
            <div className="flex items-center gap-6 text-sm">
              <Link href="/">Trust Ledger</Link>
              <Link href="/leaderboards">Leaderboards</Link>
              <Link href="/circles">Circles</Link>
              <Link href="/cases/new">Submit a case</Link>
              <NotificationBadge />
              <Link href="/login">Log in</Link>
              <Link
                href="/register"
                className="rounded-pill bg-accent-default px-4 py-1.5 font-medium text-white"
              >
                Join WEI
              </Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
