"use client";
import {
  useRef,
  useState,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
} from "react";
import { flushSync } from "react-dom";
import { reduced } from "./motion";
import Image from "next/image";
import Link from "next/link";
import { Arrow, Mark } from "@/brand";
import { projects } from "@/content";
import { finishWipe } from "@/hero-swap";
import { Smile } from "@/project-art";
import { Ink, NoteArrow, Swipe } from "./art";

function print(slug: string, index: number) {
  const project = projects.find(({ slug: id }) => id === slug)!;
  return {
    title: project.name,
    href: project.path,
    src:
      "/images/projects/" +
      slug +
      "/" +
      String(index).padStart(2, "0") +
      ".webp",
    alt: project.labels[index],
  };
}
const spread = print("meximodo", 12),
  shirts = print("meximodo", 2),
  cards = print("stonecrop", 1);
const choices = [
  { label: "Brand identity", ...spread },
  { label: "Print & apparel", ...shirts },
  { label: "Podcast covers", ...print("logos", 1) },
  { label: "Illustration", ...print("stonecrop", 3) },
];
export function SmallPrints({ editorial }: { editorial: boolean }) {
  return (
    <div className="print-pair">
      {[editorial ? shirts : spread, cards].map((item, i) => (
        <Link key={item.href} href={item.href}>
          <span className="proof">
            <Image src={item.src} fill unoptimized alt={item.alt} />
            {!editorial && <i className="masking" />}
          </span>
          <span className={editorial ? "credit" : "sr-only"}>
            0{i + 1} &nbsp;/&nbsp; {item.title}
            {editorial && <Mark id="outbound" />}
          </span>
        </Link>
      ))}
      {!editorial && (
        <>
          <Ink word="little" decorative />
          <NoteArrow little />
        </>
      )}
    </div>
  );
}

const storageKey = "about.work";
function Selector() {
  const [deck, setDeck] = useState([0, 1, 2, 3]);
  const front = deck[0];
  const stack = useRef<HTMLAnchorElement>(null);
  const [selection, setSelection] = useState(0);
  const requested = useRef(0);
  const generation = useRef(0);
  const effects = useRef<Animation[]>([]);
  const pending = useRef<(() => void) | null>(null);
  const waiting = useRef<MutationObserver | null>(null);
  const shuffle = useRef<{ old: number; side: number } | null>(null);
  function stop() {
    effects.current.forEach((a) => a.cancel());
    effects.current = [];
    pending.current = null;
    waiting.current?.disconnect();
    waiting.current = null;
  }
  function play(el: Element, frames: Keyframe[], duration: number, delay = 0) {
    const a = el.animate(frames, {
      id: "about-print",
      duration,
      delay,
      fill: "both",
      easing: "cubic-bezier(.21,.74,.2,1)",
    });
    effects.current.push(a);
    return a;
  }
  // The link, visible print and caption change in one React commit at
  // the hand-off between the upward lift and the return to the deck.
  function select(index: number, recalling = false) {
    if (requested.current === index) return;
    requested.current = index;
    const token = ++generation.current;
    stop();
    finishWipe();
    setSelection(index);
    const link = stack.current;
    if (!link || index === front) return;
    const img = link.querySelectorAll("img")[index];
    img.loading = "eager";
    const side = Math.sign(index - front);
    function show(immediate = false) {
      if (token !== generation.current || !stack.current) return;
      stop();
      // A late decode must never change the artwork underneath a live wipe.
      if (document.documentElement.dataset.intent) {
        waiting.current = new MutationObserver(() => {
          if (!document.documentElement.dataset.intent) show(true);
        });
        waiting.current.observe(document.documentElement, {
          attributeFilter: ["data-intent"],
        });
        return;
      }
      if (!img.naturalWidth) {
        requested.current = front;
        setSelection(front);
        return;
      }
      if (!immediate && !recalling && !reduced())
        shuffle.current = { old: front, side };
      setDeck((order) => [index, ...order.filter((i) => i !== index)]);
      try {
        sessionStorage.setItem(storageKey, String(index));
      } catch {}
    }
    function prepare() {
      if (token !== generation.current || !stack.current) return;
      if (
        !img.naturalWidth ||
        recalling ||
        reduced() ||
        document.documentElement.dataset.intent
      )
        return show();
      const old = link!.querySelector('[data-plane="0"]')!;
      const lift = play(
        old,
        [
          {},
          {
            translate: side * 12 + "px -12px",
            rotate: side * 2 + "deg",
            boxShadow: "0 12px 22px #10051844",
          },
        ],
        105,
      );
      play(
        link!.querySelector(".stack-credit")!,
        [{}, { opacity: 0.28, translate: "0 " + -side * 5 + "px" }],
        105,
      );
      pending.current = () => show(true);
      lift.finished.then(
        () => {
          if (pending.current) show();
        },
        () => {},
      );
    }
    img.decode().then(prepare, () => show(true));
  }
  useLayoutEffect(() => {
    if (!shuffle.current || !stack.current) return;
    const { old, side } = shuffle.current;
    shuffle.current = null;
    const link = stack.current;
    const prints = link.querySelectorAll(".proof");
    play(
      prints[old],
      [
        { translate: side * 12 + "px -12px", rotate: side * 2 + "deg" },
        { translate: side * 20 + "px -6px", offset: 0.3 },
        { translate: "0 0", rotate: "0deg" },
      ],
      370,
    );
    play(
      prints[front],
      [
        {
          translate: -side * 15 + "px -10px",
          rotate: -side * 2 + "deg",
          opacity: 1,
        },
        { translate: "0 -4px", offset: 0.68 },
        { translate: "0 0", rotate: "0deg" },
      ],
      397,
    );
    play(
      link.querySelector(".stack-credit")!,
      [{ opacity: 0.32, translate: "0 " + side * 6 + "px" }, {}],
      228,
      24,
    );
    play(link.querySelector(".next")!, [{ translate: "-5px 0" }, {}], 220, 72);
    play(
      link.querySelector(".folio-smile")!,
      [
        { rotate: "15deg" },
        { rotate: 15 + side * 5 + "deg", offset: 0.34 },
        { rotate: "15deg" },
      ],
      350,
      44,
    );
    for (const a of effects.current) a.onfinish = () => a.cancel();
  }, [front]);
  const recall = useEffectEvent((index: number) => select(index, true));
  useEffect(() => {
    try {
      const saved = Number(sessionStorage.getItem(storageKey));
      if (choices[saved] && saved) recall(saved);
    } catch {}
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function settle() {
      if (pending.current) flushSync(pending.current);
      for (const a of effects.current)
        if (a.playState === "running") a.finish();
    }
    window.addEventListener("work-settle", settle);
    window.addEventListener("about-settle", settle);
    media.addEventListener("change", settle);
    return () => {
      stop();
      window.removeEventListener("work-settle", settle);
      window.removeEventListener("about-settle", settle);
      media.removeEventListener("change", settle);
    };
  }, []);
  const item = choices[front];
  return (
    <>
      <div className="categories" role="group" aria-label="Choose artwork">
        {choices.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === selection}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") select(i);
            }}
            onFocus={() => select(i)}
            onClick={() => select(i)}
          >
            <small>0{i + 1}</small>
            <span>
              {label}
              <svg
                className="marker"
                viewBox="0 0 240 52"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden
              >
                <path
                  pathLength="1"
                  stroke="currentColor"
                  strokeWidth="2.45"
                  strokeLinecap="round"
                  d="M126 5C176 3 222 3 233 13C241 20 237 36 228 41C215 49 135 48 77 49C30 49 8 47 4 34C0 22 3 12 15 9C34 3 96 2 146 3Q159 3 165 4"
                />
              </svg>
            </span>
            <Mark id="outbound" />
          </button>
        ))}
      </div>
      <div className="prints">
        <Ink word="peek" decorative />
        <NoteArrow />
        <div className="dots" />
        <Link
          ref={stack}
          className="stack"
          href={item.href}
          aria-label={"View " + item.title + " — " + item.alt}
        >
          {choices.map((art, i) => (
            <span
              key={art.label}
              className="proof"
              data-plane={deck.indexOf(i)}
            >
              <Image
                fill
                unoptimized
                loading={i === 0 ? "eager" : "lazy"}
                src={art.src}
                alt={i === front ? art.alt : ""}
              />
              <i className="masking" />
            </span>
          ))}
          <Smile />
          <span className="stack-credit" aria-live="polite" aria-atomic="true">
            {item.title}
            <Arrow />
          </span>
        </Link>
      </div>
    </>
  );
}
export function WorkStack({ children }: { children: React.ReactNode }) {
  return (
    <section data-part="work" className="explore ruled">
      <h2>
        <Ink word="what" />
        <Swipe />
      </h2>
      {children}
      <Selector />
    </section>
  );
}
