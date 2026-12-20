# Augie Events

One feed for Augustana's IM and club events, so students don't have to dig
through Gmail. Execs, IM Staff and the Director post; students like, save,
follow and add events to Google Calendar. Sign-ups stay on IMLeagues (or the
club's own form) and posts link out to them.

There is no database yet, so the lists in `src/lib/data.ts` are empty. Posts made with
New post are kept in the browser they were made in until the database is set up.

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. To try it on a phone, open
`http://<your laptop's IP>:3000` on the same Wi-Fi.

## Where things are

- `src/app/` – routes. `(tabs)` pages show the phone tab bar, `(focus)` pages use a back arrow.
- `src/components/screens/` – the body of each screen.
- `src/components/ui/` and `src/components/shell/` – shared pieces and the sidebar / tab bar.
- `src/app/globals.css` – colors, fonts and type sizes.
- `DESIGN.md` – the design rules.
- `supabase/schema.sql` – the database plan (not run yet).
