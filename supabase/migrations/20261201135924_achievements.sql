-- Yoru · 4/4 · Achievements.
--
-- Definitions are reference data. Unlocks are recalculated by the database
-- whenever a library entry changes, so they always match the library (a
-- corrected episode count can re-lock an achievement, as in the design).

create type public.achievement_metric as enum (
  'episodes_watched',  -- episodes logged on anything that is not a movie
  'movies_completed',
  'series_completed',  -- completed titles that are not movies
  'genres_explored'    -- distinct genres across titles you have started
);

create table public.achievements (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  description text not null,
  icon text not null,          -- name in src/components/ui/icon.tsx
  metric public.achievement_metric not null,
  goal integer not null check (goal > 0),
  sort_order smallint not null default 0
);

insert into public.achievements (id, name, description, icon, metric, goal, sort_order) values
  ('first-chapter',   'The first chapter', 'Watch your first episode.',    'play',     'episodes_watched', 1,   10),
  ('roll-the-credits','Roll the credits',  'Finish your first movie.',     'check',    'movies_completed', 1,   20),
  ('story-collector', 'Story collector',   'Complete 3 anime series.',     'bookmark', 'series_completed', 3,   30),
  ('century-club',    'Century club',      'Watch 100 series episodes.',   'volume',   'episodes_watched', 100, 40),
  ('world-wanderer',  'World wanderer',    'Explore 4 different genres.',  'arrow',    'genres_explored',  4,   50);

create table public.user_achievements (
  user_id text not null references public.profiles (id) on delete cascade,
  achievement_id text not null references public.achievements (id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create index user_achievements_achievement_idx on public.user_achievements (achievement_id);

-- ---------------------------------------------------------------------------
-- Metrics and recalculation
-- ---------------------------------------------------------------------------
create function private.user_metrics(p_user text)
returns table (metric public.achievement_metric, value bigint)
language sql
stable
security definer
set search_path = ''
as $$
  with entries as (
    select le.status, le.progress, a.format, a.genres
    from public.library_entries le
    join public.anime a on a.id = le.anime_id
    where le.user_id = p_user
  )
  select 'episodes_watched'::public.achievement_metric,
         coalesce(sum(progress) filter (where format is distinct from 'MOVIE'), 0)::bigint
  from entries
  union all
  select 'movies_completed', count(*) filter (where format = 'MOVIE' and status = 'completed')
  from entries
  union all
  select 'series_completed', count(*) filter (where format is distinct from 'MOVIE' and status = 'completed')
  from entries
  union all
  select 'genres_explored', count(distinct g)
  from entries, unnest(genres) as g
  where progress > 0 or status = 'completed'
$$;

create function private.refresh_achievements(p_user text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- The profile is being deleted (cascade): nothing to recalculate.
  if not exists (select 1 from public.profiles where id = p_user) then
    return;
  end if;

  with earned as (
    select ach.id
    from public.achievements ach
    join private.user_metrics(p_user) m on m.metric = ach.metric
    where m.value >= ach.goal
  ),
  removed as (
    delete from public.user_achievements ua
    where ua.user_id = p_user and ua.achievement_id not in (select id from earned)
  )
  insert into public.user_achievements (user_id, achievement_id)
  select p_user, id from earned
  on conflict do nothing;
end;
$$;

create function private.refresh_achievements_on_library_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.refresh_achievements(coalesce(new.user_id, old.user_id));
  return null;
end;
$$;

create trigger library_entries_refresh_achievements
after insert or delete or update of status, progress on public.library_entries
for each row execute function private.refresh_achievements_on_library_change();

-- ---------------------------------------------------------------------------
-- Progress towards every achievement for a user you are allowed to see.
-- Returns no rows for profiles whose activity is hidden from you.
-- Call with: supabase.rpc('achievement_progress', { target: userId })
-- ---------------------------------------------------------------------------
create function public.achievement_progress(target text)
returns table (
  achievement_id text,
  name text,
  description text,
  icon text,
  current bigint,
  goal integer,
  unlocked_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select ach.id, ach.name, ach.description, ach.icon,
         least(m.value, ach.goal)::bigint, ach.goal, ua.unlocked_at
  from public.achievements ach
  join private.user_metrics(target) m on m.metric = ach.metric
  left join public.user_achievements ua on ua.user_id = target and ua.achievement_id = ach.id
  where private.can_view_activity(target)
  order by ach.sort_order
$$;

revoke execute on function public.achievement_progress(text) from public, anon;
grant execute on function public.achievement_progress(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;

create policy "Achievement definitions are public"
on public.achievements for select to anon, authenticated
using (true);

revoke insert, update, delete, truncate on public.achievements from anon, authenticated;

create policy "Unlocks are visible according to activity visibility"
on public.user_achievements for select to authenticated
using (
  user_id = (select private.requesting_user_id())
  or private.can_view_activity(user_id)
);

revoke all on public.user_achievements from anon;
revoke insert, update, delete, truncate on public.user_achievements from authenticated;
