# Study with Viro — focused regression checklist

Scope: Direct Messages RLS, community request reduction, SECURITY DEFINER grants, and regression checks only.

## Before applying the SQL patch
- Confirm the target project is `study-with-viro` (`tmccfpowaxdfqxvdatat`).
- Take/confirm a current database backup or restore point.
- Review `supabase/patches/security-performance-2026-12-20.sql`.

## Database checks
1. Apply the SQL patch in a controlled deployment.
2. Run `supabase/tests/security_performance_regression.sql`; it must complete without an exception.
3. Confirm the `on_auth_user_created` trigger still exists on `auth.users`.
4. Create two test accounts and accept a friendship between them.
5. Confirm both friends can read their own conversation; a signed-in non-friend cannot read either participant's message rows.
6. Confirm signed-in users can load and mark their own notifications read; anonymous calls are denied.

## Browser checks
1. Sign in as friend A and send a direct message to friend B.
2. Sign in as friend B and confirm the message appears and the unread badge clears after opening the chat.
3. Send a message from a non-friend test account; it must not appear in either user's friend conversation.
4. Switch tabs and return after the page has been hidden; presence and unread badges should refresh.
5. Confirm the direct inbox Realtime subscription receives only rows addressed to the signed-in user.
6. Confirm notification inserts still show a notification and unread counts update.
7. Confirm community fallback refresh occurs no more frequently than every five minutes while visible; presence ping remains once per minute.

## Explicit non-regression boundary
- Do not change or reset personal/room focus records.
- Do not modify timer, End Session, offline sync, daily goal, streak, statistics, profile totals, or leaderboard calculations.
- Compare Daily/Weekly/Monthly Statistics and Ranking before/after deployment; they must remain unchanged.
