-- Yoru · 2/4 · Anime metadata cache, the user library and playback progress.

create type public.library_status as enum ('watching', 'completed', 'planned', 'paused', 'dropped');

-- ---------------------------------------------------------------------------
-- Anime: a snapshot of AniList metadata, so libraries and the activity feed
-- can render posters and titles without another AniList request.
-- Readable by everyone. Written only by the server (service role), from data
-- it fetched from AniList itself, so users cannot plant fake titles.
-- ---------------------------------------------------------------------------
create table public.anime (
  id integer primary key check (id > 0), -- AniList media ID
  title text not null check (char_length(title) between 1 and 500),
  title_romaji text not null check (char_length(title_romaji) between 1 and 500),
  title_native text,
  cover_image text not null check (cover_image ~ '^https://'),
  banner_image text check (banner_image is null or banner_image ~ '^https://'),
  color text check (color is null or color ~ '^#[0-9a-fA-F]{6}$'),
  genres text[] not null default '{}',
  format text,            -- AniList MediaFormat (TV, MOVIE, OVA, …)
  status text,            -- AniList MediaStatus (RELEASING, FINISHED, …)
  episodes integer check (episodes is null or episodes > 0), -- null while unknown
  season_year smallint,
  average_score smallint check (average_score between 0 and 100),
  is_adult boolean not null default false,
  synced_at timestamptz not null default now()
);

comment on table public.anime is 'AniList metadata snapshot. Written by the server with the service role only.';

alter table public.anime enable row level security;

create policy "Anime metadata is public"
on public.anime for select to anon, authenticated
using (true);

revoke insert, update, delete, truncate on public.anime from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Library entries: one row per user and title. Covers the watchlist
-- (status = planned), watching / completed / paused / dropped, favourites,
-- episode count and score.
-- ---------------------------------------------------------------------------
create table public.library_entries (
  user_id text not null default private.requesting_user_id()
    references public.profiles (id) on delete cascade,
  anime_id integer not null references public.anime (id) on delete cascade,
  status public.library_status not null default 'planned',
  progress integer not null default 0 check (progress >= 0), -- episodes watched
  score smallint check (score between 1 and 100),            -- AniList-style 100-point
  is_favorite boolean not null default false,
  rewatch_count smallint not null default 0 check (rewatch_count >= 0),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, anime_id)
);

create index library_entries_anime_idx on public.library_entries (anime_id);
create index library_entries_user_status_idx on public.library_entries (user_id, status, updated_at desc);
create index library_entries_user_favorites_idx on public.library_entries (user_id) where is_favorite;

-- Keep progress consistent with the title's episode count and fill dates.
create function private.normalize_library_entry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  total integer;
begin
  select a.episodes into total from public.anime a where a.id = new.anime_id;

  if total is not null and new.progress > total then
    raise exception 'progress % exceeds the % episodes of anime %', new.progress, total, new.anime_id
      using errcode = 'check_violation';
  end if;

  -- Completing a title with a known length marks every episode watched.
  if new.status = 'completed' and total is not null then
    new.progress := total;
  end if;

  if new.started_at is null and (new.progress > 0 or new.status in ('watching', 'completed')) then
    new.started_at := now();
  end if;

  if new.status = 'completed'
     and (tg_op = 'INSERT' or old.status is distinct from 'completed') then
    new.completed_at := coalesce(new.completed_at, now());
  end if;

  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;

  return new;
end;
$$;

create trigger library_entries_normalize
before insert or update on public.library_entries
for each row execute function private.normalize_library_entry();

-- ---------------------------------------------------------------------------
-- Episode progress: resume position per episode. Private to the owner.
-- ---------------------------------------------------------------------------
create table public.episode_progress (
  user_id text not null default private.requesting_user_id()
    references public.profiles (id) on delete cascade,
  anime_id integer not null references public.anime (id) on delete cascade,
  episode integer not null check (episode > 0),
  position_seconds numeric(8, 2) not null default 0 check (position_seconds >= 0),
  duration_seconds numeric(8, 2) check (duration_seconds is null or duration_seconds > 0),
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, anime_id, episode),
  constraint episode_progress_within_duration
    check (duration_seconds is null or position_seconds <= duration_seconds)
);

-- "Continue watching": most recent first.
create index episode_progress_recent_idx on public.episode_progress (user_id, updated_at desc);
create index episode_progress_anime_idx on public.episode_progress (anime_id);

create trigger episode_progress_set_updated_at
before update on public.episode_progress
for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.library_entries enable row level security;
alter table public.episode_progress enable row level security;

revoke all on public.library_entries, public.episode_progress from anon;

-- library_entries: the owner manages them; others see them per activity_visibility.
create policy "Libraries are visible according to activity visibility"
on public.library_entries for select to authenticated
using (
  user_id = (select private.requesting_user_id())
  or private.can_view_activity(user_id)
);

create policy "Users add titles to their own library"
on public.library_entries for insert to authenticated
with check (user_id = (select private.requesting_user_id()));

create policy "Users update their own library"
on public.library_entries for update to authenticated
using (user_id = (select private.requesting_user_id()))
with check (user_id = (select private.requesting_user_id()));

create policy "Users remove titles from their own library"
on public.library_entries for delete to authenticated
using (user_id = (select private.requesting_user_id()));

revoke update on public.library_entries from authenticated;
grant update (status, progress, score, is_favorite, rewatch_count, started_at, completed_at)
  on public.library_entries to authenticated;

-- episode_progress: owner only.
create policy "Users read their own playback progress"
on public.episode_progress for select to authenticated
using (user_id = (select private.requesting_user_id()));

create policy "Users save their own playback progress"
on public.episode_progress for insert to authenticated
with check (user_id = (select private.requesting_user_id()));

create policy "Users update their own playback progress"
on public.episode_progress for update to authenticated
using (user_id = (select private.requesting_user_id()))
with check (user_id = (select private.requesting_user_id()));

create policy "Users clear their own playback progress"
on public.episode_progress for delete to authenticated
using (user_id = (select private.requesting_user_id()));

revoke update on public.episode_progress from authenticated;
grant update (position_seconds, duration_seconds, completed) on public.episode_progress to authenticated;
