'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const GOOD_VOICES = ['Natural', 'Premium', 'Enhanced', 'Google US English', 'Samantha'];

const neverChanges = () => () => undefined;
export const useSupport = (check: () => boolean) => useSyncExternalStore(neverChanges, check, () => false);

function pickVoice(): SpeechSynthesisVoice | null {
  const english = speechSynthesis.getVoices().filter(({ lang }) => lang.startsWith('en'));
  const good = GOOD_VOICES.flatMap((name) => english.filter((voice) => voice.name.includes(name)));
  return good[0] ?? english[0] ?? null;
}

export function useSpeech() {
  const isSupported = useSupport(() => 'speechSynthesis' in window);
  const [line, setLine] = useState<number | null>(null);
  const turn = useRef(0);

  function stop() {
    turn.current += 1;
    speechSynthesis.cancel();
    setLine(null);
  }

  function speak(lines: string[]) {
    stop();
    const mine = turn.current;
    const sayFrom = (index: number) => {
      if (mine !== turn.current) return;
      if (index === lines.length) {
        setLine(null);
        return;
      }
      const words = new SpeechSynthesisUtterance(lines[index]);
      words.voice = pickVoice();
      words.onend = () => sayFrom(index + 1);
      words.onerror = () => mine === turn.current && setLine(null);
      setLine(index);
      speechSynthesis.speak(words);
    };
    sayFrom(0);
  }

  useEffect(
    () => () => {
      turn.current += 1;
      if ('speechSynthesis' in window) speechSynthesis.cancel();
    },
    []
  );

  return { isSupported, line, isSpeaking: line !== null, speak, stop };
}
