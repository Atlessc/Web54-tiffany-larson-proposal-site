# Migration and rollback

The existing Squarespace site remains authoritative. Keep it active through approval, preview checks and rollback coverage. Export current DNS and record previous web targets and TTLs. Verify all nine paths and any externally linked paths with the owner. Preserve MX, SPF, DKIM, DMARC, verification records and unrelated subdomains.

After separate authorization, add the approved domain to Vercel and use the project’s current domain instructions for the required web records only. Set the approved canonical HTTPS origin, rebuild, verify TLS, redirects, forms, cards and the sitemap, then enable indexing for the final release. Inspect actual HTML again. No registrar transfer is needed for a hosting change.

For rollback restore the saved web records, retain mail records, wait for caches and verify Squarespace over both hostnames. Disable indexing on the proposal deployment. Keep both environments available until the owner signs off.
