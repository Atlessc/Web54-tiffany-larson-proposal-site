# Deployment and delivery

After approval, create a Vercel project with the exact project folder as root. Select Next.js, Node 24, npm ci and npm run build. Include the generated social images and vectors. Set environment variables from .env.example separately for protected Preview and Production. Keep local .env files private. Use an HTTPS domain, inspect the served canonical and image URLs, and leave indexing disabled during review.

CONTACT_DELIVERY_MODE=demo performs validation without sending. For real delivery, verify a sender domain with Resend, store RESEND_API_KEY, CONTACT_FROM_EMAIL and the owner-confirmed CONTACT_TO_EMAIL as server-only variables. Set CONTACT_DELIVERY_MODE=resend and rebuild so the form notice and handler agree. Use a controlled recipient only with explicit approval. Provider acceptance does not guarantee inbox delivery.

POST /api/contact validates JSON through Zod. A hidden field, origin check and six requests per minute per process/IP limit abuse. Serverless instances can reset or split counts. Before public exposure configure shared edge throttling and confirm trusted proxy behavior. On provider errors check configuration and provider logs without recording form bodies. Switch back to demo and redeploy to stop delivery.
