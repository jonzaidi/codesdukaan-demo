# CodesDukaan — Store Demo (concept pitch)

Single-file interactive demo: SteamShop-style UI with CodesDukaan branding.
Wallet, account dashboard, wishlist, order → payment confirmation flow (codes
lock until payment is confirmed), admin dashboard (products, licence keys,
orders, customers, coupons).

## Run locally
Open `index.html` in any browser — no server, no internet needed.

## Test accounts
| Role | Email | Password |
|---|---|---|
| Customer | demo@codesdukaan.pk | demo123 |
| Admin | admin@codesdukaan.pk | admin123 |
| Customer 2 | sara@codesdukaan.pk | sara123 |

Login page also has one-click "Use" buttons for each account.
The floating pill at the bottom-left has a **reset** button that restores
the demo to fresh seed data.

## Deploy (GitHub Pages)
1. Create a new repository on GitHub (public), e.g. `codesdukaan-demo`.
2. Upload `index.html`, `.nojekyll` and `README.md` (Add file → Upload files).
3. Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)` → Save.
4. After ~1 minute the demo is live at:
   `https://<your-username>.github.io/codesdukaan-demo/`
