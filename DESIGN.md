# DESIGN.md — Augie Rec & Clubs (IM-first)

Rules every AI tool and designer must follow for this app. If a rule here conflicts with a "default," this file wins.

## 1. Product in one line
A phone-first app where Augustana students find clubs and intramurals, see what's open, ongoing or finished, and register. Only moderators post; students read, react, save and sign up.

## 2. Users and roles
| Role | Can do |
|---|---|
| Student | Browse, like, save, follow, RSVP, register (via IMLeagues), message club officers |
| Exec | Everything above + post for their own club or IM |
| IM Staff | Everything above + edit IM info (status, dates, links, results), remove posts |
| Director | Everything above + add/remove Execs and IM Staff |

## 3. Color tokens (use tokens, never raw hex in components)
Final look (Dec 18): **option D**, the Scoreboard + Poster mix. Dark ink bands with gold as the loud accent. Reference screens are on the "App screens" row of the design canvas.

| Token | Hex | Use |
|---|---|---|
| `paper` | #FFFFFF | Main background |
| `mist` | #F1F3F6 | Background shift to group content (instead of cards), input fields, alert strip |
| `ink` | #002F6C | Augustana blue (PMS 288). Header band, bottom tab bar, poster blocks, primary buttons, body text |
| `slate` | #4A5260 | Secondary text, meta info |
| `soft` | #A9B0BC | Inactive tabs and secondary text on ink |
| `augie-gold` | #FFDD00 | Big dates on posters, scores, deadline tags, active tab bar and underline, Follow / IMLeagues buttons on ink, selected calendar day |
| `augie-navy` | #1D4F91 | Category labels on white (e.g. "CLUB · CLIMBING CLUB"), text links on white, role tags |
| `status-open` | #115740 | "Open" status dot + word |
| `status-live` | #0067B9 | "In season" status dot + word |
| `status-done` | #63513D | "Finished" status dot + word |
| `alert` | #9E2A2B | Deadlines, reports, destructive actions |

Rules:
- Every screen has an ink top band (logo or back arrow, uppercase title, at most one action icon, optional tabs with a gold underline) and an ink tab bar whose active tab has a 4px gold top bar.
- Gold lives on ink. Never put gold text on white (too little contrast). On white, gold may only be a filled block with ink text.
- Primary button: ink fill, white text. Secondary: white with a 2px ink outline. On an ink band the primary becomes gold with ink text.
- No offsets, drop shadows, tilted tags or decorative lines (those were option B and were cut).
- No beige or cream backgrounds. No gradients except a scrim on real photos.

## 4. Typography
- **Headlines:** Chakra Petch (SemiBold 600 / Bold 700), Google Fonts. Screen titles, poster titles (uppercase), event titles, big dates, scores, tab labels, club names.
- **Body:** Archivo (Regular 400 / Medium 500 / SemiBold 600), Google Fonts. Times, places, buttons, labels, meta.
- DIN 2014 (Adobe Fonts) is no longer the plan; it can't load on the web without an Adobe kit.
- **Banned:** Inter, Fraunces, Poppins, Roboto, Barlow, system default serif/sans.

| Style | Font | Size / line height |
|---|---|---|
| Poster title | Chakra Petch Bold, uppercase | 40 / 42 |
| Big date / score | Chakra Petch Bold | 40–44 / 1 |
| Screen title | Chakra Petch Bold, uppercase | 28 / 32 |
| Event title (list) | Chakra Petch SemiBold | 20 / 24 |
| Category label | Archivo SemiBold, uppercase, +4% tracking, navy | 12 / 16 |
| Body | Archivo Regular | 16 / 24 |
| Meta | Archivo Medium | 13 / 18, `slate` |

## 5. Layout rules
- Canvas: 390 × 844 (iPhone) and 1440 × 900 (desktop, left sidebar). 8px spacing grid; outer margin 20px on phones.
- **Sharp edges everywhere: corner radius 0.** Only true circles stay round (status dots).
- **Hierarchy comes from scale, weight and whitespace, not boxes.** Plain lists on `paper`; group with a `mist` band instead of a card.
- **Blocks allowed:** the ink poster block (gold tag top-left, gold date column, uppercase title) and the ink score module. Max 2 block types per screen.
- **No 1px borders** around sections, headers, lists or tab bars.
- **Date column pattern:** day name, big number, month, stacked on the left of every event row.
- **One primary action per screen.** Event posts always pair "Sign up on IMLeagues" (or RSVP) with "+ Calendar".
- Bottom tab bar (phone): ink, 4 tabs (Feed, Explore, Calendar, Me) in uppercase Chakra Petch. Active = white label + gold top bar; inactive = `soft`.

## 6. Icons and imagery
- One icon set only: **Phosphor (Regular weight, 1.5px stroke look)** or Lucide. No emoji anywhere in the UI.
- Real photos of Augustana students and campus when available. Placeholders must be labeled "PHOTO" in plain gray, never stock-art gradients.
- Logo: the official Augie Vikings logo from the brand guide (file at /public/logo.png in the code). Never redraw, retype or recolor it.

## 7. Components (build these once, reuse everywhere)
- `ListRow`: leading avatar/sport mark, title, meta, trailing status dot or chevron. No border; 16px vertical padding.
- `StatusDot`: 8px dot + word (Open / Ongoing / Finished).
- `ScoreModule`: ink background, team names in Chakra Petch, scores in gold.
- `SegmentedTabs`: uppercase text tabs with a gold underline on ink (navy underline on white), not pill buttons.
- `PosterBlock`: ink block, gold deadline tag, gold date column, uppercase Chakra Petch title.
- `PrimaryButton` (ink fill, white text; gold fill on ink bands), `SecondaryButton` (white, 2px ink outline), `LinkOut` (navy text + external-link icon, for IMLeagues).
- `RoleTag`: tiny uppercase text in navy, no fill (Exec, IM Staff, Director).

## 8. Copy voice
Short, plain and student-sounding. "Register by Thu" not "Registration deadline is approaching." No exclamation marks in UI chrome.

## 9. Never do this
- Purple/blue gradients, glassmorphism, neon glows
- Everything inside a white rounded card with a gray border
- Rounded corners or pill-shaped buttons (Tailwind: use `rounded-none`; set the theme's borderRadius to 0)
- Emoji as icons
- Equal 3-column stat grids on every screen
- Inter / Fraunces / default fonts
- Badges on every row
- Lorem ipsum or "John Doe"
