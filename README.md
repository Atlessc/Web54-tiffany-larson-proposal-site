# Tiffany Larson · R01

A local Web54 proposal built independently of the live Squarespace site. All public artwork, fonts, icons and social images are in the project. No Squarespace account or runtime is required.

## Run

Use Node 24 and npm. From this directory, run the following on a new checkout.

```sh
npm ci
npx playwright install chromium firefox webkit
npm run dev
```

Open http://127.0.0.1:4154. Stop development with Ctrl-C before testing production on the same port.

```sh
npm run verify
npm run test:a11y
npm run format:check
npm start -- -H 127.0.0.1 -p 4154
```

The production build checks committed sharing images before compiling. Verification regenerates artwork, runs audits and tests, and owns temporary loopback servers on 4164 and 4174. Browser binaries are required for card generation and testing. Build alone needs neither a browser nor an asset import.

## Review

Start at / and compare Index and Grid. Use /about and /contact, then open /home/meximodo, /home/stonecrop, /home/stepping-stones, /home/logos, /home/personal-projects and /home/blaseball. Click a piece to expand it. Use arrow keys, swipe or the controls. Contact defaults to a local demonstration. Indexing, analytics and sending are disabled by default.

See [owner decisions](docs/OWNER-REVIEW.md), [testing](docs/TESTING.md), [content](docs/CONTENT-MANAGEMENT.md), [deployment](docs/VERCEL-DEPLOYMENT.md) and [migration](docs/SQUARESPACE-MIGRATION.md). The reports directory holds review screenshots, the social contact sheet and validation results. The editable artwork is in assets/vectors. Keep references, source captures, reports and originals outside public.
