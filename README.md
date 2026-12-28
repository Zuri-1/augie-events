# Augie Events

One feed for Augustana's IM and club events, so students don't have to dig
through Gmail. Execs, IM Staff and the Director post; students like, save,
follow and add events to Google Calendar. Sign-ups stay on IMLeagues (or the
club's own form) and posts link out to them.

Groups, IMs and events come from Supabase (`src/lib/catalog.ts`). Until
Google sign-in is built, posts made with New post are kept in the browser they
were made in, and likes, saves and follows reset on refresh.

## Running it

Copy `.env.example` to `.env.local` and fill in your Supabase values, then:

```bash
npm install
npm run dev
```

The database setup is in `supabase/README.md`.

Then open http://localhost:3000. To try it on a phone, open
`http://<your laptop's IP>:3000` on the same Wi-Fi.

## Where things are

- `src/app/` – routes. `(tabs)` pages show the phone tab bar, `(focus)` pages use a back arrow.
- `src/components/screens/` – the body of each screen.
- `src/components/ui/` and `src/components/shell/` – shared pieces and the sidebar / tab bar.
- `src/app/globals.css` – colors, fonts and type sizes.
- `src/app/api/cron/officer-emails/` – the daily emails to club officers (`src/lib/officer-emails.ts` has the wording).
- `DESIGN.md` – the design rules.
- `supabase/migrations/` – the database: tables and who can do what.
