import Link from 'next/link';
import { buttonStyle } from '@/components/button';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-4xl">This page does not exist</h1>
        <Link href="/" className={buttonStyle({ className: 'mt-6' })}>
          Go to the front page
        </Link>
      </div>
    </main>
  );
}
