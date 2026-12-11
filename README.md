# United World Earth — site

The static website for **unitedworldearth.com**: News · Media · Information
for the United World Agenda and One World United. A project of
**GALA♾️ Galactic Media Company**.

Plain HTML/CSS/JS. No build step, no framework. Fonts are system stacks.
It runs anywhere static files can be served. Two deliberate exceptions to
the founding edition's no-external-assets rule, both added Dec 11, 2026:
the Weather page loads the Leaflet map library from CDN and reads the
free Open-Meteo / RainViewer services client-side, and every page loads
the fleet's vendored Supabase client (a local file) for membership.

## Pages

| File | Page |
|---|---|
| `index.html` | Home — logo entrance, join ask, mission, four pillars, storyboard, latest headlines |
| `news.html` | The Enchanted News Network — renders `data/news.json` |
| `weather.html` | Weather desk — Meteorologist Trevor Nelson, live radar, week forecast |
| `agenda.html` | The United World Agenda |
| `constitution.html` | The Constitution drafting project |
| `bill-of-rights.html` | The Planetary Bill of Rights (draft) |
| `currency.html` | The United World Currency concept (the dream; door to the coin) |
| `coin.html` | The United World Earth Coin — the coin's canonical home |
| `join.html` | Membership — join / sign in (Supabase Auth), member area, removal |
| `about.html` | About the project and GALA♾️ Galactic Media Company |

Shared assets: `assets/style.css`, `assets/site.js`, `assets/member.js`
(membership, wallet, mining, sends), `assets/vendor/supabase/2.120.0/`
(the fleet's vendored Supabase client + LICENSE).
The wallet also lives at its own address — see `../coin-site/` (the
sibling site for coin.unitedworldearth.com, same member.js, same tables).
Draft documents live under `drafts/` — see `drafts/README.md` for the
versioning convention.

## Adding a news story

Edit `data/news.json` and add an object to `stories` (newest first):

```json
{
  "id": "uwe-YYYY-MM-DD-slug",
  "date": "YYYY-MM-DD",
  "type": "NEWS",
  "category": "Milestone",
  "headline": "…",
  "dek": "One-sentence summary.",
  "body": ["Paragraph one.", "Paragraph two."]
}
```

`type` is `NEWS` or `OPINION` — opinion renders with an Opinion label.
House rule: news reports only what the project has actually done.
No page edits are needed; both the News page and the home page's
"Latest from the news desk" read this file.

Stories may also carry: `author` (the byline), `column` (a standing
column name — renders the column kicker + the Enchanted News Network
line), `credit` (an essay credit line that replaces the byline where
present — Hano's essays carry `Trevor Nelson, written by Hano T. AI
Superintelligence Project`), `image`, and `sources` — an array of
`{name, url}` (add `"video": true` for a video source, rendered as
"Watch: …"). Every story shows its sources as links; renderers handle
stories with or without any of these fields.

## Membership, wallets and the coin (backend step — parent/Trevor)

Membership is real Supabase Auth on the fleet project
`ybfqhbbpntfsvzkixrmd`: email + password, the email is the login
(verified Dec 11, 2026: the project has `mailer_autoconfirm` ON, so new
members are signed in immediately; the code still handles the
confirmation-required state truthfully). The member roll, wallets and
the hash-chained coin ledger live in tables created by
**`../uwe-members.sql`** — run it once in the Supabase SQL editor,
signed in as Trevor. Until it runs, accounts still work, and the wallet
surfaces honestly say the ledger isn't connected yet (no fake balances).
Dashboard companion step: Authentication → URL Configuration — add
`https://unitedworldearth.com/**`, `https://coin.unitedworldearth.com/**`
and `http://localhost:8000/**` to the Redirect URLs.

## Deploying (parent, after the domain purchase confirms)

1. **Create the repo** under the fleet's GitHub account, e.g.
   `trevorgalactic-hano/united-world-earth`, and push the contents of
   this `site/` folder as the repo root. (`.gitkeep` files in
   `drafts/*/` keep the empty draft folders in the repo; they are
   harmless on the served site.)
2. **GitHub Pages:** repo Settings → Pages → Deploy from branch `main`,
   folder `/ (root)`. Add a `CNAME` file containing `unitedworldearth.com`
   (or set the custom domain in the same Pages settings screen, which
   writes it).
3. **GoDaddy DNS** for `unitedworldearth.com`:
   - Apex (`@`): A records to GitHub Pages —
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
     `185.199.111.153` (and the IPv6 AAAA set GitHub publishes, optional).
   - `www`: CNAME to `<account>.github.io`.
   - GitHub Pages will redirect www ↔ apex to the custom domain once the
     certificate is issued; tick **Enforce HTTPS** when it becomes
     available (can take up to ~24h after DNS).
4. **Verify:** load `https://unitedworldearth.com` and
   `https://www.unitedworldearth.com`, click every nav link, confirm the
   news desk renders stories (it fetches `data/news.json`, so it needs
   the site served over HTTP(S) — opening the files by double-click
   shows the fallback note instead, by design).
5. Local preview before deploying:
   `python3 -m http.server 8000` inside this folder, then
   open `http://localhost:8000`.

## Standing rules carried from the fleet

- Brand label: **GALA♾️ Galactic Media Company** (always with the ♾️).
- Palette: gold `#C9A227` + cyan `#39D5E8` on deep-space dark. No new
  colors without the founder's word.
- Every page simple, uncluttered, informative — and every page teaches
  something (each page carries a "What this page teaches" box).
- News and opinion are labeled; drafts are labeled drafts; the currency
  page keeps its honest status line (concept stage, not legal tender,
  not an investment).
