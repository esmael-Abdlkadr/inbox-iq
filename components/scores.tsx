import { report } from '@/lib/quality/report';

const SCORES = [
  { got: report.sorted, of: report.letters, text: 'letters went to the right group' },
  {
    got: report.caught,
    of: report.tricks,
    text: `tricks were found, and ${report.falseAlarms || 'no'} honest ${report.falseAlarms === 1 ? 'letter was' : 'letters were'} called a trick`,
  },
  { got: report.proven, of: report.facts, text: 'facts stand in the letter word for word' },
];

export function Scores() {
  return (
    <ul className="grid gap-x-10 gap-y-8 md:grid-cols-3">
      {SCORES.map(({ got, of, text }) => (
        <li key={text} className="flex flex-col border-t-2 border-ink pt-4">
          <p className="font-sign text-2xl leading-tight font-semibold text-balance">
            <span className="tabular-nums">{got}</span> of <span className="tabular-nums">{of}</span> {text}
          </p>
          <Ticks got={got} of={of} />
        </li>
      ))}
    </ul>
  );
}

const TICK = 3;
const STEP = 5;

function Ticks({ got, of }: { got: number; of: number }) {
  const width = of * STEP - (STEP - TICK);
  return (
    <div className="mt-auto pt-4">
      <svg viewBox={`0 0 ${width} 20`} width={width} height="20" preserveAspectRatio="none" className="max-w-full" aria-hidden>
        {Array.from({ length: of }, (_, index) => (
          <rect key={index} x={index * STEP} width={TICK} height="20" className={index < got ? 'fill-machine' : 'fill-line'} />
        ))}
      </svg>
    </div>
  );
}
