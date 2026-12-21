# Database

The tables, roles and Row Level Security rules live in `migrations/`, one file
per step, run in order:

1. `..._tables.sql` – groups, officers, IMs, events, profiles, likes, saves, follows, reports
2. `..._roles_and_triggers.sql` – role helpers, new-user profiles, like counts
3. `..._row_level_security.sql` – who can read and write what
4. `..._poster_storage.sql` – the public `posters` image bucket
5. `..._seed_rec_sports.sql` – Rec Sports, which runs every IM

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

## Making the first Director

After you sign in once (when Google sign-in is built), run this in the SQL
Editor with your own email:

```sql
update public.profiles set role = 'director' where email = 'you@augustana.edu';
```

From then on the Director gives out Exec and IM Staff access in the app.
