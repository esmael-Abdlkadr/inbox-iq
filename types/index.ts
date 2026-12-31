export type MessageSource = 'email' | 'telegram';
export type ChatType = 'dm' | 'group' | 'channel';
export type MessageCategory = 'CRM' | 'CS' | 'Spam';
export type Urgency = 'low' | 'medium' | 'high';

export interface Contact {
  name: string;
  email: string;
  phone: string;
  role: string;
}

export interface Company {
  name: string;
  industry: string;
  website: string;
}

export interface Entities {
  contacts: Contact[];
  companies: Company[];
  intent: string;
  urgency: Urgency;
  action_items: string[];
  key_dates: string[];
  monetary_values: string[];
}

export interface Analysis {
  category: MessageCategory;
  confidence: number;
  reasoning: string;
  entities: Entities;
}

export interface IncomingMessage {
  source: MessageSource;
  gmail_id?: string;
  telegram_msg_id?: string;
  chat_type?: ChatType;
  chat_name?: string;
  sender_email: string;
  sender_name: string;
  sender_username?: string;
  subject: string;
  body: string;
  created_at?: string;
}

export interface Message extends IncomingMessage {
  id: string;
  user_id: string;
  category: MessageCategory | null;
  confidence: number | null;
  reasoning: string | null;
  entities: Entities | null;
  processed_at: string | null;
  created_at: string;
}
