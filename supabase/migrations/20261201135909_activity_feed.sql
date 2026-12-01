-- Yoru · 3/4 · Activity feed and likes.
--
-- Activity is written by the database, never by clients: a trigger on
-- library_entries records "started", "watched episode N" and "completed".
-- That keeps the feed truthful to what is in the library. Users can add a
-- note to their own activity, or delete it.

create type public.activity_kind as enum ('started', 'watched', 'completed');

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles (id) on delete cascade,
  anime_id integer not null references public.anime (id) on delete cascade,
  kind public.activity_kind not null,
  episode integer check (episode is null or episode > 0),
  note text not null default '' check (char_length(note) <= 280),
  like_count integer not null default 0 check (like_count >= 0),
  created_at timestamptz not null default now()
);

create index activities_user_recent_idx on public.activities (user_id, created_at desc);
create index activities_anime_idx on public.activities (anime_id);
create index activities_recent_idx on public.activities (created_at desc);

create table public.activity_likes (
  activity_id uuid not null references public.activities (id) on delete cascade,
  user_id text not null default private.requesting_user_id()
    references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (activity_id, user_id)
);

create index activity_likes_user_idx on public.activity_likes (user_id);

-- ---------------------------------------------------------------------------
-- Record activity from library changes.
-- ---------------------------------------------------------------------------
create function private.record_library_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'completed' then
      insert into public.activities (user_id, anime_id, kind, episode)
      values (new.user_id, new.anime_id, 'completed', nullif(new.progress, 0));
    elsif new.status = 'watching' or new.progress > 0 then
      insert into public.activities (user_id, anime_id, kind, episode)
      values (new.user_id, new.anime_id, 'started', greatest(new.progress, 1));
    end if;
    return new;
  end if;

  -- A correction (progress went down): drop activity that no longer holds.
  if new.progress < old.progress then
    delete from public.activities a
    where a.user_id = new.user_id
      and a.anime_id = new.anime_id
      and (a.kind = 'completed' or (a.kind = 'watched' and a.episode > new.progress));
  end if;

  if new.status = 'completed' and old.status is distinct from 'completed' then
    insert into public.activities (user_id, anime_id, kind, episode)
    values (new.user_id, new.anime_id, 'completed', nullif(new.progress, 0));
  elsif new.progress > old.progress then
    insert into public.activities (user_id, anime_id, kind, episode)
    values (
      new.user_id, new.anime_id,
      case when old.progress = 0 then 'started' else 'watched' end::public.activity_kind,
      new.progress
    );
  elsif new.status = 'watching' and old.status is distinct from 'watching' and old.progress = 0 then
    insert into public.activities (user_id, anime_id, kind, episode)
    values (new.user_id, new.anime_id, 'started', 1);
  end if;

  return new;
end;
$$;

create trigger library_entries_record_activity
after insert or update of status, progress on public.library_entries
for each row execute function private.record_library_activity();

-- Keep activities.like_count in step with activity_likes.
create function private.sync_like_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.activities set like_count = like_count + 1 where id = new.activity_id;
  else
    update public.activities set like_count = greatest(like_count - 1, 0) where id = old.activity_id;
  end if;
  return null;
end;
$$;

create trigger activity_likes_sync_count
after insert or delete on public.activity_likes
for each row execute function private.sync_like_count();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.activities enable row level security;
alter table public.activity_likes enable row level security;

revoke all on public.activities, public.activity_likes from anon;

-- activities: visible per the owner's activity_visibility. No insert policy:
-- only the trigger above creates them.
create policy "Activity is visible according to activity visibility"
on public.activities for select to authenticated
using (
  user_id = (select private.requesting_user_id())
  or private.can_view_activity(user_id)
);

create policy "Users edit the note on their own activity"
on public.activities for update to authenticated
using (user_id = (select private.requesting_user_id()))
with check (user_id = (select private.requesting_user_id()));

create policy "Users delete their own activity"
on public.activities for delete to authenticated
using (user_id = (select private.requesting_user_id()));

revoke insert, update on public.activities from authenticated;
grant update (note) on public.activities to authenticated;

-- activity_likes: you can like activity you can see. Likes are visible to
-- anyone who can see the activity.
create policy "Likes are visible with their activity"
on public.activity_likes for select to authenticated
using (exists (select 1 from public.activities a where a.id = activity_id));

create policy "Users like activity they can see"
on public.activity_likes for insert to authenticated
with check (
  user_id = (select private.requesting_user_id())
  and exists (select 1 from public.activities a where a.id = activity_id)
);

create policy "Users remove their own likes"
on public.activity_likes for delete to authenticated
using (user_id = (select private.requesting_user_id()));

revoke update on public.activity_likes from authenticated;
