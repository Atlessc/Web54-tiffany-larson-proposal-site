# Local verification

Use npm run verify for generation, inventory, lint, types, Vitest, production build, Playwright and crawler audits. Run npm run format:check and npm run test:a11y separately. Tests require free loopback ports 4164 and 4174. Test in demo mode with analytics disabled. Automated success and provider failure are intercepted. The local endpoint test uses demo mode only.

See reports/verification.txt, axe.txt, build.txt, install.txt, dependencies.txt, audit-full.txt and toolchain.txt. Fresh Chromium captures go to `reports/review/latest/` so the historical screenshots in `reports/review/` remain intact. reports/lighthouse.json is a mobile lab run of the production homepage. Run npx lighthouse http://127.0.0.1:4154/ --chrome-flags="--headless" --output=json --output-path=reports/lighthouse.json against npm start to repeat. Index blocking affects SEO. No field INP or deployed measurements are available.

The full npm audit includes transitive Cheerio and SVGO parser findings. These tools process known sources in development. Avoid arbitrary inputs and review patched releases before updating. npm proposed a breaking forced change. ESLint 9 matches Next’s bundled plugin peers but is deprecated. Recheck plugin support for ESLint 10 before upgrading.

Source archives created with `git archive` omit historical QA images and videos under `reports/`. Use a Git checkout to inspect those captures. The application artwork in `public/` stays in both.

To exercise the About concept transitions, run `ABOUT_REVIEW=true npm run build` followed by `ABOUT_REVIEW=true npm run test:e2e -- about-motion`. Rebuild with `npm run build` for the public fallback.
