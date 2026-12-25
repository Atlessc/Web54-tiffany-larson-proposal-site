import "@fontsource-variable/space-grotesk";
import "./globals.css";
import "./hero.css";
import "./work.css";
import { Nav, Social } from "@/nav";
import { Arrow, Mark } from "@/brand";
import Link from "next/link";
export const metadata = {
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
      ...[16, 32, 48, 96].map((n) => ({
        url: "/icons/favicon-" + n + "x" + n + ".png",
        sizes: n + "x" + n,
        type: "image/png",
      })),
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="flex-col content-between">
        {/* Parser-only, static HTML. Resolve the preference before any visible
            markup, even if framework chunks are delayed. Client remounts
            must preserve the active theme and never re-run the bootstrap. */}
        <span
          hidden
          data-theme-bootstrap=""
          dangerouslySetInnerHTML={{
            __html: `<script>
              { const rootTheme = document.documentElement.dataset;
              try { if(localStorage.view==="index") rootTheme.view="index"; if (localStorage.getItem("tiffany-theme") === "light") rootTheme.theme = "light" } catch {}
              if (location.pathname === "/" && !location.hash && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
                rootTheme.opening = "pending";
                if (!rootTheme.view) rootTheme.board = "pending";
                setTimeout(() => { if (rootTheme.board) rootTheme.board = "expired" }, 900);
                setTimeout(() => { if (rootTheme.opening) rootTheme.opening = "expired" }, 900);
              }
            }</script>`,
          }}
        />
        <div>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Nav />
          <main id="main">{children}</main>
        </div>
        <div>
          <footer>
            <Social />
            <Link href="/contact" className="invite">
              <Mark id="talk" label="Let’s talk" />
              <Arrow />
            </Link>
            <Link href="#top" prefetch={false}>
              Back to top <Mark id="outbound" />
            </Link>
          </footer>
        </div>
      </body>
    </html>
  );
}
