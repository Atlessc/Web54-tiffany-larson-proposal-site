import "@fontsource-variable/space-grotesk";
import "./globals.css";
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("tiffany-theme")==="light")document.documentElement.dataset.theme="light"}catch{}`,
          }}
        />
      </head>
      <body className="flex-col content-between">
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
            <a href="#top">
              Back to top <Mark id="outbound" />
            </a>
          </footer>
        </div>
      </body>
    </html>
  );
}
