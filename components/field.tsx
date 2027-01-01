import { cn } from '@/lib/utils';

export const fieldStyle =
  'w-full min-w-0 rounded-lg bg-letter px-3.5 py-2.5 text-base ring-1 ring-line ring-inset placeholder:text-soft hover:ring-soft disabled:opacity-50';

export const Input = ({ className, ...props }: React.ComponentProps<'input'>) => (
  <input {...props} className={cn(fieldStyle, 'h-11 py-0', className)} />
);

export const Textarea = ({ className, ...props }: React.ComponentProps<'textarea'>) => (
  <textarea {...props} className={cn(fieldStyle, 'field-sizing-content leading-relaxed', className)} />
);

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block cursor-auto!">
      <span className="mb-1.5 block font-medium">{label}</span>
      {children}
    </label>
  );
}
