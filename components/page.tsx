import { cn } from '@/lib/utils';

interface Props {
  title: string;
  text?: string;
  action?: React.ReactNode;
  narrow?: boolean;
  children: React.ReactNode;
}

export function Page({ title, text, action, narrow = false, children }: Props) {
  return (
    <div className={cn('mx-auto w-full px-4 py-8 lg:px-6 lg:py-12', narrow ? 'max-w-3xl' : 'max-w-[100rem]')}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:mb-10">
        <div>
          <h1 className="text-4xl sm:text-5xl">{title}</h1>
          {text && <p className="mt-2.5 max-w-[65ch] text-lg text-soft">{text}</p>}
        </div>
        {action}
      </header>
      {children}
    </div>
  );
}
