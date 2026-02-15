create extension if not exists pgcrypto;

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  created_at timestamptz not null default now()
);

create table if not exists public.campaign_members (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('dm', 'player', 'observer')),
  created_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 64),
  type text not null check (type in ('public', 'dm')),
  created_at timestamptz not null default now()
);

create unique index if not exists channels_campaign_name_idx
  on public.channels (campaign_id, lower(name));

create table if not exists public.dice_rolls (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  channel_id uuid not null references public.channels(id) on delete cascade,
  roller_id uuid not null references auth.users(id) on delete cascade,
  formula text not null,
  result_json jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  channel_id uuid not null references public.channels(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  content_md text not null check (char_length(content_md) between 1 and 4000),
  meta_json jsonb,
  created_at timestamptz not null default now()
);

create index if not exists messages_channel_created_idx
  on public.messages (channel_id, created_at asc);

create index if not exists dice_rolls_channel_created_idx
  on public.dice_rolls (channel_id, created_at asc);

alter table public.campaigns enable row level security;
alter table public.campaign_members enable row level security;
alter table public.channels enable row level security;
alter table public.messages enable row level security;
alter table public.dice_rolls enable row level security;

create policy "campaigns_select_member" on public.campaigns
for select using (
  exists (
    select 1
    from public.campaign_members cm
    where cm.campaign_id = campaigns.id
      and cm.user_id = auth.uid()
  )
);

create policy "campaigns_insert_owner" on public.campaigns
for insert with check (owner_id = auth.uid());

create policy "campaigns_update_owner" on public.campaigns
for update using (owner_id = auth.uid())
with check (owner_id = auth.uid());

create policy "campaign_members_select_member" on public.campaign_members
for select using (
  user_id = auth.uid()
  or exists (
    select 1
    from public.campaign_members cm
    where cm.campaign_id = campaign_members.campaign_id
      and cm.user_id = auth.uid()
  )
);

create policy "campaign_members_insert_self_or_dm" on public.campaign_members
for insert with check (
  user_id = auth.uid()
  or exists (
    select 1
    from public.campaign_members cm
    where cm.campaign_id = campaign_members.campaign_id
      and cm.user_id = auth.uid()
      and cm.role = 'dm'
  )
);

create policy "channels_select_member" on public.channels
for select using (
  exists (
    select 1
    from public.campaign_members cm
    where cm.campaign_id = channels.campaign_id
      and cm.user_id = auth.uid()
      and (
        channels.type <> 'dm'
        or cm.role = 'dm'
      )
  )
);

create policy "channels_insert_dm" on public.channels
for insert with check (
  exists (
    select 1
    from public.campaign_members cm
    where cm.campaign_id = channels.campaign_id
      and cm.user_id = auth.uid()
      and cm.role = 'dm'
  )
);

create policy "messages_select_member" on public.messages
for select using (
  exists (
    select 1
    from public.campaign_members cm
    join public.channels ch on ch.id = messages.channel_id
    where cm.campaign_id = messages.campaign_id
      and cm.user_id = auth.uid()
      and (
        ch.type <> 'dm'
        or cm.role = 'dm'
      )
  )
);

create policy "messages_insert_member" on public.messages
for insert with check (
  author_id = auth.uid()
  and exists (
    select 1
    from public.campaign_members cm
    join public.channels ch on ch.id = messages.channel_id
    where cm.campaign_id = messages.campaign_id
      and cm.user_id = auth.uid()
      and (
        ch.type <> 'dm'
        or cm.role = 'dm'
      )
  )
);

create policy "dice_rolls_select_member" on public.dice_rolls
for select using (
  exists (
    select 1
    from public.campaign_members cm
    join public.channels ch on ch.id = dice_rolls.channel_id
    where cm.campaign_id = dice_rolls.campaign_id
      and cm.user_id = auth.uid()
      and (
        ch.type <> 'dm'
        or cm.role = 'dm'
      )
  )
);

create policy "dice_rolls_insert_member" on public.dice_rolls
for insert with check (
  roller_id = auth.uid()
  and exists (
    select 1
    from public.campaign_members cm
    join public.channels ch on ch.id = dice_rolls.channel_id
    where cm.campaign_id = dice_rolls.campaign_id
      and cm.user_id = auth.uid()
      and (
        ch.type <> 'dm'
        or cm.role = 'dm'
      )
  )
);
