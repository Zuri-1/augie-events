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

## Running it

In the Supabase dashboard open **SQL Editor → New query**, paste each file in
order and press **Run**. Run them once; running a file twice fails because the
tables already exist.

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

## Making the first Director

After you sign in once, run this in the SQL Editor with your own email:

```sql
update public.profiles set role = 'director' where email = 'you@augustana.edu';
```

From then on the Director gives out Exec and IM Staff access in the app.
