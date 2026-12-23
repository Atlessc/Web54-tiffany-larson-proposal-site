# Social cards

Run npm run generate:social after changes to art, fonts, labels or palette. scripts/generate-social-images.ts renders separate poster compositions in headless Chromium with local data URLs and exports Sharp JPEGs. Each public/social/{slug} folder contains og.jpg at 1200 × 630 and twitter.jpg at 1200 × 600. The review sheet has OG on the left and X on the right in route order.

The prebuild check validates dimensions, format, byte budget and distinct hashes and writes reports/social.json. Inspect reports/social-card-contact-sheet.png and the individual files for edge safety and legibility. For authorized public releases check actual preview caches again. Protected deployments can block third-party fetches.
