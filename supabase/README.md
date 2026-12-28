# Database

The tables, roles and Row Level Security rules live in `migrations/`, one file
per step, run in order:

1. `..._tables.sql` – groups, officers, IMs, events, profiles, likes, saves, follows, reports
2. `..._roles_and_triggers.sql` – role helpers, new-user profiles, like counts
3. `..._row_level_security.sql` – who can read and write what
4. `..._poster_storage.sql` – the public `posters` image bucket
5. `..._seed_rec_sports.sql` – Rec Sports, which runs every IM
6. `..._table_grants.sql` – table access for signed-out and signed-in visitors
7. `..._profile_names.sql` – first and last names, asked for at first sign-in
8. `..._private_profiles.sql` – students see only their own profile
9. `..._email_changes.sql` – accounts can't move to a non-Augustana email
10. `..._club_page_edits.sql` – which parts of a club's page its Execs can edit
11. `..._date_limits.sql` – no impossible dates
12. `..._link_and_poster_checks.sql` – https links, fixed button labels, posters from our own storage
13. `..._poster_cleanup.sql` – lets the app delete a poster with its post
14. `..._execs_before_sign_in.sql` – add Execs who haven't signed in yet; they get access at their first sign-in
15. `..._officer_emails.sql` – the email on/off choice and a record of what was sent

## Running it

In the Supabase dashboard open **SQL Editor → New query**, paste each file in
order and press **Run**. Run files 1 to 5 only once; running them twice fails
because the tables already exist. Files 6 to 15 are safe to run again.

(Later, with the Supabase CLI: `supabase link` then `supabase db push`.)

## Who can do what

| | Read events | Like, save, follow | Post events | Remove any post | Change roles |
|---|---|---|---|---|---|
| Signed out | yes | | | | |
| Student | yes | own only | | | |
| Exec | yes | own only | their clubs | | |
| IM Staff | yes | own only | IMs | yes | |
| Director | yes | own only | any group | yes | yes |

Only `@augustana.edu` Google accounts can sign in; anyone else is turned away
by the database itself.

## Sign-in settings (Supabase → Authentication)

- **URL Configuration:** Site URL `http://localhost:3000` for now (your Vercel
  address once it's live). Add `http://localhost:3000/**` and your Vercel
  address with `/**` to Redirect URLs.
- **Email** (on by default): students get a one-tap sign-in link. Supabase's
  built-in mailer only sends a few emails an hour, fine for testing. Before
  launch, add your own SMTP under Authentication → Emails.
- **Google:**
  1. In Google Cloud Console → APIs & Services → Credentials, create an
     OAuth client ID of type *Web application*.
  2. Authorized redirect URI: `https://<your-project>.supabase.co/auth/v1/callback`
     (Supabase shows the exact one on its Google provider page).
  3. Paste the client ID and secret into Supabase → Authentication →
     Sign In / Providers → Google, and turn it on.
  The app asks Google for Augustana accounts only, and the database refuses
  any email that isn't @augustana.edu either way.

## Officer emails

Once a day (9 AM in winter, 10 AM in summer) Vercel calls
`/api/cron/officer-emails`, set in `vercel.json`. It emails Execs:

- **You can now post:** once, when they're added.
- **Tomorrow:** the day before their club's event.
- **Anything coming up?** at most once a month, when their club has no upcoming
  events. Not in December or over the summer, and not in their first month.

Execs turn the last two off on the Me page. Nothing is sent until these are set
in Vercel → Settings → Environment Variables (then redeploy):

| Name | What it is |
|---|---|
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys, the secret key |
| `CRON_SECRET` | any long random text of letters and numbers |
| `RESEND_API_KEY` | from resend.com |
| `EMAIL_FROM` | `Augie Events <events@your-domain.com>`, on a domain verified in Resend |

To see how many emails are due without sending any, leave out `RESEND_API_KEY`
and run the job from Vercel's Cron Jobs page. The answer is in its logs.

Officers' names and emails are private. Never commit a contact list.

## Finding leftover posters

Deleting a post deletes its poster too. If that ever fails (or for posts deleted
before file 13), this lists the image files no post uses:

```sql
select name, created_at from storage.objects
where bucket_id = 'posters'
  and not exists (
    select 1 from public.events
    where split_part(poster_url, '/object/public/posters/', 2) = name
  );
```

Delete them under **Storage → posters**, not with SQL: SQL would remove the
listing but not the image.

## Making the first Director

After you sign in once, run this in the SQL Editor with your own email:

```sql
update public.profiles set role = 'director' where email = 'you@augustana.edu';
```

From then on the Director gives out Exec and IM Staff access in the app.
