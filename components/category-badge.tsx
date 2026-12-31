import { CATEGORY_LABELS } from '@/lib/summary';
import { cn } from '@/lib/utils';
import type { MessageCategory } from '@/types';

const STYLES: Record<MessageCategory, string> = {
  CRM: 'bg-sales-soft text-sales',
  CS: 'bg-support-soft text-support',
  Spam: 'bg-spam-soft text-spam',
};

export function CategoryBadge({ category }: { category: MessageCategory | null }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium',
        category ? STYLES[category] : 'border border-dashed border-input text-muted-foreground'
      )}
    >
      {category ? CATEGORY_LABELS[category] : 'Not sorted'}
    </span>
  );
}
