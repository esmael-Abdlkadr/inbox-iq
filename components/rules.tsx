'use client';

import { useRouter } from 'next/navigation';
import { RemoveButton } from '@/components/notes';
import { request } from '@/lib/request';
import { CATEGORY_LABELS } from '@/lib/summary';
import { useAction } from '@/lib/use-action';
import { cn } from '@/lib/utils';
import type { Rule } from '@/types';

export function Rules({ rules }: { rules: Rule[] }) {
  if (rules.length === 0) {
    return (
      <p className="rounded-xl border-2 border-dashed border-line px-4 py-5 text-soft">
        No rules yet. Move a letter to another group on the desk, and the AI writes one for you. Or write one below.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-hair rounded-xl bg-letter px-4">
      {rules.map((rule) => (
        <RuleRow key={rule.id} rule={rule} />
      ))}
    </ul>
  );
}

function RuleRow({ rule: { id, text, category, active } }: { rule: Rule }) {
  const router = useRouter();
  const flip = useAction(async () => {
    await request(`/api/rules/${id}`, 'PATCH', { active: !active });
    router.refresh();
  });
  const remove = useAction(async () => {
    await request(`/api/rules/${id}`, 'DELETE');
    router.refresh();
  });
  return (
    <li className="flex items-start gap-4 py-3">
      <button
        type="button"
        role="switch"
        aria-checked={active}
        aria-label={`Rule is on: ${text}`}
        disabled={flip.busy}
        onClick={flip.run}
        className={cn(
          'mt-1 h-6 w-10 shrink-0 rounded-full p-0.5 transition-colors disabled:opacity-50',
          active ? 'bg-ink' : 'bg-line'
        )}
      >
        <span className={cn('block size-5 rounded-full bg-letter transition-transform', active && 'translate-x-4')} />
      </button>
      <span className={cn('flex-1 pt-0.5', !active && 'text-soft')}>
        {text} <span className="font-medium whitespace-nowrap">Goes to {CATEGORY_LABELS[category]}</span>
      </span>
      <RemoveButton label={`Remove the rule: ${text}`} busy={remove.busy} onClick={remove.run} />
    </li>
  );
}
