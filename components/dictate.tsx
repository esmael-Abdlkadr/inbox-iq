'use client';

import { Mic, Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/button';
import { useSupport } from '@/lib/use-speech';

interface Listener {
  continuous: boolean;
  lang: string;
  onresult: (event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  onerror: (event: { error: string }) => void;
  start: () => void;
  stop: () => void;
}

type ListenerClass = new () => Listener;

const findListener = () => (window as unknown as { webkitSpeechRecognition?: ListenerClass }).webkitSpeechRecognition;

export function Dictate({ onText }: { onText: (text: string) => void }) {
  const isSupported = useSupport(() => findListener() !== undefined);
  const [isOn, setIsOn] = useState(false);
  const listener = useRef<Listener>(undefined);
  const say = useRef(onText);

  useEffect(() => {
    say.current = onText;
  });
  useEffect(() => () => listener.current?.stop(), []);

  function start() {
    const Class = findListener();
    if (!Class) return;
    const next = new Class();
    next.continuous = true;
    next.lang = navigator.language;
    next.onresult = ({ results, resultIndex }) => say.current(results[resultIndex][0].transcript.trim());
    next.onend = () => setIsOn(false);
    next.onerror = ({ error }) => {
      if (error === 'not-allowed') toast('The microphone is switched off for this page.');
    };
    listener.current = next;
    next.start();
    setIsOn(true);
  }

  if (!isSupported) return null;
  return (
    <Button look="quiet" size="small" aria-pressed={isOn} onClick={() => (isOn ? listener.current?.stop() : start())}>
      {isOn ? <Square aria-hidden /> : <Mic aria-hidden />}
      {isOn ? 'Stop listening' : 'Speak the letter'}
    </Button>
  );
}
