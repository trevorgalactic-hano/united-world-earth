# United World Earth — site

The static website for **unitedworldearth.com**: News · Media · Information
for the United World Agenda and One World United. A project of
**GALA♾️ Galactic Media Company**.

Plain HTML/CSS/JS. No build step, no framework, no external assets
(no webfonts, no CDN). Fonts are system stacks. It runs anywhere static
files can be served.

## Pages

| File | Page |
|---|---|
| `index.html` | Home — mission, four pillars, latest headlines, supporter roll |
| `news.html` | News desk — renders `data/news.json` |
| `agenda.html` | The United World Agenda |
| `constitution.html` | The Constitution drafting project |
| `bill-of-rights.html` | The Planetary Bill of Rights (draft) |
| `currency.html` | The United World Currency concept |
| `join.html` | Supporter sign-up (front-end only — see below) |
| `about.html` | About the project and GALA♾️ Galactic Media Company |

Shared assets: `assets/style.css`, `assets/site.js`.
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

## The Join form (backend wiring — parent step)

`join.html` is front-end only in the founding edition: it validates
locally and honestly tells the visitor nothing was transmitted yet.
To open the roll on this site, POST the `signup` object (marked
`BACKEND WIRING POINT` in the page's script) as JSON to the supporter
endpoint — the natural target is the same store behind the existing
TrevorGalactic.com supporter sign-up (Supabase `owu_supporters`), so both
rolls stay one roll. After wiring, update the form-done message on
`join.html` and the supporter wording on `index.html`.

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
