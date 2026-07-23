import type { Metadata } from 'next';
import { Sora, Inter } from 'next/font/google';
import { Sidebar } from '@/components/Sidebar';
import './globals.css';

const sora = Sora({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-sora' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'WEI Admin',
  description: 'Internal verification, fraud review, and moderation dashboard.',
};

// Single admin role at launch (Volume 3 §10) — this whole app assumes one operator persona for
// now. If roles are ever split (verification reviewer / fraud reviewer / institution manager),
// the Sidebar's link set is the natural place to start scoping by role.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${inter.variable}`}>
      <body className="font-body">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
