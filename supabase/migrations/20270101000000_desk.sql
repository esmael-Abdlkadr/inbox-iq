alter table public.emails
  add column reading jsonb,
  add column draft jsonb,
  add column status text not null default 'open' check (status in ('open', 'done')),
  add column snoozed_until timestamptz,
  add column answer text check (char_length(answer) <= 4000),
  add column handled_at timestamptz,
  add column moved_by_you boolean not null default false,
  add column reply_to uuid references public.emails (id) on delete set null;

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  text text not null check (char_length(text) between 3 and 300),
  created_at timestamptz not null default now()
);

create table public.rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  text text not null check (char_length(text) between 3 and 200),
  category text not null check (category in ('CRM', 'CS', 'Spam')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index emails_reply_to_idx on public.emails (reply_to) where reply_to is not null;
create index notes_user_idx on public.notes (user_id, created_at);
create index rules_user_idx on public.rules (user_id, created_at);

alter table public.notes enable row level security;
alter table public.rules enable row level security;

revoke all on public.notes, public.rules from anon, authenticated;
grant select on public.notes, public.rules to authenticated;
grant all on public.notes, public.rules to service_role;

create policy "People read their own notes" on public.notes
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "People read their own rules" on public.rules
  for select to authenticated using ((select auth.uid()) = user_id);
