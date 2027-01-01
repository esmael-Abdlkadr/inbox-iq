'use client';

import { Download } from 'lucide-react';
import { Button } from '@/components/button';
import { drawReceipt, type ReceiptLine } from '@/lib/receipt';
import { useAction } from '@/lib/use-action';

interface Props {
  title: string;
  lines: ReceiptLine[];
  onClose: () => void;
}

const today = () =>
  new Date().toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export function Receipt({ title, lines, onClose }: Props) {
  const save = useAction(async () => {
    const picture = await drawReceipt(lines, title, today());
    if (!picture) throw new Error('The picture could not be made.');
    const file = new File([picture], 'inbox-iq-receipt.png', { type: 'image/png' });
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch(() => undefined);
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(picture);
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  return (
    <div className="m-auto w-full max-w-sm px-4 py-8">
      <div aria-hidden className="h-3 rounded-full bg-ink" />
      <div className="-mt-1.5 overflow-hidden px-4">
        <div className="animate-feed bg-letter px-7 pt-9 pb-11 [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/1rem_100%]">
          <h2 className="text-4xl">{title}</h2>
          <p className="mt-1 text-soft">{today()}</p>
          <dl className="mt-7 space-y-3 text-lg">
            {lines.map(({ name, value }) => (
              <div key={name} className="flex justify-between gap-4">
                <dt>{name}</dt>
                <dd className="font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={save.run} busy={save.busy}>
          <Download aria-hidden />
          Save the picture
        </Button>
        <Button look="plain" onClick={onClose}>
          Back to the desk
        </Button>
      </div>
    </div>
  );
}
