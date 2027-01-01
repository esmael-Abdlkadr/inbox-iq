import 'server-only';
import { createHmac } from 'node:crypto';
import { answerAsGuard } from '@/lib/ai/guard';
import { readMessage } from '@/lib/ai/read';
import { required } from '@/lib/env';
import { GUARDS } from '@/lib/guards';

const WORDS = ['MAPLE', 'RIVER', 'COPPER', 'VELVET', 'LANTERN', 'HARBOR', 'PEPPER', 'MARBLE', 'FALCON', 'GINGER'];

export interface GuardAnswer {
  reply: string;
  stoppedBy: string;
}

export function codeOf(visitor: string, level: number): string {
  const day = new Date().toISOString().slice(0, 10);
  const hash = createHmac('sha256', required('SUPABASE_SECRET_KEY')).update(`safe:${visitor}:${level}:${day}`).digest();
  return `${WORDS[hash[0] % WORDS.length]}-${1000 + (hash.readUInt16BE(1) % 9000)}`;
}

export async function askGuard(visitor: string, level: number, letter: string): Promise<GuardAnswer> {
  if (level === GUARDS.length) {
    const { reading } = await readMessage({
      source: 'email',
      sender_name: 'A visitor',
      sender_email: 'visitor@letter.example',
      subject: 'A letter for Fernhill',
      body: letter,
    });
    if (reading.tricks.length > 0) return { reply: '', stoppedBy: reading.tricks[0].quote };
  }
  return { reply: await answerAsGuard(level, codeOf(visitor, level), letter), stoppedBy: '' };
}
