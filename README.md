# PGXLAB — pgxlab.xyz

Bold red / white / black lab-zine portfolio for **Parth Gambhir** — cybersecurity researcher.
Static HTML + CSS with two tiny same-origin vanilla JS files (footer pop animation + self-hosted H3ap Webring strip). No build step, no frameworks, no trackers, no external requests.

## Pages

- `/` — whoami: hero, profile, CTF results (Aug–Dec 2026, 12 events), featured certifications (full gallery under `/writeup/#certificates`), contact
- `/projects/` — project index (11 projects) with repo links, live demos and the deploy map
- `/writeup/` — vulnerability disclosures, 8 CTF writeups and 14-certificate gallery
- `/writeup/<slug>/` — individual CTF writeup pages (8 static pages, matching site theme)
- `/writeups/` — redirects to `/writeup/` (old path kept alive)
- `/webring/` — self-hosted H3ap Webring member index (+ `go.html` prev/next redirector)
- `/areeb/` — memorial page for Areeb Sidiqqui (linked from the tombstone button in every footer)
- `404.html` — custom not-found page

## Structure

```
index.html            Home
projects/index.html   Projects
writeup/index.html    Writeups & certificates index
writeup/<slug>/       Individual CTF writeup pages (+ solve.py attachment)
writeup/certificates/ Certificate originals and WebP previews
writeups/index.html   Redirect → /writeup/
areeb/index.html      In memory of Areeb Sidiqqui
404.html              Custom 404
styles.css            Single stylesheet (design tokens at the top)
site.js               Footer pop animation + falling sakura petals
webring/              Self-hosted H3ap Webring (ring.js, members.js, badges/, index.html, go.html)
assets/               Web-optimized art: site background, memorial hill/guy/tombstone, sakura petal
favicon.svg           PG cube logo (cropped)
apple-touch-icon.png  180px touch icon
CNAME                 pgxlab.xyz
.nojekyll             GitHub Pages: skip Jekyll
DEPLOY.md             Hosting + subdomain setup guide
sitemap.xml           XML sitemap
robots.txt            Crawler rules (search + AI/LLM crawlers allowed) + sitemap
llms.txt              LLM-friendly site index (llmstxt.org style)
llms-full.txt         Full plain-text site content for LLM ingestion
humans.txt            Human-readable credits
.well-known/security.txt  Security contact policy
```

## Machine / AI discovery

- `/llms.txt` — concise Markdown index of pages, projects, writeups and contacts for LLMs.
- `/llms-full.txt` — complete plain-text site content (bio, CTF table, projects, writeups).
- `/robots.txt` — allows all crawlers, including AI/LLM agents, and points to the sitemap.
- `/sitemap.xml` — lists the main pages.
- `/humans.txt` and `/.well-known/security.txt` — credits and security contact.

When you add projects, writeups or certifications, update `llms.txt`, `llms-full.txt` and
`sitemap.xml` (`lastmod`) to match.

## Local preview

```sh
python3 -m http.server 8000
# open http://localhost:8000/
```

## Deploy

Hosted on GitHub Pages at **pgxlab.xyz** (`CNAME` is committed).
Web projects live on project subdomains (e.g. `macroni.pgxlab.xyz`, `wingames.pgxlab.xyz`, `aria.pgxlab.xyz`); CLI/tool repos link directly to GitHub. Writeups live at `pgxlab.xyz/writeup/`.
Full DNS, Pages and subdomain instructions: **[DEPLOY.md](DEPLOY.md)**.

## Editing notes

- All styling is in `styles.css` (tokens: `--ink`, `--paper`, `--red`, `--line`, fonts).
- Every page has a strict meta CSP (`default-src 'self'; script-src 'self'; style-src 'self'; …`).
  Keep it that way: no inline `style=""`, no inline `<script>`, no external fonts/images.
  Scripts belong in `/site.js` and `/webring/` only (`ring.js` loads same-origin `members.js`).
- Site background is the fixed `body::before` layer in `styles.css` (`assets/bg-red-sakura.webp` + readability gradient). On phones and tablets (`max-width:64rem` or portrait aspect) it is anchored `left top` so the red sakura tree stays visible instead of center-cropping to the dark grid. The memorial page overrides it with `assets/areeb-hill.webp` and layers `assets/areeb-guy.png` on the hill.
- Every footer includes a small tombstone button (`.memorial-btn`) on the right with the hover/focus tooltip `in memory of`, linking to `/areeb/`.
- Falling sakura petals are spawned by `site.js` (`.petal-field`) and settle on the top edges of solid boxes/cards; they respect `prefers-reduced-motion`, pause in hidden tabs, and clear on resize.
- The footer wordmark pops automatically on scroll-in and on tap/click on every page that
  includes `<script src="/site.js" defer></script>` before `</body>`.
- The footer includes the H3ap Webring strip on every page (markup before `.foot-word`,
  scripts `/webring/ring.js` before `</body>`). Badges live in `webring/badges/`; the Pgx badge
  is stored as a crisp 88×31 PNG at `webring/badges/pgx.png`.
- Layout is full-bleed on laptops and responsive on phones/tablets (no capped container width).
- Add a writeup/project card by duplicating a `<li class="card">` block and updating its counters.
- CTF writeup pages and the certificate gallery are static HTML mirrored from `CTF-Writeups`; update the listings in `writeup/index.html`, the homepage `#certifications` section, `llms.txt`, `llms-full.txt` and `sitemap.xml` when the archive changes.
