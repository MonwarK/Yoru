-- Yoru · 1/4 · Identity, profiles, preferences and the social graph.
--
-- Identity comes from Clerk through Supabase third-party auth. The Clerk user
-- ID is the JWT `sub` claim, so user IDs are text (e.g. "user_2abc…"), not
-- auth.users UUIDs. Every user-owned row is keyed by that ID and protected by
-- Row Level Security.

-- ---------------------------------------------------------------------------
-- Private schema: helpers used by policies and triggers. It is not exposed
-- through the Data API, so none of these functions can be called over REST.
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
alter default privileges in schema private revoke execute on functions from public;

-- The signed-in Clerk user, or null for anonymous requests.
create function private.requesting_user_id()
returns text
language sql
stable
set search_path = ''
as $$
  select nullif(auth.jwt() ->> 'sub', '')
$$;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
-- public:  any signed-in user · friends: accepted friends only · private: only you
create type public.visibility as enum ('public', 'friends', 'private');
create type public.title_language as enum ('english', 'romaji', 'native');
create type public.friendship_status as enum ('pending', 'accepted');

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id text primary key default private.requesting_user_id() check (id <> ''),
  handle text not null unique check (handle ~ '^[a-z0-9._]{3,30}$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  bio text not null default '' check (char_length(bio) <= 280),
  status text not null default '' check (char_length(status) <= 180),
  avatar_url text check (avatar_url is null or avatar_url ~ '^https://'),
  avatar_color text not null default '#513d72' check (avatar_color ~ '^#[0-9a-fA-F]{6}$'),
  favorite_genre text check (char_length(favorite_genre) <= 40),
  -- Who can see this profile (name, handle, bio, status).
  profile_visibility public.visibility not null default 'public',
  -- Who can see this user's library, activity feed and achievements.
  activity_visibility public.visibility not null default 'friends',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'One row per Clerk user. id is the Clerk user ID (JWT sub).';

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Preferences (private to the owner; created automatically with the profile)
-- ---------------------------------------------------------------------------
create table public.user_preferences (
  user_id text primary key default private.requesting_user_id()
    references public.profiles (id) on delete cascade,
  autoplay boolean not null default true,
  auto_next_episode boolean not null default true,
  skip_intro boolean not null default false,
  playback_rate numeric(3, 2) not null default 1.00 check (playback_rate between 0.25 and 3.00),
  volume numeric(3, 2) not null default 1.00 check (volume between 0 and 1),
  subtitle_language text check (subtitle_language ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$'),
  audio_language text check (audio_language ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$'),
  title_language public.title_language not null default 'english',
  show_adult_content boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger user_preferences_set_updated_at
before update on public.user_preferences
for each row execute function private.set_updated_at();

create function private.create_default_preferences()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_preferences (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger profiles_create_preferences
after insert on public.profiles
for each row execute function private.create_default_preferences();

-- ---------------------------------------------------------------------------
-- Friendships: one row per pair. Pending = request, accepted = friends.
-- Declining, cancelling and unfriending all delete the row.
-- ---------------------------------------------------------------------------
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id text not null default private.requesting_user_id()
    references public.profiles (id) on delete cascade,
  addressee_id text not null references public.profiles (id) on delete cascade,
  status public.friendship_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint friendships_not_self check (requester_id <> addressee_id)
);

-- At most one row per pair, whichever direction it was sent in.
create unique index friendships_pair_key
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index friendships_requester_idx on public.friendships (requester_id, status);
create index friendships_addressee_idx on public.friendships (addressee_id, status);

create function private.set_friendship_responded_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    new.responded_at := now();
  end if;
  return new;
end;
$$;

create trigger friendships_set_responded_at
before update on public.friendships
for each row execute function private.set_friendship_responded_at();

-- ---------------------------------------------------------------------------
-- Blocks: hide your profile and activity from someone and stop their requests.
-- ---------------------------------------------------------------------------
create table public.user_blocks (
  blocker_id text not null default private.requesting_user_id()
    references public.profiles (id) on delete cascade,
  blocked_id text not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint user_blocks_not_self check (blocker_id <> blocked_id)
);

create index user_blocks_blocked_idx on public.user_blocks (blocked_id);

-- Blocking someone ends any friendship or pending request with them.
create function private.end_friendship_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.friendships
  where least(requester_id, addressee_id) = least(new.blocker_id, new.blocked_id)
    and greatest(requester_id, addressee_id) = greatest(new.blocker_id, new.blocked_id);
  return new;
end;
$$;

create trigger user_blocks_end_friendship
after insert on public.user_blocks
for each row execute function private.end_friendship_on_block();

-- ---------------------------------------------------------------------------
-- Access helpers. SECURITY DEFINER so they can read friendships and blocks
-- without recursing through those tables' own policies.
-- ---------------------------------------------------------------------------
create function private.are_friends(a text, b text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and least(f.requester_id, f.addressee_id) = least(a, b)
      and greatest(f.requester_id, f.addressee_id) = greatest(a, b)
  )
$$;

-- True when either user has blocked the other.
create function private.is_blocked_between(a text, b text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_blocks ub
    where (ub.blocker_id = a and ub.blocked_id = b)
       or (ub.blocker_id = b and ub.blocked_id = a)
  )
$$;

-- Can the signed-in user see something `owner` shared at `level`?
-- Owners always see their own data; someone the owner blocked never does.
create function private.can_view(owner text, level public.visibility)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when private.requesting_user_id() is null then false
    when owner = private.requesting_user_id() then true
    when exists (
      select 1 from public.user_blocks ub
      where ub.blocker_id = owner and ub.blocked_id = private.requesting_user_id()
    ) then false
    when level = 'public' then true
    when level = 'friends' then private.are_friends(owner, private.requesting_user_id())
    else false
  end
$$;

-- Profiles are also visible to the other side of a pending request, so an
-- incoming request from a friends-only profile still shows who sent it.
create function private.can_view_profile(owner text, level public.visibility)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.can_view(owner, level)
    or (
      private.requesting_user_id() is not null
      and not exists (
        select 1 from public.user_blocks ub
        where ub.blocker_id = owner and ub.blocked_id = private.requesting_user_id()
      )
      and exists (
        select 1 from public.friendships f
        where least(f.requester_id, f.addressee_id) = least(owner, private.requesting_user_id())
          and greatest(f.requester_id, f.addressee_id) = greatest(owner, private.requesting_user_id())
      )
    )
$$;

-- Library, activity and achievements follow the owner's activity_visibility.
create function private.can_view_activity(owner text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select private.can_view(p.id, p.activity_visibility) from public.profiles p where p.id = owner),
    false
  )
$$;

grant execute on function
  private.requesting_user_id(),
  private.are_friends(text, text),
  private.is_blocked_between(text, text),
  private.can_view(text, public.visibility),
  private.can_view_profile(text, public.visibility),
  private.can_view_activity(text)
to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.friendships enable row level security;
alter table public.user_blocks enable row level security;

-- Anonymous visitors get nothing from user tables.
revoke all on public.profiles, public.user_preferences, public.friendships, public.user_blocks from anon;

-- profiles
create policy "Profiles are visible according to their visibility"
on public.profiles for select to authenticated
using (private.can_view_profile(id, profile_visibility));

create policy "Users create their own profile"
on public.profiles for insert to authenticated
with check (id = (select private.requesting_user_id()));

create policy "Users update their own profile"
on public.profiles for update to authenticated
using (id = (select private.requesting_user_id()))
with check (id = (select private.requesting_user_id()));

create policy "Users delete their own profile"
on public.profiles for delete to authenticated
using (id = (select private.requesting_user_id()));

revoke update on public.profiles from authenticated;
grant update (
  handle, display_name, bio, status, avatar_url, avatar_color, favorite_genre,
  profile_visibility, activity_visibility
) on public.profiles to authenticated;

-- user_preferences (owner only)
create policy "Users read their own preferences"
on public.user_preferences for select to authenticated
using (user_id = (select private.requesting_user_id()));

create policy "Users create their own preferences"
on public.user_preferences for insert to authenticated
with check (user_id = (select private.requesting_user_id()));

create policy "Users update their own preferences"
on public.user_preferences for update to authenticated
using (user_id = (select private.requesting_user_id()))
with check (user_id = (select private.requesting_user_id()));

revoke update on public.user_preferences from authenticated;
grant update (
  autoplay, auto_next_episode, skip_intro, playback_rate, volume,
  subtitle_language, audio_language, title_language, show_adult_content
) on public.user_preferences to authenticated;

-- friendships
create policy "Both sides can see a friendship or request"
on public.friendships for select to authenticated
using ((select private.requesting_user_id()) in (requester_id, addressee_id));

-- You can only send a request as yourself, to a profile you can see,
-- when neither of you has blocked the other.
create policy "Users send friend requests to visible profiles"
on public.friendships for insert to authenticated
with check (
  requester_id = (select private.requesting_user_id())
  and status = 'pending'
  and exists (select 1 from public.profiles p where p.id = addressee_id)
  and not private.is_blocked_between(requester_id, addressee_id)
);

-- Only the recipient can accept, and accepting is the only allowed change.
create policy "Recipients accept pending requests"
on public.friendships for update to authenticated
using (addressee_id = (select private.requesting_user_id()) and status = 'pending')
with check (addressee_id = (select private.requesting_user_id()) and status = 'accepted');

revoke update on public.friendships from authenticated;
grant update (status) on public.friendships to authenticated;

-- Decline (recipient), cancel (sender) and unfriend (either side).
create policy "Either side can remove a friendship or request"
on public.friendships for delete to authenticated
using ((select private.requesting_user_id()) in (requester_id, addressee_id));

-- user_blocks (only the blocker sees and manages their blocks)
create policy "Users see who they blocked"
on public.user_blocks for select to authenticated
using (blocker_id = (select private.requesting_user_id()));

create policy "Users block others"
on public.user_blocks for insert to authenticated
with check (blocker_id = (select private.requesting_user_id()));

create policy "Users unblock others"
on public.user_blocks for delete to authenticated
using (blocker_id = (select private.requesting_user_id()));

revoke update on public.user_blocks from authenticated;
