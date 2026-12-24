# CodesDukaan — Codes Dukaan Store Demo

Single-page interactive storefront demo (dark, animated) — CodesDukaan brand, PSN/Xbox/Steam/
Nintendo/iTunes/PUBG UC/Roblox/Razer Gold/Softwares — with:

- Shop: homepage, category → product mega-menu, product page, search, cart, checkout, order success
- Account: login/register, dashboard, orders, licence keys, wallet, wishlist, account details
- Admin: analytics (revenue, funnel, top products, payment mix, top customers), approvals queue,
  products (banner/variation artwork, per-variant stock from the licence pool, SEO meta details
  with live SERP preview), licence-key pool (all-keys table with product/variation names,
  available vs sold, per-variant pools), orders, customers, coupons
- Seamless SPA navigation (no page reloads) with enter/leave page transitions and a route-change
  progress indicator

Test accounts:

| Role | Email | Password |
|---|---|---|
| Customer | demo@codesdukaan.pk | demo123 |
| Admin | admin@codesdukaan.pk | admin123 |
| Customer 2 | sara@codesdukaan.pk | sara123 |

## View / run

Open `index.html` in any browser — no server, no internet needed. (Built file; see below.)

Or serve it locally:

```bash
npx serve .        # any static server works
# or: python3 -m http.server
```

## Development — source of truth

The app is developed as modular source under `src/`. The live `index.html` is **generated** from
it — edit the source and rebuild, don't hand-edit `index.html`.

```
src/
  index.template.html   ← page skeleton (head, mount points, placeholders)
  styles.css            ← all CSS (design tokens in :root are the single source of truth)
  data.js               ← catalogue data (auto-generated, captured from codesdukaan.pk)
  img_data.js           ← embedded banner/product images (base64) — swap for files when the app ships
  app_core.js           ← icons, state/storage, cart math, router, toasts
  app_views.js          ← page views (home, category, product, search, wishlist, 404)
  app_flow.js           ← interactive flows (cart, checkout, order success, account, static pages, bindings)
  app_v2.js             ← v2 (accounts, wallet, payment gate, admin dashboard)
```

Build:

```bash
python3 build.py          # writes index.html
python3 build.py --check  # build + HTML/JS syntax validation
```

Conventions:

- Design tokens live in `:root` (`--brand`, `--page`, `--radius`, …). New styles use tokens first —
  don't hardcode colours or radii ad hoc (keeps the WordPress-style inconsistency away).
- Keep admin/v2 logic in `app_v2.js`, storefront views in `app_views.js`, interactive flows in
  `app_flow.js`, and pure mechanics (router/state/cart math) in `app_core.js`.
- New features (new supplier, backend integration, mini-app) plug into the one file that owns that
  concern — not by rewriting the app. `routeBarPulse()`/`routeBarDone()` are the only required hooks
  for route-aware progress.
- The demo persists everything in `localStorage` (`cd_demo_v1`) — it is fully offline and resets
  via the floating reset button. Nothing leaves the device.

## Deploy (GitHub Pages)

1. Repository stays public with `main` as the Pages source.
2. Push to `main` — the workflow builds and deploys.
3. Live at: `https://<your-username>.github.io/codesdukaan-demo/` (first visit may briefly serve the
   previous version while GitHub Pages' 10-minute cache refreshes; hard-refresh or use an incognito window)

### Verify before pushing

```bash
python3 build.py --check   # rebuild + syntax validation
git status                # index.html should be regenerated if src/ changed
```
