import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const LOOKS = {
  dark: 'bg-ink text-letter hover:bg-ink/85',
  plain: 'bg-letter text-ink ring-1 ring-line ring-inset hover:bg-floor',
  light: 'bg-letter text-ink hover:bg-letter/85 focus-visible:outline-letter',
  outline: 'text-letter ring-1 ring-letter/50 ring-inset hover:bg-letter/10 focus-visible:outline-letter',
  quiet: 'text-soft hover:bg-ink/5 hover:text-ink',
};

const SIZES = {
  small: 'h-9 gap-1.5 px-3 text-[0.9375rem]',
  normal: 'h-11 gap-2 px-4 text-base',
  large: 'h-13 gap-2.5 px-6 text-lg',
};

interface Style {
  look?: keyof typeof LOOKS;
  size?: keyof typeof SIZES;
  className?: string;
}

export function buttonStyle({ look = 'dark', size = 'normal', className }: Style = {}): string {
  return cn(
    'inline-flex shrink-0 items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-[1.15em] [&_svg]:shrink-0',
    LOOKS[look],
    SIZES[size],
    className
  );
}

type Props = Omit<React.ComponentProps<'button'>, 'className'> & Style & { busy?: boolean };

export function Button({ look, size, className, busy = false, disabled, children, ...props }: Props) {
  return (
    <button type="button" {...props} disabled={disabled || busy} className={buttonStyle({ look, size, className })}>
      {busy && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
