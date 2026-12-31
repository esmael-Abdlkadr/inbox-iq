import type { Count } from '@/lib/summary';

export function Bars({ title, counts, empty }: { title: string; counts: Count[]; empty: string }) {
  const largest = Math.max(1, ...counts.map(({ count }) => count));
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {counts.length === 0 && <p className="text-sm text-muted-foreground">{empty}</p>}
      <ul className="space-y-3">
        {counts.map(({ name, count }) => (
          <li key={name}>
            <div className="mb-1 flex justify-between gap-4 text-sm">
              <span className="truncate">{name}</span>
              <span className="tabular-nums text-muted-foreground">{count}</span>
            </div>
            <div className="h-2 rounded-full bg-secondary">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${(count / largest) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
