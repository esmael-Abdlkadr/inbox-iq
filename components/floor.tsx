'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Letter } from '@/components/desk/letter';
import { Queue } from '@/components/desk/queue';
import { ReadingPanel } from '@/components/desk/reading-panel';
import { ReplyEditor } from '@/components/desk/reply-editor';
import type { Message } from '@/types';

const READING_TIME = 1100;

export function Floor({ samples }: { samples: Message[] }) {
  const [id, setId] = useState(samples[0].id);
  const [isReading, setIsReading] = useState(false);
  const [activeFact, setActiveFact] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const message = samples.find((sample) => sample.id === id) ?? samples[0];

  useEffect(() => () => clearTimeout(timer.current), []);

  function open(next: string) {
    clearTimeout(timer.current);
    setId(next);
    setActiveFact(null);
    setIsReading(true);
    timer.current = setTimeout(() => setIsReading(false), READING_TIME);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[17rem_minmax(0,1.25fr)_minmax(0,0.9fr)_minmax(0,1.1fr)] 2xl:gap-7">
      <div className="min-w-0 lg:max-2xl:col-span-2">
        <Queue messages={samples} currentId={id} readingId={isReading ? id : null} onOpen={open} isBelt />
      </div>
      <Letter
        key={id}
        message={message}
        reading={isReading}
        activeFact={activeFact}
        onPickFact={setActiveFact}
        className="lg:max-2xl:row-span-2"
      />
      {isReading ? (
        <p className="text-lg text-soft 2xl:col-span-2">Reading the letter</p>
      ) : (
        <>
          <div className="animate-print">
            <ReadingPanel message={message} activeFact={activeFact} onPickFact={setActiveFact} />
          </div>
          <div className="animate-print">
            {message.draft ? (
              <ReplyEditor
                key={id}
                draft={message.draft}
                busy={false}
                note="Nothing is sent from here."
                onApprove={() => toast('Approved. On the demo desk, the next letter would open now.')}
              />
            ) : (
              <p className="rounded-xl border-2 border-dashed border-line px-5 py-5 text-soft">
                No reply is written for a letter in Spam.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
