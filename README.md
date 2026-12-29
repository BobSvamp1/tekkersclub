# Tekkers Club

**Koden skrivs i `src`, aldrig direkt i `public/index.html`.** Bygg med `node scripts/build.mjs`. Se [src/README.md](src/README.md).

Football squad builder in the browser. Live at https://tekkersclub.com

- `public/` – the game (one HTML file), icons, manifest and service worker.
- `src/worker.js` – the server: accounts, sign-in and cloud saves under `/api/*`, stored in a SQLite-backed Durable Object.
- `wrangler.jsonc` – Cloudflare config. Pushing to `main` deploys automatically (`npx wrangler deploy`).

Optional secrets (Workers → tekkersclub → Settings → Variables and secrets):
- `RESEND_API_KEY` – turns on password reset emails (resend.com).
- `MAIL_FROM` – sender, e.g. `Tekkers Club <noreply@tekkersclub.com>`.
