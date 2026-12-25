"use client";
import { ThemeToggle } from "./theme";
import { exitHome, cancelExit } from "./hero-swap";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Mark, Signature } from "./brand";
import { instagram } from "./content";
import { event, enabled } from "./events";
import { Analytics } from "@vercel/analytics/next";
const links = [
  ["Work", "/#work"],
  ["About", "/about"],
  ["Contact", "/contact"],
];
export function Social() {
  return (
    <a
      className="social"
      href={instagram}
      onClick={() => event("Instagram Selected")}
    >
      <Mark id="instagram" /> Instagram <Mark id="outbound" />
    </a>
  );
}
export function Nav() {
  const router = useRouter();
  const path = usePathname(),
    dialog = useRef<HTMLDialogElement>(null);
  // The nav survives route changes. Retire a mobile modal when its
  // trigger disappears, including rotation and browser history navigation.
  useEffect(() => {
    const drawer = dialog.current!;
    const desktop = matchMedia("(min-width: 701px)");
    const close = () => drawer.close();
    desktop.addEventListener("change", close);
    return () => {
      desktop.removeEventListener("change", close);
      close();
    };
  }, [path]);
  function items(mobile = false) {
    return links.map(([name, url], i) => (
      <Link
        key={name}
        href={url}
        aria-current={path === url.split("#")[0] ? "page" : undefined}
        onClick={() => dialog.current?.close()}
        onNavigate={(e) => {
          if (path !== "/") return;
          if (!i) {
            cancelExit();
            return;
          }
          if (exitHome(() => router.push(url))) e.preventDefault();
        }}
      >
        {mobile ? (
          <>
            <Mark id={"index-0" + (i + 1)} />
            <Mark id={name.toLowerCase()} label={name} />
          </>
        ) : (
          <>
            {name}
            {i === 2 && <Mark id="outbound" />}
            <Mark id="swash" />
          </>
        )}
      </Link>
    ));
  }
  return (
    <>
      <header id="top" className={path === "/" ? "masthead" : undefined}>
        <Link
          href="/"
          className="identity"
          onNavigate={cancelExit}
          aria-label={
            path === "/" ? "Tiffany Larson — Graphic Designer" : undefined
          }
        >
          {path === "/" ? (
            <>
              <span className="compact">
                <Signature />
              </span>
              <span className="descriptor">
                <svg
                  className="pressMark"
                  width="42"
                  height="36"
                  viewBox="0 0 50 42"
                  aria-hidden
                >
                  <path
                    fill="currentColor"
                    d="M19 1Q23 -2 24 4L26 16L41 4Q46 2 44 7L30 18L48 19Q52 20 47 23L29 22L43 32Q43 37 39 34L27 26L30 40Q27 43 25 39L22 26L6 37Q1 36 6 32L19 22L1 23Q-1 19 3 19L18 18L6 9Q6 5 10 8L22 16Z"
                  />
                </svg>
                <span className="nameplate">
                  Tiffany Larson <span>/</span>
                </span>{" "}
                Graphic Designer
              </span>
            </>
          ) : (
            <Signature eager={path.startsWith("/home/") || path === "/about"} />
          )}
        </Link>
        <nav>
          {items()}
          {path !== "/" && <Social />}
        </nav>
        <ThemeToggle />
        <button
          className="toggle"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={(e) => {
            e.currentTarget.focus();
            dialog.current?.showModal();
            event("Navigation Opened");
          }}
        >
          <Mark id="menu" />
        </button>
      </header>
      <dialog className="drawer" aria-label="Navigation" ref={dialog}>
        <section>
          <header>
            <Signature />
            <button
              aria-label="Close menu"
              onClick={() => dialog.current?.close()}
            >
              <span className="cross">
                <i />
                <i />
                <i />
              </span>
            </button>
          </header>
          <nav>{items(true)}</nav>
          <footer>
            <Social />
            @tiffanydotpng
          </footer>
        </section>
      </dialog>
      {enabled && (
        <Analytics
          beforeSend={(e) => ({ ...e, url: e.url.split(/[?#]/)[0] })}
        />
      )}
    </>
  );
}
