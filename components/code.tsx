import { cn } from '@/lib/utils';
import type { MessageCategory } from '@/types';

const BARS = 28;
const STEP = 5;
const SHAPES = [
  { y: 0, height: 16 },
  { y: 0, height: 10.5 },
  { y: 5.5, height: 10.5 },
  { y: 5.5, height: 5 },
];
const STARTS: Record<MessageCategory, number[]> = { CRM: [0, 1, 1, 0], CS: [0, 2, 2, 0], Spam: [0, 3, 3, 0] };

function readBars(id: string, category: MessageCategory): number[] {
  const letters = [...id.replaceAll('-', '')];
  const body = letters.flatMap((letter) => {
    const value = letter.charCodeAt(0);
    return [value & 3, (value >> 2) & 3];
  });
  return [...STARTS[category], ...body].slice(0, BARS);
}

export function Code({ id, category, className }: { id: string; category: MessageCategory; className?: string }) {
  const bars = readBars(id, category);
  return (
    <svg
      viewBox={`0 0 ${bars.length * STEP - 2.5} 16`}
      className={cn('h-4 w-auto animate-print text-machine', className)}
      aria-hidden
    >
      {bars.map((shape, index) => (
        <rect key={index} x={index * STEP} width="2.5" fill="currentColor" {...SHAPES[shape]} />
      ))}
    </svg>
  );
}
