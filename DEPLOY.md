# Deploying PGXLAB — `pgxlab.xyz`

This site is plain static HTML + CSS plus tiny same-origin vanilla JS (`site.js` for the footer pop + `/webring/` for the self-hosted H3ap Webring): **no build step, no frameworks, no trackers, no external requests**. That means it runs on GitHub Pages as-is, with the custom domain already declared in the `CNAME` file.

## URL map

| URL | Source in this repo | What it is |
| --- | --- | --- |
| `https://pgxlab.xyz/` | `index.html` | Home / whoami, profile, CTF results, contact |
| `https://pgxlab.xyz/projects/` | `projects/index.html` | Project index (repo links + microsite slots) |
| `https://pgxlab.xyz/writeup/` | `writeup/index.html` | Writeups index |
| `https://pgxlab.xyz/writeup/<slug>/` | *(add later)* | Long-form writeup page |
| `https://pgxlab.xyz/areeb/` | `areeb/index.html` | Memorial page for Areeb Sidiqqui |
| `https://<project>.pgxlab.xyz/` | separate project site | Per-project microsite (e.g. `aria.pgxlab.xyz`) |
| `https://pgxlab.xyz/writeups/` | `writeups/index.html` | Redirect to `/writeup/` (legacy path) |
| any missing URL | 404.html | Custom 404 page (GitHub Pages picks this up automatically) |
| `https://pgxlab.xyz/sitemap.xml` | `sitemap.xml` | XML sitemap |
| `https://pgxlab.xyz/robots.txt` | `robots.txt` | Crawler policy (AI/LLM crawlers allowed) |
| `https://pgxlab.xyz/llms.txt` | `llms.txt` | LLM-friendly site index |
| `https://pgxlab.xyz/llms-full.txt` | `llms-full.txt` | Full plain-text content for LLMs / AI agents |
| `https://pgxlab.xyz/humans.txt` | `humans.txt` | Human-readable credits |
| `https://pgxlab.xyz/.well-known/security.txt` | `.well-known/security.txt` | Security contact policy |
| `https://pgxlab.xyz/webring/` | `webring/index.html` | Self-hosted H3ap Webring member index |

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

**Important GitHub Pages limitation:** one Pages site = one custom domain, and Pages only serves static files. So each project subdomain needs its own repo + its own Pages site + its own `CNAME` file. You cannot serve `aria.pgxlab.xyz` and `fire.pgxlab.xyz` from this repo.

Per project:

1. Create a repo for the project site, e.g. `parthispro/aria-site`, with the static files at the root of the branch/folder you will publish (or the `gh-pages` branch).
2. Add a file named `CNAME` at that site's root containing only the subdomain:
   ```
   aria.pgxlab.xyz
   ```
3. In the project repo: **Settings → Pages** → deploy from your chosen branch/folder, then set **Custom domain** to `aria.pgxlab.xyz`.
4. In your DNS dashboard add one record:
   | Type | Name / Host | Value |
   | --- | --- | --- |
   | `CNAME` | `aria` | `parthispro.github.io` |
5. Wait for the DNS check in Pages settings, then enable **Enforce HTTPS**.
6. Repeat for every project (`fire.pgxlab.xyz`, …). Each subdomain = one repo + one Pages site + one DNS `CNAME` record.
7. In `projects/index.html`, turn the placeholder into a real link:
   ```html
   <!-- before -->
   <span class="micro">microsite · <b>aria.pgxlab.xyz</b></span>
   <!-- after -->
   <a class="micro" href="https://aria.pgxlab.xyz">microsite · <b>aria.pgxlab.xyz</b> ↗</a>
   ```

If a project is a **live backend** (fastapi, etc.), GitHub Pages can't run it — Pages serves static files only. Host the app somewhere that gives you a hostname (Render, Fly.io, Railway, a VPS…), then point the `aria` subdomain at that service using the DNS record it gives you.

### Easier option for many subdomains

If per-subdomain repos feel heavy, move DNS for `pgxlab.xyz` to a provider that manages subdomains per project more smoothly:

- **Cloudflare Pages** (free): connect this repo as a Pages project and attach `pgxlab.xyz`; create a separate Pages project per project microsite and attach `aria.pgxlab.xyz`, etc. Certificates are automatic. (Check their current wildcard-domain support if you eventually want one project answering every `*.pgxlab.xyz`.)
- **Netlify / Vercel** (free tiers): same idea — each project is a site with its own custom domain, and DNS stays simple `CNAME` records to the platform.
- **One box + reverse proxy**: a single VPS with Nginx/Caddy can route `aria.pgxlab.xyz` → local port 8001, `fire.pgxlab.xyz` → 8002, etc. More control, but now you maintain a server.

## 3. Local preview

Serve the repo root over HTTP (links start with `/`, so opening `index.html` directly from disk breaks the stylesheet):

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

## 4. Adding content

- **New project:** copy a `<li class="card">…</li>` block in `projects/index.html`, update the `01—11` range, `// 11 entries` meta, tags, repo link, and microsite slot. Add the subdomain site as described above.
- **New writeup:** copy a card in `writeup/index.html` and update the counters. For a full writeup page create `writeup/<slug>/index.html` reusing the same header/footer and `/styles.css`; the page lives at `pgxlab.xyz/writeup/<slug>/`.
- **Keep the CSP intact:** every page carries the strict meta CSP (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; …`). Keep CSS in `/styles.css` and JS in `/site.js` + `/webring/` — no inline `style="…"`, no inline `<script>`, no external fonts or third-party images — or the browser will block it. The footer pop effect works on any page that includes `<script src="/site.js" defer></script>`, and the webring strip on any page with `<div class="h3ap-strip"></div>` plus `<script src="/webring/ring.js" defer></script>` before `</body>`. (`webring/index.html` and `webring/go.html` are standalone copied pages with their own inline code and no meta CSP.)
- **Certifications:** add real certificate cards inside the `#certifications` section of `index.html` (replace the `.pending-slot` placeholder when ready).
- **Background / memorial art:** the site background lives in `styles.css` (`body::before`) and uses `assets/bg-red-sakura.webp`. The `/areeb/` page overrides it with `assets/areeb-hill.webp` and places `assets/areeb-guy.png` on the hill. The footer tombstone in every page links to `/areeb/` and shows the tooltip `in memory of` on hover/focus. `assets/sakura-petal.svg` is the falling-petal sprite used by `site.js`; petals respect `prefers-reduced-motion`.
- **LLM / AI files:** after adding projects, writeups or certifications, update `llms.txt`, `llms-full.txt` and the `lastmod` dates in `sitemap.xml`. New writeup pages (e.g. `/writeup/<slug>/`) should also be added to `sitemap.xml`.

## Files

```
index.html            Home / whoami
projects/index.html   Projects index
writeup/index.html    Writeups index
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
