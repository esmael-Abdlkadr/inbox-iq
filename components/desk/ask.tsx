'use client';

import { ArrowRight, Square, Volume2, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Input } from '@/components/field';
import { useSpeech } from '@/lib/use-speech';
import { cn } from '@/lib/utils';
import type { BriefLine, Message } from '@/types';
import type { AskState } from './use-ask';

interface Props {
  messages: Message[];
  state: AskState;
  onOpen: (id: string) => void;
  onClose: () => void;
}

const QUESTIONS = ['Who wants a discount?', 'What is due this week?', 'Who is unhappy with us?'];

export function Ask({ messages, state, onOpen, onClose }: Props) {
  const speech = useSpeech();
  const [question, setQuestion] = useState('');
  const { question: asked, lines, isBusy: busy } = state;

  function ask(next: string) {
    speech.stop();
    setQuestion(next);
    void state.ask(next);
  }

  return (
    <Dialog
      label="Ask your desk"
      onClose={onClose}
      className="mx-auto mt-[8dvh] max-h-[84dvh] w-[min(46rem,calc(100vw-2rem))] max-w-none overflow-y-auto rounded-xl bg-floor p-5 open:animate-land sm:p-7"
    >
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (question.trim()) ask(question.trim());
        }}
      >
        <Input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about your letters"
          aria-label="Your question"
          minLength={3}
          maxLength={200}
          className="h-12 text-lg"
        />
        <Button type="submit" disabled={busy || question.trim().length < 3} className="h-12">
          Ask
        </Button>
        <Button look="quiet" onClick={onClose} aria-label="Close" className="h-12 px-3">
          <X aria-hidden />
        </Button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {QUESTIONS.map((text) => (
          <Button key={text} look="plain" size="small" disabled={busy} onClick={() => ask(text)}>
            {text}
          </Button>
        ))}
      </div>

      <div aria-live="polite" className="mt-6">
        {busy && <p className="text-lg text-soft">Reading the letters on your desk</p>}
        {lines.length > 0 && (
          <>
            <div className="mb-3 flex items-center justify-between gap-4">
              <h2 className="text-2xl">{asked === null ? 'Your morning brief' : asked}</h2>
              {speech.isSupported && (
                <Button
                  size="small"
                  onClick={() => (speech.isSpeaking ? speech.stop() : speech.speak(lines.map(({ text }) => text)))}
                >
                  {speech.isSpeaking ? <Square aria-hidden /> : <Volume2 aria-hidden />}
                  {speech.isSpeaking ? 'Stop' : 'Listen'}
                </Button>
              )}
            </div>
            <ol className="divide-y divide-hair rounded-xl bg-letter px-5">
              {lines.map((line, index) => (
                <Line key={index} line={line} messages={messages} isSpoken={speech.line === index} onOpen={onOpen} />
              ))}
            </ol>
          </>
        )}
      </div>
    </Dialog>
  );
}

interface LineProps {
  line: BriefLine;
  messages: Message[];
  isSpoken: boolean;
  onOpen: (id: string) => void;
}

function Line({ line: { text, letters }, messages, isSpoken, onOpen }: LineProps) {
  const sources = messages.filter(({ id }) => letters.includes(id));
  return (
    <li className="animate-print py-4">
      <p className="text-lg leading-snug text-machine-ink">
        <span className={cn('box-decoration-clone transition-colors', isSpoken && 'bg-machine-wash')}>{text}</span>
      </p>
      {sources.length > 0 && (
        <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
          {sources.map(({ id, subject }) => (
            <li key={id} className="min-w-0">
              <button
                type="button"
                onClick={() => onOpen(id)}
                className="flex max-w-full items-center gap-1 font-medium underline-offset-4 hover:underline"
              >
                <span className="truncate">{subject}</span>
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
