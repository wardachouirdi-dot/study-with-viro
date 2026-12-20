-- Study with Viro: narrowly scoped security patch.
-- Does not alter focus sessions, statistics, goals, streaks, or leaderboard functions.

-- Direct-message rows must belong to an accepted friendship between the two
-- actual participants. The previous predicate compared recipient_id to itself.
drop policy if exists "Friends can read direct messages" on public.viro_direct_messages;

create policy "Friends can read direct messages"
on public.viro_direct_messages
for select
to authenticated
using (
  (
    sender_id = (select auth.uid())
    or recipient_id = (select auth.uid())
  )
  and exists (
    select 1
    from public.viro_friend_requests as fr
    where fr.status = 'accepted'
      and (
        (
          fr.requester_id = public.viro_direct_messages.sender_id
          and fr.recipient_id = public.viro_direct_messages.recipient_id
        )
        or
        (
          fr.requester_id = public.viro_direct_messages.recipient_id
          and fr.recipient_id = public.viro_direct_messages.sender_id
        )
      )
  )
);

-- Trigger-only function: the existing auth.users trigger can still invoke it,
-- but API roles must not be able to call it as an RPC.
revoke all privileges on function public.handle_new_user()
  from public, anon, authenticated;

-- These two functions validate auth.uid() internally and are used by signed-in
-- clients only. Remove the accidental anon/PUBLIC execution grant.
revoke all privileges on function public.viro_get_notifications(integer)
  from public, anon;
grant execute on function public.viro_get_notifications(integer)
  to authenticated;

revoke all privileges on function public.viro_mark_notifications_read(uuid[])
  from public, anon;
grant execute on function public.viro_mark_notifications_read(uuid[])
  to authenticated;
