# Metadata

src/seo.tsx creates page titles, descriptions, social fields and the schema.org graph. Shared Person and WebSite IDs connect ProfilePage, ContactPage, ItemList and project CreativeWork, ImageObject and BreadcrumbList records. Dates omitted from source evidence stay omitted.

Use NEXT_PUBLIC_SITE_URL for the intended absolute origin at build time. Vercel previews prefer VERCEL_URL. Local default is loopback on 4154. Keep SITE_INDEXING_ENABLED=false until approved cutover. Only a non-preview HTTPS origin can opt in. The robots file permits card fetches while HTML requests no indexing. Keep access controls enabled. Optional Twitter handles must be confirmed by the owner.

Run npm run audit:metadata after a build with matching shell environment. Compare canonical origin, sitemap, theme and robots output in reports/metadata-audit.json. Local crawler user agents verify delivered HTML only.
