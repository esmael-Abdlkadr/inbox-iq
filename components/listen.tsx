'use client';

import { Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/button';
import { useSpeech } from '@/lib/use-speech';

export function Listen({ lines, className }: { lines: string[]; className?: string }) {
  const speech = useSpeech();
  if (!speech.isSupported) return null;
  return (
    <Button
      look="quiet"
      size="small"
      className={className}
      onClick={() => (speech.isSpeaking ? speech.stop() : speech.speak(lines))}
    >
      {speech.isSpeaking ? <Square aria-hidden /> : <Volume2 aria-hidden />}
      {speech.isSpeaking ? 'Stop' : 'Listen'}
    </Button>
  );
}
