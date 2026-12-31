create table public.emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source text not null default 'email' check (source in ('email', 'telegram')),
  gmail_id text,
  telegram_msg_id text,
  chat_type text check (chat_type in ('dm', 'group', 'channel')),
  chat_name text,
  sender_email text not null check (char_length(sender_email) <= 320),
  sender_name text not null default '' check (char_length(sender_name) <= 200),
  sender_username text,
  subject text not null check (char_length(subject) <= 500),
  body text not null default '' check (char_length(body) <= 10000),
  category text check (category in ('CRM', 'CS', 'Spam')),
  confidence real check (confidence between 0 and 1),
  reasoning text,
  entities jsonb,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, gmail_id),
  unique (user_id, telegram_msg_id)
);

create index emails_user_created_idx on public.emails (user_id, created_at desc);

create table public.telegram_connections (
  user_id uuid primary key references auth.users (id) on delete cascade,
  encrypted_session text not null,
  sync_dms boolean not null default true,
  sync_groups boolean not null default true,
  sync_channels boolean not null default true,
  last_sync timestamptz,
  connected_at timestamptz not null default now()
);

create table public.usage_counters (
  day date not null default current_date,
  key text not null,
  count integer not null default 1,
  primary key (day, key)
);

alter table public.emails enable row level security;
alter table public.telegram_connections enable row level security;
alter table public.usage_counters enable row level security;

revoke all on public.emails, public.telegram_connections, public.usage_counters from anon, authenticated;
grant select, delete on public.emails to authenticated;
grant all on public.emails, public.telegram_connections, public.usage_counters to service_role;

create policy "People read their own messages" on public.emails
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "People delete their own messages" on public.emails
  for delete to authenticated using ((select auth.uid()) = user_id);

create function public.count_use(use_key text) returns integer
language sql
security definer
set search_path = ''
as $$
  insert into public.usage_counters (key) values (use_key)
  on conflict (day, key) do update set count = public.usage_counters.count + 1
  returning count;
$$;

create function public.remove_old_guests() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  removed integer;
begin
  delete from auth.users where is_anonymous and created_at < now() - interval '2 days';
  get diagnostics removed = row_count;
  delete from public.usage_counters where day < current_date - 7;
  return removed;
end;
$$;

revoke execute on function public.count_use(text), public.remove_old_guests() from public, anon, authenticated;
grant execute on function public.count_use(text), public.remove_old_guests() to service_role;
