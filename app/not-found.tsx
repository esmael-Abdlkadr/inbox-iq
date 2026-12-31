import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold">This page does not exist</h1>
        <Button asChild className="mt-5">
          <Link href="/">Go to the overview</Link>
        </Button>
      </div>
    </main>
  );
}
