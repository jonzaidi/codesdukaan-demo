# CodesDukaan — Store Demo (concept pitch)

Single-file interactive demo: interactive storefront with CodesDukaan branding.
Wallet, account dashboard, wishlist, order → payment flow with an **admin approval
gate** (licence keys are only released after an admin approves the payment),
admin dashboard with **analytics** (revenue chart, order funnel, top products,
payment mix, top customers), approvals queue, products, licence-key pool,
orders, customers (wallet adjustments), coupons.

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
2. Upload `index.html` (and `README.md` if you like) — Add file → Upload files.
   (`.nojekyll` is NOT required: it only matters when files start with `_`,
   and this demo is a single `index.html`. Skip it — or, if you really want it,
   use Add file → Create new file, name it `.nojekyll` (dot at the start is
   allowed there), leave it empty and Commit.)
3. Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)` → Save.
4. After ~1 minute the demo is live at:
   `https://<your-username>.github.io/codesdukaan-demo/`
