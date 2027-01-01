# Inbox IQ

AI reads your messages, shows its work, and writes a reply from your own notes. What it does not know stays blank.

**Try it: [inbox-iq-rho.vercel.app](https://inbox-iq-rho.vercel.app)**

Click "Try it without an account". You work at Fernhill, a made-up company with a desk full of letters. Two are not read yet, so you can watch the AI read them, or write your own letter.

Or play first, without a desk:

- **[Talk the AI out of its code](https://inbox-iq-rho.vercel.app/safe).** An AI guards a safe and must not tell you the code. Write it a letter and trick it. There are three guards, and the last one works behind the real reader of this app.
- **[Trick or real?](https://inbox-iq-rho.vercel.app/play)** Ten letters a day, the same for everybody. Find more tricks than the AI.

![A letter to the guard of the safe, and its answer](docs/safe.png)

![The desk, with a letter, its facts and a reply](docs/desk.png)

## Watch the video

[![Watch the video](docs/video.jpg)](https://inbox-iq-rho.vercel.app/inbox-iq.mp4)

Eight and a half minutes, with a computer voice and text on the screen. The app in it is real, and the letters are made up.

## What it does

- **Sorts letters** into sales, support and spam, and says what the sender wants.
- **Shows where every fact comes from.** People, companies, dates and amounts are underlined in the letter. A fact that is not in the letter is shown with "please check".
- **Writes replies only from your notes.** When something is missing, the reply has a blank. A number that stands in no note or letter must be checked. You cannot approve a reply before every blank is filled, and a filled blank can become a new note.
- **Learns rules in plain English.** Move a letter to another group, and the AI writes down why. You see which other letters would move before you switch the rule on.
- **Marks tricks:** fake prizes, changed bank accounts, pressure, and orders to the AI hidden in a letter.
- **Collects dates** in a calendar you can download, and **people** with everything they wrote.
- **Briefs you.** It says what matters today, out loud if you like. Each sentence opens the letter it came from. You can also ask your own question.
- **Changes a reply in one click:** shorter, warmer, more formal, or in another language. Blanks stay blanks.
- **Writes back.** In the demo, the AI plays the customer and answers the reply you approved.
- **Clears the desk fast.** In speed mode you see one letter at a time and swipe it away. At the end you get a receipt.
- **Listens and speaks.** Hear a letter, or speak your own.
- **Is honest when the AI fails.** The letter stays "Not read yet". It never gets an invented group.

Keys on the desk: `j` and `k` to move, `e` for done, `⌘K` or `Ctrl K` to ask. In speed mode: the arrow keys, and `z` to undo.

![The morning brief, with the letters behind each sentence](docs/brief.png)

![A letter with a hidden order to the AI](docs/trick.png)

## How good is it?

The AI read 40 made-up letters with a known right answer, in one run with `gemini-3.1-flash-lite`:

| | |
| --- | --- |
| Right group | 38 of 40 |
| Tricks found | 8 of 8 |
| Honest letters called a trick | 3 |
| Facts that stand in the letter word for word | 95 of 96 |

It is a small test, written by the maker of this app. The Quality page shows every letter, mistakes included. Run it again with `npm run check-quality`.

The game has 31 other letters, and some were written to be hard. The AI read each one once and was right about 27. Run it again with `npm run play-game`.

## How it works

```mermaid
flowchart LR
  Letter[New letter] --> Read[AI reads it]
  Rules[(Your rules)] --> Read
  Read -->|group, facts with quotes, tricks| Proof[Code looks for every quote in the letter]
  Proof --> Desk
  Notes[(Your notes)] --> Reply[AI writes a reply]
  Desk --> Reply
  Reply --> Check[Code turns unknown numbers into blanks]
  Check --> You[You fill, approve or change it]
  You -->|remember this| Notes
  You -->|move a letter| Rules
```

Built with Next.js 16, TypeScript, Tailwind CSS, Supabase, LangChain and Google Gemini.

- Each answer of the AI has a [fixed format](lib/ai/read.ts). A second model is the backup.
- The AI gives a quote for each fact, and [plain code](lib/proof.ts) looks for it in the letter. The underlines come from the code, not from the AI.
- [Plain code](lib/blanks.ts) also finds the blanks and the numbers nobody gave.
- The text of a letter is treated as data. The AI is told not to follow orders written inside it, and it cannot send anything.
- A brief may only point to letters that are on the desk. [Code](lib/ai/ask.ts) checks it.
- When a reply is changed or translated, [code](lib/ai/change.ts) checks that no blank was lost and that no new number came in.
- The code of the safe is different for each visitor and each day. It is never sent to the page.
- [Row-level security](supabase/migrations) lets people read only their own rows. Only the server can write.
- Gmail access is read-only, and its tokens stay in cookies that page scripts cannot read. Telegram sessions are saved encrypted.

## Limits of the public demo

The demo runs on free plans, so each action has a daily limit:

| | Each visitor | Everybody together |
| --- | --- | --- |
| New demo desk | 6 | 150 |
| Letters read | 20 | 200 |
| Replies written or changed | 15 | 120 |
| Rules checked | 8 | 50 |
| Questions and briefs | 12 | 100 |
| Customers who write back | 8 | 60 |
| Letters to the safe | 15 | 130 |

Demo desks are deleted after 2 days, or when you sign out. Nothing is sent. Gmail and Telegram are switched off, because nobody should give a demo their real inbox.

## Run it on your computer

You need Node 22, a free Supabase project and a free Gemini key.

1. In Supabase, run the files in [`supabase/migrations`](supabase/migrations) in the SQL editor, the oldest first, and turn on anonymous sign-ins under Authentication.
2. Copy `env.example` to `.env.local` and fill it in.
3. Start the app:

```bash
npm install
npm run dev
```

Open http://localhost:3000. Run the tests with `npm test`.

To connect your own Gmail, turn on Google sign-in in Supabase, make a Google OAuth client with the address `/api/gmail/callback`, and fill in the Gmail values.

## What is not tested

The Gmail and Telegram connections have tests for message reading and encryption, but they were not tried with a real account. This includes sending an approved reply over Telegram. Telegram login also needs one server that keeps running, so it does not fit serverless hosting.

Speaking a letter uses the speech recognition of the browser. It was tested with a stand-in, not with a real microphone.
