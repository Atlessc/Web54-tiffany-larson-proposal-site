"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { Arrow, Mark } from "./brand";
import type { Project } from "./content";
import { event } from "./events";
type Piece = {
  path: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};
export function Gallery({ images }: { images: Piece[] }) {
  const ref = useRef<HTMLDialogElement>(null),
    x = useRef(0),
    [index, set] = useState(0),
    piece = images[index],
    n = images.length;
  const [failed, setFailed] = useState("");
  if (!piece) return <p>Artwork is currently unavailable.</p>;
  function step(d: number) {
    set((i) => (i + n + d) % n);
  }
  return (
    <>
      <div className="pieces">
        {images.map((a, j) => (
          <button
            className="piece"
            key={a.path}
            aria-label={
              String(j + 1).padStart(2, "0") +
              " / " +
              a.caption +
              " — expand artwork"
            }
            onClick={(e) => {
              e.currentTarget.focus();
              set(j);
              ref.current?.showModal();
              event("Project Gallery Opened");
            }}
          >
            <Image
              src={a.path}
              alt={a.alt}
              width={a.width}
              height={a.height}
              sizes="(max-width:700px) 95vw, 65vw"
            />
            <small>
              {String(j + 1).padStart(2, "0")} / {a.caption}
              <Mark id="outbound" />
            </small>
          </button>
        ))}
      </div>
      <dialog
        aria-label="Artwork viewer"
        ref={ref}
        className="lightbox"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onTouchStart={(e) => (x.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const delta = x.current - e.changedTouches[0].clientX;
          if (Math.abs(delta) > 60) step(Math.sign(delta));
        }}
      >
        <section>
          <button
            aria-label="Close gallery"
            onClick={() => ref.current?.close()}
          >
            <Mark id="close" />
          </button>
          <div>
            {failed === piece.path ? (
              <p role="alert">
                This artwork couldn’t load.{" "}
                <button onClick={() => setFailed("")}>Retry</button>
              </p>
            ) : (
              <Image
                onError={() => setFailed(piece.path)}
                src={piece.path}
                alt={piece.alt}
                fill
                unoptimized
              />
            )}
          </div>
          <nav>
            {n > 1 && (
              <button aria-label="Previous artwork" onClick={() => step(-1)}>
                <Arrow back />
              </button>
            )}
            <span aria-live="polite">
              {index + 1} / {n} · {piece.caption}
            </span>
            {n > 1 && (
              <button aria-label="Next artwork" onClick={() => step(1)}>
                <Arrow />
              </button>
            )}
          </nav>
        </section>
      </dialog>
    </>
  );
}
export function Share({ project: p }: { project: Project }) {
  const [status, set] = useState("");
  async function share() {
    const url = new URL(p.path, location.origin).href;
    event("Project Share Selected", p.slug);
    try {
      if (navigator.share) {
        await navigator.share({ title: p.title, text: p.description, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      set("Link copied");
    } catch (e) {
      if ((e as Error).name !== "AbortError") set("Copy this link: " + url);
    }
  }
  return (
    <div>
      <button onClick={share}>
        Share project{" "}
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          aria-hidden
          fill="currentColor"
        >
          <path d="M8 11L17 5C16 -1 25 1 22 7Q20 10 17 8L9 13L17 17C22 13 26 22 19 23Q15 23 16 19L7 15C0 19 -1 7 6 9Z" />
        </svg>
      </button>
      <span role="status">{status}</span>
    </div>
  );
}
