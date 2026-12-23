# Content maintenance

Edit project names, category, dates, copy, palette, descriptive labels and SEO in src/content.ts. Labels follow two-digit gallery filenames, starting at 00. About copy lives in src/app/about/page.tsx. The public route slug is a durable identifier.

For a new project, add its record and title, a cover and numbered files, and matching manifest entries with intrinsic dimensions. Add an index glyph, define its editorial layout in globals.css, and extend the project introduction headings and art direction in the dynamic page and card generator. Review the fixed six-project wrap arithmetic, count, import ordering, tests and nine-page assertions. Rebuild the cards, run verification and review at narrow widths.

To replace art, keep approved originals private, update the source mapping in scripts/import-portfolio-assets.ts and check all affected captions. The importer reuses cached pages and URL-hashed originals. Move the cache aside before a fresh capture. Review upstream ordering before running against a changed site. Run npm run import:assets, npm run audit:assets and npm run verify. Inspect the diff for changed file order, dimensions, source rights and crops before accepting.
