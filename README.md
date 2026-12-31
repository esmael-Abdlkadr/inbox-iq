# Inbox IQ

AI reads your messages, sorts them into sales, support and spam, and writes down who, what and when.

**Try it: [inbox-iq-rho.vercel.app](https://inbox-iq-rho.vercel.app)**

Click "Try it without an account". You get an inbox with made-up messages. Two of them are not sorted yet, so you can watch the AI do it, or write your own message.

![The overview page](docs/overview.png)

## What it does

- **Sorts messages** into sales, support or spam, and says why in one or two sentences.
- **Pulls out the facts:** people, companies, dates, amounts, how urgent it is, and what to do next.
- **Shows what needs an answer today,** and leaves urgent-looking spam out of that list.
- **Counts** categories, urgency, sources and companies.
- **Is honest when the AI fails.** The message is saved as "Not sorted". It never gets an invented category.

![A sorted message](docs/message.png)

## How it works

```mermaid
flowchart LR
  Pasted[Pasted message] --> Server
  Gmail -->|your own copy| Server
  Telegram -->|your own copy| Server
  Server[Next.js server] -->|LangChain, fixed answer format| Gemini
  Gemini -->|category and facts| Server
  Server --> DB[(Supabase Postgres)]
  DB -->|only your own rows| Pages
```

Built with Next.js 16, TypeScript, Tailwind CSS, Supabase, LangChain and Google Gemini.

- One AI call per message returns the category and the facts together, checked against a [fixed format](lib/ai/analyze.ts). A second model is the backup.
- The text of a message is treated as data. The AI is told not to follow instructions written inside it.
- [Row-level security](supabase/schema.sql) lets people read and delete only their own messages. Only the server can write.
- Gmail access is read-only, and its tokens stay in cookies that page scripts cannot read. Telegram sessions are saved encrypted.

## Limits of the public demo

The demo runs on free plans: each visitor can sort 15 messages a day, and all visitors together 200. Guest inboxes are deleted after 2 days, or when you sign out. Gmail and Telegram are switched off, because nobody should give a demo their real inbox.

## Run it on your computer

You need Node 22, a free Supabase project and a free Gemini key.

1. In Supabase, run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor, and turn on anonymous sign-ins under Authentication.
2. Copy `env.example` to `.env.local` and fill it in.
3. Start the app:

```bash
npm install
npm run dev
```

Open http://localhost:3000. Run the tests with `npm test`.

To connect your own Gmail, turn on Google sign-in in Supabase, make a Google OAuth client with the address `/api/gmail/callback`, and fill in the Gmail values.

## What is not tested

The Gmail and Telegram connections were rewritten for this version. Their message reading and encryption have tests, but they were not tried with a real account. Telegram login also needs one server that keeps running, so it does not fit serverless hosting.
