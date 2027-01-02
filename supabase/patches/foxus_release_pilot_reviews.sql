create table public.foxus_release_reviews_v1 (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 release_version text not null check (release_version = 'foxus-2027-01-v1'),
 rating smallint not null check (rating between 1 and 5),
 features text[] not null default '{}'::text[] check (cardinality(features) <= 13 and array_position(features,null) is null and features <@ array['design','space','timer','sounds','todo','goal','stats','friends','ranking','pods','profile','themes','offline']::text[]),
 comment text not null default '' check (char_length(comment) <= 1000),
 created_at timestamptz not null default now(),
 primary key (user_id,release_version)
);
alter table public.foxus_release_reviews_v1 enable row level security;
revoke all on table public.foxus_release_reviews_v1 from public, anon, authenticated;
grant insert (release_version,rating,features,comment) on table public.foxus_release_reviews_v1 to authenticated;
grant select on table public.foxus_release_reviews_v1 to authenticated;
create policy "pilot viro may submit own release review" on public.foxus_release_reviews_v1 for insert to authenticated
with check ((select auth.uid()) = '144a1669-c757-45b1-b1fe-c41c70de2eec'::uuid and user_id = (select auth.uid()));
create policy "foxus admin may read release reviews" on public.foxus_release_reviews_v1 for select to authenticated
using ((select auth.uid()) = '7af8edaa-f514-43ef-9b6b-00a81b77a4c1'::uuid);
insert into foxus_pods_private.pilot_users (user_id)
select user_id from public.viro_profiles where user_id = '7af8edaa-f514-43ef-9b6b-00a81b77a4c1'::uuid and username = 'foxus'
on conflict do nothing;