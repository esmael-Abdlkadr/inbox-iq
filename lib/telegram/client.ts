import 'server-only';
import { Api, TelegramClient } from 'telegram';
import { StringSession } from 'telegram/sessions';
import { findTelegramConnection, type TelegramConnection } from '@/lib/connections';
import { required } from '@/lib/env';
import { HttpError } from '@/lib/http';
import type { IncomingMessage } from '@/types';
import { decryptSession, encryptSession } from './encryption';

const MESSAGES_PER_CHAT = 2;
const LOGIN_MINUTES = 5;

interface PendingLogin {
  phone: string;
  phoneCodeHash: string;
  session: string;
}

const pendingLogins = new Map<string, PendingLogin>();

async function connect(session: string): Promise<TelegramClient> {
  const client = new TelegramClient(
    new StringSession(session),
    Number(required('TELEGRAM_API_ID')),
    required('TELEGRAM_API_HASH'),
    { connectionRetries: 3, timeout: 30 }
  );
  await client.connect();
  return client;
}

const sessionOf = (client: TelegramClient) => (client.session as StringSession).save();

export async function sendLoginCode(userId: string, phone: string): Promise<void> {
  const client = await connect('');
  try {
    const { phoneCodeHash } = await client.sendCode(
      { apiId: client.apiId, apiHash: client.apiHash },
      phone
    );
    pendingLogins.set(userId, { phone, phoneCodeHash, session: sessionOf(client) });
    setTimeout(() => pendingLogins.delete(userId), LOGIN_MINUTES * 60 * 1000).unref();
  } finally {
    await client.disconnect();
  }
}

export async function finishLogin(userId: string, phoneCode: string): Promise<string> {
  const login = pendingLogins.get(userId);
  if (!login) throw new HttpError(400, 'The code is too old. Please ask for a new one.');
  const client = await connect(login.session);
  try {
    await client.invoke(
      new Api.auth.SignIn({ phoneNumber: login.phone, phoneCodeHash: login.phoneCodeHash, phoneCode })
    );
    pendingLogins.delete(userId);
    return encryptSession(sessionOf(client), userId, required('ENCRYPTION_SECRET'));
  } finally {
    await client.disconnect();
  }
}

export async function withTelegram<Result>(
  userId: string,
  work: (client: TelegramClient, connection: TelegramConnection) => Promise<Result>
): Promise<Result> {
  const connection = await findTelegramConnection(userId);
  if (!connection) throw new HttpError(400, 'Connect Telegram first.');
  const session = decryptSession(connection.encrypted_session, userId, required('ENCRYPTION_SECRET'));
  const client = await connect(session);
  try {
    return await work(client, connection);
  } finally {
    await client.disconnect();
  }
}

function nameOf(sender: unknown): string {
  const { firstName, lastName, title } = (sender ?? {}) as Record<string, string | undefined>;
  return [firstName, lastName].filter(Boolean).join(' ') || title || 'Unknown';
}

export async function fetchRecentMessages(
  client: TelegramClient,
  wanted: TelegramConnection,
  limit = 10
): Promise<IncomingMessage[]> {
  const messages: IncomingMessage[] = [];

  for (const dialog of await client.getDialogs({ limit })) {
    const type = dialog.isGroup ? 'group' : dialog.isChannel ? 'channel' : 'dm';
    const allowed = { dm: wanted.sync_dms, group: wanted.sync_groups, channel: wanted.sync_channels };
    if (!allowed[type]) continue;

    const chat = dialog.title || dialog.name || 'Unknown chat';
    for (const item of await client.getMessages(dialog.inputEntity, { limit: MESSAGES_PER_CHAT })) {
      if (!item.message) continue;
      const username = (item.sender as { username?: string } | undefined)?.username;
      messages.push({
        source: 'telegram',
        telegram_msg_id: `${dialog.id}_${item.id}`,
        chat_type: type,
        chat_name: chat,
        sender_name: nameOf(item.sender).slice(0, 200),
        sender_email: username ? `@${username}` : 'Telegram',
        sender_username: username,
        subject: type === 'dm' ? `Chat with ${chat}` : chat,
        body: item.message.slice(0, 10_000),
        created_at: new Date(item.date * 1000).toISOString(),
      });
      if (messages.length === limit) return messages;
    }
  }
  return messages;
}

export async function sendReply(client: TelegramClient, telegramId: string, text: string): Promise<void> {
  const split = telegramId.lastIndexOf('_');
  const chatId = telegramId.slice(0, split);
  const dialogs = await client.getDialogs({ limit: 50 });
  const chat = dialogs.find((dialog) => dialog.id?.toString() === chatId);
  if (!chat) throw new HttpError(404, 'This chat was not found. Please get new messages and try again.');
  await client.sendMessage(chat.inputEntity, { message: text, replyTo: Number(telegramId.slice(split + 1)) });
}
