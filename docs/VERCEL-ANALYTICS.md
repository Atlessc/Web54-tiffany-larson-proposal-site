# Web Analytics

Enable Web Analytics in the approved Vercel project dashboard and set NEXT_PUBLIC_ANALYTICS_ENABLED=true in production only. Rebuild. A single Analytics component in src/nav.tsx uses the Next adapter and strips search and hash data. Leave NEXT_PUBLIC_EVENTS_ENABLED=false unless the plan supports custom events and tracking has been approved.

src/events.ts sends fixed action names and optional controlled slugs or view labels. No field contents belong in tracking. A contact submission event requires provider acceptance. Demo and failures never emit that event. Verify navigation and dashboard ingestion after authorized release. Local tests run disabled.
