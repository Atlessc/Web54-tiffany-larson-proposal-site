"use client";
import { finishWipe, swapTheme } from "./hero-swap";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

function syncChrome() {
  const color = getComputedStyle(document.body).backgroundColor;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", color);
}

export function ThemeToggle() {
  const path = usePathname();
  useEffect(() => {
    syncChrome();
    return finishWipe;
  }, [path]);
  function toggle() {
    const root = document.documentElement;
    const theme =
      (root.dataset.intent ?? root.dataset.theme) === "light"
        ? "dark"
        : "light";
    swapTheme(theme, syncChrome);
    try {
      localStorage.setItem("tiffany-theme", theme);
    } catch {}
  }
  return (
    <button type="button" className="themeButton" onClick={toggle}>
      <span className="day">
        <span className="sr-only">Switch to light mode</span>
        <svg
          width="28"
          height="28"
          viewBox="0 0 32 32"
          aria-hidden="true"
          fill="currentColor"
        >
          <path d="M16 8C28 6 26 23 16 24C5 25 6 9 16 8ZM16 1Q20 0 16 6Q13 5 16 1M14 31Q12 30 16 26Q19 27 14 31M2 14Q9 14 6 17Q0 18 2 14M26 15Q32 12 31 16Q25 19 26 15M5 4Q9 4 9 9Q4 8 5 4M23 22Q29 24 27 28Q24 28 23 22M22 9Q24 3 28 5Q28 8 22 9M4 26Q6 21 10 22Q8 28 4 26" />
        </svg>
      </span>
      <span className="night">
        <span className="sr-only">Switch to dark mode</span>
        <svg
          width="28"
          height="28"
          viewBox="0 0 32 32"
          aria-hidden="true"
          fill="currentColor"
        >
          <path d="M18 3C-1 2 -3 30 16 30Q26 30 30 18C13 28 8 12 18 3M24 3Q23 10 30 9Q23 11 22 17Q23 10 16 11Q23 9 24 3" />
        </svg>
      </span>
    </button>
  );
}
