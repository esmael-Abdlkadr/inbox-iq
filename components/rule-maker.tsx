'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/button';
import { Textarea } from '@/components/field';
import { request } from '@/lib/request';
import { CATEGORY_LABELS } from '@/lib/summary';
import { useAction } from '@/lib/use-action';
import type { Message, MessageCategory } from '@/types';

type Match = Pick<Message, 'id' | 'subject' | 'sender_name' | 'category'>;

interface Check {
  text: string;
  matches: Match[];
}

interface Props {
  category: MessageCategory;
  messageId?: string;
  onDone: (moved: Message[]) => void;
}

export function RuleMaker({ category, messageId, onDone }: Props) {
  const [text, setText] = useState('');
  const [check, setCheck] = useState<Check | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const group = CATEGORY_LABELS[category];

  const tryIt = useAction(async () => {
    const result = await request<Check>('/api/rules/check', 'POST', {
      category,
      ...(text.trim() ? { text: text.trim() } : { messageId }),
    });
    setCheck(result);
    setText(result.text);
    setSkipped([]);
  });

  const moving = check?.matches.filter((match) => match.category !== category) ?? [];
  const staying = (check?.matches.length ?? 0) - moving.length;
  const isChecked = check !== null && check.text === text.trim();

  const switchOn = useAction(async () => {
    const move = moving.map(({ id }) => id).filter((id) => !skipped.includes(id));
    const { messages } = await request<{ messages: Message[] }>('/api/rules', 'POST', { text, category, move });
    toast.success('The rule is on. New letters follow it from now on.');
    onDone(messages);
  });

  if (messageId && !check) {
    return (
      <div className="rounded-xl bg-letter p-4">
        <p className="mb-3">Should letters like this one always go to {group}?</p>
        <Button size="small" onClick={tryIt.run} busy={tryIt.busy}>
          {tryIt.busy ? 'Writing the rule' : 'Make it a rule'}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl bg-letter p-4">
      <label className="block">
        <span className="mb-1.5 block font-medium">Rule: these letters go to {group}</span>
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={200}
          rows={2}
          placeholder="Messages from agencies that offer their services are spam."
        />
      </label>

      {isChecked && (
        <div>
          <p className="font-medium">{describeMoves(moving.length, staying, group)}</p>
          <ul className="mt-2 space-y-1.5">
            {moving.map(({ id, sender_name, subject, category: now }) => (
              <li key={id}>
                <label className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={!skipped.includes(id)}
                    onChange={() =>
                      setSkipped(skipped.includes(id) ? skipped.filter((other) => other !== id) : [...skipped, id])
                    }
                    className="mt-1 size-4 accent-ink"
                  />
                  <span>
                    {sender_name}: {subject}{' '}
                    <span className="text-soft">(now in {now ? CATEGORY_LABELS[now] : 'Not read yet'})</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {isChecked ? (
          <Button size="small" onClick={switchOn.run} busy={switchOn.busy}>
            Switch the rule on
          </Button>
        ) : (
          <Button size="small" onClick={tryIt.run} busy={tryIt.busy} disabled={text.trim().length < 3}>
            {tryIt.busy ? 'Checking your letters' : 'Try it on my letters'}
          </Button>
        )}
        {messageId && (
          <Button size="small" look="quiet" onClick={() => onDone([])}>
            No rule
          </Button>
        )}
      </div>
    </div>
  );
}

function describeMoves(moving: number, staying: number, group: string): string {
  const already = staying > 0 ? ` It also fits ${staying} already in ${group}.` : '';
  if (moving === 0) return `No other letter would move.${already}`;
  return `${moving === 1 ? '1 letter' : `${moving} letters`} would move to ${group}.${already}`;
}
