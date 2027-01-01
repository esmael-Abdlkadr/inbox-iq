'use client';

import { Check, Clock, Copy, Mail, ScanLine, Trash2, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, buttonStyle } from '@/components/button';
import { RuleMaker } from '@/components/rule-maker';
import { cn } from '@/lib/utils';
import type { Message, MessageCategory } from '@/types';
import type { Tab } from './desk';
import { ReadingPanel } from './reading-panel';
import { ReplyEditor } from './reply-editor';
import type { DeskState } from './use-desk';

interface Props {
  desk: DeskState;
  message: Message;
  tab: Tab;
  isOpen: boolean;
  isDemo: boolean;
  activeFact: number | null;
  onPickFact: (index: number | null) => void;
  onStay: () => void;
  onLeave: () => void;
  onOpen: (id: string) => void;
}

const BAR =
  'flex shrink-0 flex-wrap gap-2 border-t border-line bg-floor pt-3 max-lg:sticky max-lg:bottom-16 max-lg:pb-3';

const SNOOZES = [
  { label: 'Tomorrow', says: 'tomorrow at 8', days: () => 1 },
  { label: 'Monday', says: 'on Monday at 8', days: (today: number) => (8 - today) % 7 || 7 },
  { label: 'In two weeks', says: 'in two weeks', days: () => 14 },
];

function morningIn(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(8, 0, 0, 0);
  return date;
}

export function Side({ desk, message, tab, isOpen, isDemo, activeFact, onPickFact, onStay, onLeave, onOpen }: Props) {
  const [moved, setMoved] = useState<MessageCategory | null>(null);
  const isReading = desk.readingId === message.id;

  function move(category: MessageCategory) {
    onStay();
    setMoved(category);
    void desk.move(message, category);
  }

  return (
    <div
      className={cn(
        'flex min-h-0 flex-col gap-4',
        !isOpen && 'max-lg:hidden'
      )}
    >
      <div className="min-h-0 flex-1 space-y-8 lg:-mr-2 lg:overflow-y-auto lg:pr-2 3xl:grid 3xl:grid-cols-[2fr_3fr] 3xl:content-start 3xl:gap-7 3xl:space-y-0">
        <div className={cn(tab !== 'facts' && 'max-lg:hidden')}>
          {message.category ? (
            <ReadingPanel message={message} activeFact={activeFact} onPickFact={onPickFact} onMove={move}>
              {moved && (
                <RuleMaker
                  key={moved}
                  category={moved}
                  messageId={message.id}
                  onDone={(changed) => {
                    desk.replace(changed);
                    setMoved(null);
                  }}
                />
              )}
            </ReadingPanel>
          ) : (
            <ReadFirst
              busy={isReading}
              onRead={() => {
                onStay();
                void desk.read(message.id);
              }}
            />
          )}
        </div>
        <div className={cn(tab !== 'reply' && 'max-lg:hidden')}>
          <Reply desk={desk} message={message} isDemo={isDemo} onLeave={onLeave} onOpen={onOpen} />
        </div>
      </div>
      <Actions desk={desk} message={message} onLeave={onLeave} />
    </div>
  );
}

function ReadFirst({ busy, onRead }: { busy: boolean; onRead: () => void }) {
  return (
    <div>
      <h2 className="text-2xl">This letter is new</h2>
      <p className="mt-1.5 mb-4 text-soft">
        The AI will choose a group, mark every fact in the letter, and look for tricks.
      </p>
      <Button onClick={onRead} busy={busy}>
        {!busy && <ScanLine aria-hidden />}
        {busy ? 'Reading the letter' : 'Read it'}
      </Button>
    </div>
  );
}

function Reply({ desk, message, isDemo, onLeave, onOpen }: Pick<Props, 'desk' | 'message' | 'isDemo' | 'onLeave' | 'onOpen'>) {
  if (message.answer) return <Answer message={message} />;
  if (!message.category) return <p className="text-soft lg:hidden">Read the letter first. Then the AI can write a reply.</p>;
  if (message.category === 'Spam') {
    return <p className="text-soft lg:hidden">This letter is in Spam, so it gets no reply.</p>;
  }

  const isWriting = desk.writingId === message.id;
  if (!message.draft) {
    return (
      <div>
        <h3 className="text-xl">Reply</h3>
        <p className="mt-1 mb-4 text-soft">Written from your own notes. What they do not say stays blank.</p>
        <Button onClick={() => desk.write(message)} busy={isWriting}>
          {isWriting ? 'Writing the reply' : 'Write a reply'}
        </Button>
      </div>
    );
  }
  return (
    <div>
      <h3 className="mb-3 text-xl">Reply</h3>
      <ReplyEditor
        key={message.draft.text}
        draft={message.draft}
        busy={isWriting}
        note={isDemo ? 'Nothing is sent. The made-up customer answers you.' : message.telegram_msg_id ? 'It is sent in Telegram.' : 'You send it from your mail app.'}
        canLearn
        stickyActions
        onWriteAgain={() => desk.write(message)}
        onChange={(text, wish) => desk.change(message, text, wish)}
        onApprove={(text, learned) => {
          onLeave();
          void desk.approve(message, text, learned, false, onOpen);
        }}
      />
    </div>
  );
}

function Answer({ message: { answer, sender_email, subject, source } }: { message: Message }) {
  const text = answer ?? '';
  const mail = `mailto:${sender_email}?subject=${encodeURIComponent(`Re: ${subject}`)}&body=${encodeURIComponent(text)}`;
  return (
    <div>
      <h3 className="mb-3 text-xl">Approved reply</h3>
      <div className="rounded-xl bg-letter px-5 py-5 text-[1.0625rem] leading-relaxed whitespace-pre-wrap">{text}</div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          look="plain"
          size="small"
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            toast('The reply is copied.');
          }}
        >
          <Copy aria-hidden />
          Copy
        </Button>
        {source === 'email' && (
          <a href={mail} className={buttonStyle({ look: 'plain', size: 'small' })}>
            <Mail aria-hidden />
            Open in my mail app
          </a>
        )}
      </div>
    </div>
  );
}

function Actions({ desk, message, onLeave }: Pick<Props, 'desk' | 'message' | 'onLeave'>) {
  const [isChoosing, setIsChoosing] = useState(false);
  const [isSure, setIsSure] = useState(false);

  if (message.status === 'done') {
    return (
      <div className={BAR}>
        <Button look="plain" size="small" onClick={() => desk.reopen(message)}>
          <Undo2 aria-hidden />
          Put it back on the desk
        </Button>
      </div>
    );
  }

  if (isChoosing) {
    return (
      <div className={BAR} role="group" aria-label="Bring it back">
        {SNOOZES.map(({ label, says, days }) => (
          <Button
            key={label}
            look="plain"
            size="small"
            onClick={() => {
              onLeave();
              void desk.snooze(message, morningIn(days(new Date().getDay())), says);
            }}
          >
            {label}
          </Button>
        ))}
        <Button look="quiet" size="small" onClick={() => setIsChoosing(false)}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className={BAR}>
      <Button
        look="plain"
        size="small"
        title="Key: E"
        onClick={() => {
          onLeave();
          void desk.finish(message);
        }}
      >
        <Check aria-hidden />
        Done
      </Button>
      <Button look="plain" size="small" onClick={() => setIsChoosing(true)}>
        <Clock aria-hidden />
        Later
      </Button>
      <Button
        look={isSure ? 'dark' : 'quiet'}
        size="small"
        className="ml-auto"
        onBlur={() => setIsSure(false)}
        onClick={() => {
          if (!isSure) {
            setIsSure(true);
            return;
          }
          onLeave();
          void desk.remove(message);
        }}
      >
        <Trash2 aria-hidden />
        {isSure ? 'Yes, delete it' : 'Delete'}
      </Button>
    </div>
  );
}
