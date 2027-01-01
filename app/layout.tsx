import type { Metadata, Viewport } from 'next';
import { Barlow, Barlow_Semi_Condensed } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const barlow = Barlow({ variable: '--font-barlow', subsets: ['latin'], weight: ['400', '500', '600'] });
const sign = Barlow_Semi_Condensed({ variable: '--font-barlow-semi', subsets: ['latin'], weight: ['500', '600'] });

const ADDRESS = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(ADDRESS),
  title: { default: 'Inbox IQ: it reads your messages and shows its work', template: '%s | Inbox IQ' },
  description:
    'Sorts emails and Telegram messages, marks every fact in the letter, and writes a reply from your own notes. What it does not know stays blank.',
};

export const viewport: Viewport = { themeColor: '#e4eaef' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${sign.variable}`}>
      <body>
        {children}
        <Toaster
          position="bottom-center"
          theme="light"
          toastOptions={{ className: 'font-sans! rounded-lg! border-line! text-ink! text-base! shadow-lg!' }}
        />
      </body>
    </html>
  );
}
