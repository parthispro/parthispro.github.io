# Deploying PGXLAB — `pgxlab.xyz`

This site is plain static HTML + CSS plus tiny same-origin vanilla JS (`site.js` for the footer pop + `/webring/` for the self-hosted H3ap Webring): **no build step, no frameworks, no trackers, no external requests**. That means it runs on GitHub Pages as-is, with the custom domain already declared in the `CNAME` file.

## URL map

| URL | Source in this repo | What it is |
| --- | --- | --- |
| `https://pgxlab.xyz/` | `index.html` | Home / whoami, profile, CTF results, contact |
| `https://pgxlab.xyz/projects/` | `projects/index.html` | Project index (repo links + project subdomain links) |
| `https://pgxlab.xyz/writeup/` | `writeup/index.html` | Writeups, CTF writeups and certificates index |
| `https://pgxlab.xyz/writeup/<slug>/` | `writeup/<slug>/index.html` | Long-form CTF writeup page (8 pages) |
| `https://pgxlab.xyz/writeup/certificates/` | `writeup/certificates/` | Certificate originals + WebP gallery previews |
| `https://pgxlab.xyz/areeb/` | `areeb/index.html` | Memorial page for Areeb Sidiqqui |
| `https://<project>.pgxlab.xyz/` | separate project repo | Per-project deployment (see table below) |
| `https://pgxlab.xyz/writeups/` | `writeups/index.html` | Redirect to `/writeup/` (legacy path) |
| any missing URL | 404.html | Custom 404 page (GitHub Pages picks this up automatically) |
| `https://pgxlab.xyz/sitemap.xml` | `sitemap.xml` | XML sitemap |
| `https://pgxlab.xyz/robots.txt` | `robots.txt` | Crawler policy (AI/LLM crawlers allowed) |
| `https://pgxlab.xyz/llms.txt` | `llms.txt` | LLM-friendly site index |
| `https://pgxlab.xyz/llms-full.txt` | `llms-full.txt` | Full plain-text content for LLMs / AI agents |
| `https://pgxlab.xyz/humans.txt` | `humans.txt` | Human-readable credits |
| `https://pgxlab.xyz/.well-known/security.txt` | `.well-known/security.txt` | Security contact policy |
| `https://pgxlab.xyz/webring/` | `webring/index.html` | Self-hosted H3ap Webring member index |

## Project subdomains

Every deployed web project gets its own subdomain instead of living at `https://pgxlab.xyz/<repo>/` (legacy GitHub Pages path). Each deployed project repo carries its own `CNAME` file (plus `.nojekyll` and either a landing page or an existing static site). **All project DNS records are `CNAME` → `parthispro.github.io`.**

| Project | Subdomain | GitHub repo | What the subdomain serves | DNS record |
| --- | --- | --- | --- | --- |
| A.R.I.A | `aria.pgxlab.xyz` | `parthispro/A.R.I.A-Accessibility-Routing-Intelligent-Administration-FIFA-World-Cup-2026` | Redirects to the Render live app | `CNAME aria parthispro.github.io` |
| Breathe-Better | `breathe.pgxlab.xyz` | `parthispro/Breathe-Better` | Redirects to the Render live app | `CNAME breathe parthispro.github.io` |
| Mechanics-Simulator | `mechanics.pgxlab.xyz` | `parthispro/Mechanics-Simulator` | Existing static simulator | `CNAME mechanics parthispro.github.io` |
| old-win-games | `wingames.pgxlab.xyz` | `parthispro/old-win-games` | Existing Vite-built game | `CNAME wingames parthispro.github.io` |
| Secret-Santa-Shi (Macroni) | `macroni.pgxlab.xyz` | `parthispro/Secret-Santa-Shi` | Existing Secret Santa gift site | `CNAME macroni parthispro.github.io` |

> Only actual web deployments get a project subdomain. CLI / tool repos (`Auto-Doc-Engine`, `AI-Driven-Scam-Pattern-Recognition-IIT-D`, `OPENCV-Fire-Detection-Model`, `CPU-Process-Scheduling-Simulator`, `EDSV-Encrypted-Deduplicated-Secure-Vault`, `CTF-Writeups`) stay linked as GitHub source/archive only, with no Pages site or subdomain.

> Legacy paths like `https://pgxlab.xyz/Mechanics-Simulator/` or `https://pgxlab.xyz/Secret-Santa-Shi/` are replaced by the subdomains above. The old path continues to work only as long as the project repo has no custom domain.

### Enabling each project site (GitHub Pages)

For every project repo in the table, after pushing the commits that add `CNAME` + `index.html`/`.nojekyll` (or `public/CNAME` for `old-win-games`):

1. Add the DNS `CNAME` record from the table at the `pgxlab.xyz` registrar pointing to `parthispro.github.io`.
2. GitHub → project repo → **Settings → Pages**:
   - **Source:** Deploy from a branch → `main` → `/ (root)` → Save.
   - **Custom domain:** enter the project subdomain (e.g. `mechanics.pgxlab.xyz`) → Save.
   - Wait for the DNS check to turn green, then tick **Enforce HTTPS**.
   - For `old-win-games`, the site uses **GitHub Actions** (`deploy.yml`), not branch deployment; its build now sets `VITE_BASE="/"` and copies `public/CNAME` into the published artifact. Set the custom domain to `wingames.pgxlab.xyz` there too.
3. First HTTPS certificate can take a few minutes after DNS propagates; `http://` works immediately once Pages is configured.
4. `macroni.pgxlab.xyz` is already configured on `Secret-Santa-Shi`; enable **Enforce HTTPS** once its certificate is green.

All five project subdomains above already have GitHub Pages enabled on their repos (`A.R.I.A-…`, `Breathe-Better`, `Mechanics-Simulator`, `old-win-games`, `Secret-Santa-Shi`).

### Optional GitHub CLI setup

Once your shell is authenticated with `gh auth login`, this creates/updates the Pages site and sets the custom domain (run after pushing the project repos; DNS must already point at GitHub Pages for the domain check):

```sh
gh api --method POST repos/parthispro/<repo>/pages \
  -f build_type=legacy -f 'source[branch]=main' -f 'source[path]=/'
gh api --method PUT repos/parthispro/<repo>/pages \
  -f cname=<subdomain>.pgxlab.xyz
```

## 1. Main site on GitHub Pages + apex domain

This repo is `parthispro/parthispro.github.io`, a GitHub *user site*, so it is served from the repo root on `main`. The `CNAME` file already contains `pgxlab.xyz`.

1. Push `main` (includes `CNAME`, `.nojekyll`, `404.html`).
2. GitHub → repo **Settings → Pages**:
   - **Source:** Deploy from a branch → `main` → `/ (root)` → Save.
   - **Custom domain:** `pgxlab.xyz` → Save.
   - Wait for the DNS check to go green, then tick **Enforce HTTPS** (certificate can take a few minutes to hours after DNS propagates).
3. At your domain registrar, set these DNS records for `pgxlab.xyz`:

   | Type | Name / Host | Value |
   | --- | --- | --- |
   | `A` | `@` | `185.199.108.153` |
   | `A` | `@` | `185.199.109.153` |
   | `A` | `@` | `185.199.110.153` |
   | `A` | `@` | `185.199.111.153` |
   | `CNAME` | `www` | `parthispro.github.io` |

   Optional IPv6 (`AAAA`) records:
   `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.

   If your registrar supports `ALIAS` / `ANAME` / CNAME flattening at the apex, you can point the apex to `parthispro.github.io` instead of the four `A` records.

## 2. Project microsites on `<project>.pgxlab.xyz`

**Important GitHub Pages limitation:** one Pages site = one custom domain, and Pages only serves static files. So each project subdomain needs its own repo + its own Pages site + its own `CNAME` file. You cannot serve `aria.pgxlab.xyz` and `mechanics.pgxlab.xyz` from this portfolio repo.

For an app that needs a backend (FastAPI, etc.), GitHub Pages can't run it. `aria.pgxlab.xyz` and `breathe.pgxlab.xyz` currently host a static redirect to their Render apps; if you later move them fully to Render custom domains, point those DNS records at Render's target instead and add the custom domain in Render.

### Easier option for many subdomains

If per-subdomain repos feel heavy, move DNS for `pgxlab.xyz` to a provider that manages subdomains per project more smoothly:

- **Cloudflare Pages** (free): connect this repo as a Pages project and attach `pgxlab.xyz`; create a separate Pages project per project microsite and attach `aria.pgxlab.xyz`, etc. Certificates are automatic.
- **Netlify / Vercel** (free tiers): same idea — each project is a site with its own custom domain, and DNS stays simple `CNAME` records to the platform.
- **One box + reverse proxy**: a single VPS with Nginx/Caddy can route `aria.pgxlab.xyz` → local port 8001, etc. More control, but now you maintain a server.

## 3. Local preview

Serve the repo root over HTTP (links start with `/`, so opening `index.html` directly from disk breaks the stylesheet):

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

## 4. Adding content

- **New project:** copy a `<li class="card">…</li>` block in `projects/index.html`, update the `01—11` range, `// 11 entries` meta, tags, repo link, and project subdomain. Add the project repo's own `CNAME`, `.nojekyll` and landing `index.html` as described above.
- **New writeup:** copy a card in `writeup/index.html` and update the counters. For a full writeup page create `writeup/<slug>/index.html` reusing the same header/footer and `/styles.css`; the page lives at `pgxlab.xyz/writeup/<slug>/`. Existing CTF writeups are mirrored from `CTF-Writeups` (`Writeups/`) into `writeup/<slug>/` with the same header, footer, ticker and `.prose` styles.
- **Keep the CSP intact:** every page carries the strict meta CSP (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; …`). Keep CSS in `/styles.css` and JS in `/site.js` + `/webring/` — no inline `style="…"`, no inline `<script>`, no external fonts or third-party images — or the browser will block it. The footer pop effect works on any page that includes `<script src="/site.js" defer></script>`, and the webring strip on any page with `<div class="h3ap-strip"></div>` plus `<script src="/webring/ring.js" defer></script>` before `</body>`. (`webring/index.html` and `webring/go.html` are standalone copied pages with their own inline code and no meta CSP.) Project subdomain pages are separate static sites and may carry their own local styles.
- **Certifications:** the 14 certificates from `CTF-Writeups/Certificates/` are stored under `writeup/certificates/` (originals + optimized WebP previews) and shown in the `#certifications` section of `index.html` (6 featured) and the full gallery at `writeup/index.html#certificates`. Replace or add cards in both places when the archive changes.
- **Background / memorial art:** the site background lives in `styles.css` (`body::before`) and uses `assets/bg-red-sakura.webp`. On phones and tablets (`max-width:64rem` or portrait aspect) it is anchored `left top` so the sakura tree remains visible rather than being center-cropped to the dark grid. The `/areeb/` page overrides it with `assets/areeb-hill.webp` and places `assets/areeb-guy.png` on the hill. The footer tombstone in every page links to `/areeb/` and shows the tooltip `in memory of` on hover/focus. `assets/sakura-petal.svg` is the falling-petal sprite used by `site.js`; petals respect `prefers-reduced-motion`.
- **LLM / AI files:** after adding projects, writeups or certifications, update `llms.txt`, `llms-full.txt` and the `lastmod` dates in `sitemap.xml`. New writeup pages (e.g. `/writeup/<slug>/`) should also be added to `sitemap.xml`.

## Files

```
index.html            Home / whoami
projects/index.html   Projects index
writeup/index.html    Writeups, CTF writeups & certificate gallery
writeup/<slug>/       Individual CTF writeup pages (+ solve.py)
writeup/certificates/ Originals + previews/ WebP gallery images
writeups/index.html   Redirect to /writeup/
areeb/index.html      Memorial page for Areeb Sidiqqui
404.html              Custom 404
styles.css            Full design system (single stylesheet)
site.js               Footer pop animation + falling sakura petals (IntersectionObserver + pointerdown)
webring/              Self-hosted H3ap Webring (ring.js, members.js, badges, index.html, go.html)
assets/               Web-optimized art: bg-red-sakura.webp, sakura-petal.svg, areeb-hill.webp, areeb-guy.png, areeb-tombstone.png
favicon.svg           Cropped PG cube mark
apple-touch-icon.png  180px touch icon
CNAME                 pgxlab.xyz
.nojekyll             Disable Jekyll on GitHub Pages
sitemap.xml           XML sitemap
robots.txt            Crawler rules (sitemap reference)
llms.txt              LLM-friendly site index
llms-full.txt         Full plain-text site content for LLMs
humans.txt            Human-readable credits
.well-known/security.txt  Security contact
DEPLOY.md             This guide
```
