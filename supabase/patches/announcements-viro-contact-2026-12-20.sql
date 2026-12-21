-- Study with Viro: extend the existing announcements feature without replacing its data.
-- Existing viro_announcements rows and the Viro-only write policies are preserved.

alter table public.viro_announcements
  add column if not exists type text not null default 'general',
  add column if not exists is_archived boolean not null default false,
  add column if not exists published_at timestamptz,
  add column if not exists expires_at timestamptz,
  add column if not exists link_url text;

update public.viro_announcements
set published_at = created_at
where is_published = true and published_at is null;

alter table public.viro_announcements
  drop constraint if exists viro_announcements_type_check,
  add constraint viro_announcements_type_check
    check (type in ('general','update','important','urgent')),
  drop constraint if exists viro_announcements_link_url_check,
  add constraint viro_announcements_link_url_check
    check (link_url is null or link_url ~* '^https?://');

create index if not exists viro_announcements_feed_idx
  on public.viro_announcements (is_published, is_archived, published_at desc);

create table if not exists public.viro_announcement_reads (
  announcement_id uuid not null
    references public.viro_announcements(id) on delete cascade,
  user_id uuid not null
    references auth.users(id) on delete cascade,
  read_at timestamptz,
  popup_dismissed_at timestamptz,
  banner_dismissed_at timestamptz,
  primary key (announcement_id, user_id)
);

create index if not exists viro_announcement_reads_user_idx
  on public.viro_announcement_reads (user_id, announcement_id);

alter table public.viro_announcement_reads enable row level security;

drop policy if exists "Published announcements are readable by everyone"
  on public.viro_announcements;

create policy "Published announcements are readable by everyone"
on public.viro_announcements
for select
to anon, authenticated
using (
  (
    is_published = true
    and is_archived = false
    and (expires_at is null or expires_at > now())
  )
  or (select auth.uid()) = '144a1669-c757-45b1-b1fe-c41c70de2eec'::uuid
);

-- Existing INSERT / UPDATE / DELETE policies remain Viro-only.
-- Remove table-level privileges that bypass row policies (notably TRUNCATE).
revoke insert, update, delete, truncate, references, trigger
  on public.viro_announcements from public, anon;
grant select on public.viro_announcements to anon;
grant select, insert, update, delete
  on public.viro_announcements to authenticated;
revoke truncate, references, trigger
  on public.viro_announcements from authenticated;

grant select, insert, update on public.viro_announcement_reads to authenticated;
revoke delete, truncate, references, trigger on public.viro_announcement_reads from authenticated;
revoke all on public.viro_announcement_reads from public, anon;

drop policy if exists "Users can read own announcement states"
  on public.viro_announcement_reads;
create policy "Users can read own announcement states"
on public.viro_announcement_reads
for select
to authenticated
using (
  user_id = (select auth.uid())
  or (select auth.uid()) = '144a1669-c757-45b1-b1fe-c41c70de2eec'::uuid
);

drop policy if exists "Users can insert own announcement states"
  on public.viro_announcement_reads;
create policy "Users can insert own announcement states"
on public.viro_announcement_reads
for insert
to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "Users can update own announcement states"
  on public.viro_announcement_reads;
create policy "Users can update own announcement states"
on public.viro_announcement_reads
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
