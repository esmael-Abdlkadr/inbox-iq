'use client';

import { Loader2, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';

export function SortButton({ id, sorted }: { id: string; sorted: boolean }) {
  const router = useRouter();
  const { busy, run } = useAction(async () => {
    await request(`/api/messages/${id}/sort`, 'POST');
    router.refresh();
  });
  return (
    <Button onClick={run} disabled={busy} variant={sorted ? 'outline' : 'default'}>
      {busy && <Loader2 className="animate-spin" />}
      {busy ? 'Reading the message' : sorted ? 'Sort again' : 'Sort with AI'}
    </Button>
  );
}

export function DeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const { busy, run } = useAction(async () => {
    await request(`/api/messages/${id}`, 'DELETE');
    router.push('/emails');
    router.refresh();
  });
  return (
    <Button onClick={run} disabled={busy} variant="ghost" className="text-muted-foreground">
      <Trash2 />
      Delete
    </Button>
  );
}
