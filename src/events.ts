import { track } from "@vercel/analytics";
export const enabled =
  process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";
export function event(name: string, slug?: string) {
  if (enabled && process.env.NEXT_PUBLIC_EVENTS_ENABLED === "true")
    try {
      track(name, slug ? { slug } : undefined);
    } catch {}
}
