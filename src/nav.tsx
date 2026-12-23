"use client";
import { ThemeToggle } from "./theme";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useRef } from "react";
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
  const path = usePathname(),
    dialog = useRef<HTMLDialogElement>(null);
  function items(mobile = false) {
    return links.map(([name, url], i) => (
      <Link
        key={name}
        href={url}
        aria-current={path === url.split("#")[0] ? "page" : undefined}
        onClick={() => dialog.current?.close()}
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
      <header id="top">
        <Link href="/" className="identity">
          {path === "/" ? (
            <>
              <span className="compact">
                <Signature />
              </span>
              <span className="descriptor">
                <Mark id="initial-t" /> Tiffany Larson <span>/</span> Graphic
                Designer
              </span>
            </>
          ) : (
            <Signature />
          )}
        </Link>
        <nav>
          {items()}
          <Social />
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
