export type MessageSource = 'email' | 'telegram';
export type ChatType = 'dm' | 'group' | 'channel';
export type MessageCategory = 'CRM' | 'CS' | 'Spam';
export type Urgency = 'low' | 'medium' | 'high';
export type FactKind = 'person' | 'company' | 'date' | 'amount' | 'contact' | 'number';
export type TrickKind = 'prize' | 'bank' | 'pressure' | 'pretend' | 'orders';

export interface Fact {
  kind: FactKind;
  value: string;
  quote: string;
  day: string;
}

export interface Trick {
  kind: TrickKind;
  quote: string;
}

export interface Reading {
  wants: string;
  why: string;
  urgency: Urgency;
  todo: string[];
  facts: Fact[];
  tricks: Trick[];
  rule: string;
}

export interface Analysis {
  category: MessageCategory;
  reading: Reading;
}

export interface Draft {
  text: string;
  notes: string[];
}

export interface Note {
  id: string;
  text: string;
}

export interface Rule {
  id: string;
  text: string;
  category: MessageCategory;
  active: boolean;
}

export interface IncomingMessage {
  source: MessageSource;
  gmail_id?: string | null;
  telegram_msg_id?: string | null;
  chat_type?: ChatType | null;
  chat_name?: string | null;
  sender_email: string;
  sender_name: string;
  sender_username?: string | null;
  subject: string;
  body: string;
  created_at?: string;
}

export interface Message extends IncomingMessage {
  id: string;
  user_id: string;
  category: MessageCategory | null;
  reading: Reading | null;
  draft: Draft | null;
  status: 'open' | 'done';
  snoozed_until: string | null;
  answer: string | null;
  handled_at: string | null;
  moved_by_you: boolean;
  reply_to: string | null;
  processed_at: string | null;
  created_at: string;
}

export interface BriefLine {
  text: string;
  letters: string[];
}
