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
| Token | Hex | Use |
|---|---|---|
| `paper` | #FFFFFF | Main background |
| `mist` | #F1F3F6 | Background shift to group content (instead of cards) |
| `ink` | #14171C | Headlines, primary buttons, body text |
| `slate` | #4A5260 | Secondary text, meta info |
| `hairline` | #E2E5EA | Only for input fields and table rows, nowhere else |
| `augie-navy` | #002F6C | Accent: active tab, links, selected state, role tags |
| `augie-gold` | #FFDD00 | Accent: live scores, "registration closing", active-tab marker. Max one gold element per screen |
| `status-open` | #115740 | "Open" status text/dot |
| `status-live` | #0067B9 | "Ongoing" status text/dot |
| `status-done` | #63513D | "Finished" status text/dot |
| `alert` | #9E2A2B | Deadlines today, destructive actions |

Rules:
- Navy + gold together cover **under 15%** of any screen.
- No beige or cream backgrounds. No gradients except on real photos (scrim for text).
- Status is shown with a small colored dot + word, not filled pill badges everywhere.

## 4. Typography
- **Display:** Barlow Condensed (Bold / SemiBold). Used for screen titles, scores, big numbers, sport names. Uppercase is allowed for short labels and scores.
- **Body:** Barlow (Regular / Medium / SemiBold).
- **Upgrade if available:** DIN 2014 (Adobe Fonts) replaces Barlow. That's Augustana's official typeface.
- **Banned:** Inter, Fraunces, Poppins, Roboto, system default serif/sans.

| Style | Font | Size / line height |
|---|---|---|
| Display XL (scores, hero numbers) | Barlow Condensed Bold | 48 / 48 |
| Title | Barlow Condensed Bold | 30 / 32 |
| Section | Barlow Condensed SemiBold, uppercase, +4% tracking | 15 / 18 |
| Body | Barlow Regular | 16 / 24 |
| Body strong | Barlow SemiBold | 16 / 24 |
| Meta | Barlow Medium | 13 / 18, `slate` |

## 5. Layout rules
- Canvas: 390 × 844 (iPhone) and 1440 × 900 (desktop, left sidebar). 8px spacing grid; outer margin 20px on phones.
- **Sharp edges everywhere: corner radius 0** on buttons, inputs, cards, tiles, images, marks, modals, tags and toggles. It's a sports app; square corners read athletic. Only round things that are truly circles (status dots, the toggle knob).
- **Hierarchy comes from scale, weight and whitespace — not boxes.** Default to plain lists on `paper`; group related content with a `mist` background band instead of a card.
- **Cards are allowed only for:** live score modules and photos/posters. Max 2 card types per screen.
- **No 1px borders** around sections, headers, lists or tab bars. Use 24–32px spacing between sections.
- **Break symmetry:** the home screen uses an uneven bento layout (one large tile + two small), not equal columns.
- **Top of screen:** title + at most ONE action icon. No subtitles like "Manage your X", no request counts, no stacked badges.
- **One primary action per screen**, ink-filled, full width at the bottom when it's a commit action (Register, Publish, Save).
- Bottom tab bar (phone): 4 tabs — Feed, Explore, Calendar, Me. Active = navy icon + navy bar. Desktop uses a left sidebar with the same items plus Alerts (and Admin for the Director).

## 6. Icons and imagery
- One icon set only: **Phosphor (Regular weight, 1.5px stroke look)** or Lucide. No emoji anywhere in the UI.
- Real photos of Augustana students and campus when available. Placeholders must be labeled "PHOTO" in plain gray, never stock-art gradients.
- Logo: the official Augie Vikings logo from the brand guide (file at /public/logo.png in the code). Never redraw, retype or recolor it.

## 7. Components (build these once, reuse everywhere)
- `ListRow`: leading avatar/sport mark, title, meta, trailing status dot or chevron. No border; 16px vertical padding.
- `StatusDot`: 8px dot + word (Open / Ongoing / Finished).
- `ScoreModule`: ink background, team names in Barlow Condensed, scores in gold Display XL.
- `SegmentedTabs`: text tabs with a navy underline for the selected one, not pill buttons.
- `PrimaryButton` (ink), `SecondaryButton` (text-only navy), `LinkOut` (navy text + external-link icon, for IMLeagues).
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
