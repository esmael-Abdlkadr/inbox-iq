'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, buttonStyle } from '@/components/button';
import { Field, Input } from '@/components/field';
import { request } from '@/lib/request';
import type { SyncResult } from '@/lib/sync';
import { useAction } from '@/lib/use-action';

const CHOICES = [
  { key: 'sync_dms', label: 'Private chats' },
  { key: 'sync_groups', label: 'Groups' },
  { key: 'sync_channels', label: 'Channels' },
] as const;

function useSync(service: 'gmail' | 'telegram') {
  const router = useRouter();
  const sync = useAction(async () => {
    const { added, skipped, unsorted } = await request<SyncResult>(`/api/${service}/sync`, 'POST');
    toast.success(`${added} new, ${skipped} already here${unsorted ? `, ${unsorted} not sorted` : ''}.`);
    router.refresh();
  });
  const disconnect = useAction(async () => {
    await request(`/api/${service}/disconnect`, 'POST');
    router.refresh();
  });
  return { sync, disconnect };
}

function ConnectedButtons({ service }: { service: 'gmail' | 'telegram' }) {
  const { sync, disconnect } = useSync(service);
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={sync.run} busy={sync.busy}>
        {sync.busy ? 'Getting messages' : 'Get new messages'}
      </Button>
      <Button onClick={disconnect.run} disabled={disconnect.busy} look="plain">
        Disconnect
      </Button>
    </div>
  );
}

export function GmailConnection({ connected }: { connected: boolean }) {
  if (connected) return <ConnectedButtons service="gmail" />;
  return (
    <a href="/api/gmail/auth" className={buttonStyle()}>
      Connect Gmail
    </a>
  );
}

export function TelegramConnection({ connected }: { connected: boolean }) {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [choices, setChoices] = useState({ sync_dms: true, sync_groups: true, sync_channels: false });
  const send = useAction(async () => {
    await request('/api/telegram/auth', 'POST', { phone });
    setCodeSent(true);
  });
  const verify = useAction(async () => {
    await request('/api/telegram/verify', 'POST', { code, ...choices });
    setCodeSent(false);
    router.refresh();
  });

  if (connected) return <ConnectedButtons service="telegram" />;
  if (!codeSent) {
    return (
      <div className="max-w-xs space-y-3">
        <Field label="Phone number with country code">
          <Input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </Field>
        <Button onClick={send.run} disabled={send.busy || !phone}>
          Send me a code
        </Button>
      </div>
    );
  }
  return (
    <div className="max-w-xs space-y-3">
      <Field label="Code from Telegram">
        <Input inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value)} />
      </Field>
      {CHOICES.map(({ key, label }) => (
        <label key={key} className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-ink"
            checked={choices[key]}
            onChange={(event) => setChoices({ ...choices, [key]: event.target.checked })}
          />
          {label}
        </label>
      ))}
      <Button onClick={verify.run} disabled={verify.busy || !code}>
        Connect Telegram
      </Button>
    </div>
  );
}
