import type { Metadata } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const hanken = Hanken_Grotesk({ variable: '--font-hanken', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Inbox IQ', template: '%s | Inbox IQ' },
  description: 'AI reads your messages, sorts them into sales, support and spam, and writes down what to do next.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${hanken.variable} font-sans`}>
        {children}
        <Toaster position="top-center" theme="light" richColors />
      </body>
    </html>
  );
}
