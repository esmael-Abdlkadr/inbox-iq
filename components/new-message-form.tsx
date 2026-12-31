'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';

const EMPTY = { sender_name: '', sender_email: '', subject: '', body: '' };

const EXAMPLES = [
  {
    name: 'A sales question',
    message: {
      sender_name: 'Nora Lind',
      sender_email: 'nora@harborhotel.example',
      subject: 'Can we book a demo?',
      body: 'Hello, I manage three hotels for Harbor Hotels. We want to change our booking system before 1 March and have about $12,000 for it. Can you show us a demo next Tuesday?\n\nNora Lind',
    },
  },
  {
    name: 'A customer problem',
    message: {
      sender_name: 'Sam Rivera',
      sender_email: 'sam.rivera@cornerbakery.example',
      subject: 'Cannot log in',
      body: 'I changed my password yesterday and now I cannot log in at all. We open the shop at 7 tomorrow and need the order list before that. Please help!\n\nSam, Corner Bakery',
    },
  },
];

export function NewMessageForm() {
  const router = useRouter();
  const [message, setMessage] = useState(EMPTY);
  const { busy, run } = useAction(async () => {
    const { id, sorted } = await request<{ id: string; sorted: boolean }>('/api/messages', 'POST', message);
    if (!sorted) toast.warning('The message is saved, but the AI is busy. Try to sort it again in a minute.');
    router.push(`/emails/${id}`);
    router.refresh();
  });
  const field = (name: keyof typeof EMPTY) => ({
    id: name,
    value: message[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setMessage({ ...message, [name]: event.target.value }),
  });

  return (
    <form
      className="max-w-2xl space-y-5 rounded-xl border bg-card p-5 sm:p-7"
      onSubmit={(event) => {
        event.preventDefault();
        void run();
      }}
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">Fill in an example:</span>
        {EXAMPLES.map((example) => (
          <Button key={example.name} type="button" variant="outline" size="sm" onClick={() => setMessage(example.message)}>
            {example.name}
          </Button>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sender_name">Name of the sender</Label>
          <Input {...field('sender_name')} required maxLength={100} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sender_email">Email of the sender</Label>
          <Input {...field('sender_email')} type="email" required maxLength={200} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="subject">Subject</Label>
        <Input {...field('subject')} required maxLength={200} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">Message</Label>
        <Textarea {...field('body')} required minLength={10} maxLength={5000} rows={9} />
      </div>
      <Button type="submit" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />}
        {busy ? 'Reading the message' : 'Sort with AI'}
      </Button>
      <p className="text-sm text-muted-foreground">
        The text goes to Google Gemini. Please use made-up text in the demo, not a private message.
      </p>
    </form>
  );
}
