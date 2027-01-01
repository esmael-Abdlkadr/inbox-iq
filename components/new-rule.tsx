'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { RuleMaker } from '@/components/rule-maker';
import { CATEGORIES, CATEGORY_LABELS } from '@/lib/summary';
import { cn } from '@/lib/utils';
import type { MessageCategory } from '@/types';

export function NewRule() {
  const router = useRouter();
  const [category, setCategory] = useState<MessageCategory>('Spam');
  const [round, setRound] = useState(0);

  return (
    <div>
      <h3 className="mb-3 text-xl">Write a new rule</h3>
      <div role="group" aria-label="Group for the rule" className="mb-3 grid grid-cols-3 gap-1 rounded-lg bg-ink/8 p-1">
        {CATEGORIES.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === category}
            onClick={() => setCategory(name)}
            className={cn('h-9 rounded-md font-medium', name === category ? 'bg-letter' : 'text-soft hover:text-ink')}
          >
            {CATEGORY_LABELS[name]}
          </button>
        ))}
      </div>
      <RuleMaker
        key={`${category}-${round}`}
        category={category}
        onDone={() => {
          setRound(round + 1);
          router.refresh();
        }}
      />
    </div>
  );
}
