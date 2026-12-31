'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';

export function ReplyForm({ id }: { id: string }) {
  const [text, setText] = useState('');
  const { busy, run } = useAction(async () => {
    await request('/api/telegram/reply', 'POST', { id, text });
    setText('');
    toast.success('Your reply was sent.');
  });
  return (
    <div className="mt-6 space-y-2 border-t pt-5">
      <Label htmlFor="reply">Reply in Telegram</Label>
      <Textarea id="reply" value={text} onChange={(event) => setText(event.target.value)} rows={3} />
      <Button onClick={run} disabled={busy || !text.trim()}>
        Send reply
      </Button>
    </div>
  );
}
