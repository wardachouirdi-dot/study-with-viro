# Study with Viro — announcements regression checklist

## User-facing
1. Confirm a signed-out visitor can open Announcements and read active public announcements; the Connect with Viro action asks them to sign in.
2. Sign in as a normal account; the Announcements button remains available without replacing Notifications.
3. Confirm the existing “welcome students !” announcement remains visible with its original body.
4. Confirm the Sage Green banner matches the site's warm neutral / peach palette and can be dismissed per user.
5. Open Announcement Center; the fixed Connect with Viro card appears above the announcement list, not inside each announcement.
6. Send a friend request to Viro; the existing friend-request workflow creates one pending request and the button changes to Request Sent.
7. Accept Viro's incoming request state if one already exists; verify it becomes Friends.
8. Mark an announcement read; the unread badge updates for this account only.
9. Important and Urgent announcements show one popup per user; dismissing it prevents repeat popups, while the announcement remains in the center.
10. General and Update announcements do not show popups.
11. Expired and archived announcements are not shown to regular users.
12. Test EN / FR / AR layout direction and mobile width.

## Viro admin
1. Only the fixed Viro account can see the administration controls.
2. Create a draft; verify normal users cannot see it.
3. Publish a General or Update announcement; it appears in the banner and center without a popup.
4. Publish Important or Urgent; it appears in the center and popup queue.
5. Edit, archive, republish, and delete test announcements.
6. Verify external links accept only http(s).

## Isolation / non-regression
- Existing viro_announcements rows are preserved; only additive columns are introduced.
- Existing Notifications, Friends, Direct Messages, Timer, End Session, Offline Sync, Rooms, Statistics, Profile, Streak, Goals, and Ranking are not modified.
- No announcement Realtime channel or polling loop is added.
