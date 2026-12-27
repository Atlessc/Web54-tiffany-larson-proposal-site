import Image from "next/image";
import { Mark } from "./brand";
import { projectImage, projects } from "./content";

// Small seeded offsets preserve registration across renders and themes.
function tornEdge(seed: number) {
  let state = seed + 11;
  function jitter() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return (state >>> 16) / 65535;
  }
  const points: string[] = [];
  for (let side = 0; side < 4; side++) {
    const count = side % 2 ? 65 : 121;
    for (let k = 0; k < count; k++) {
      const u = (k + jitter() * 0.55) / count;
      const v = (0.001 + jitter() ** 2 * 0.008) * (side % 2 ? 0.75 : 1);
      const x = [u, 1 - v, 1 - u, v][side],
        y = [v, u, 1 - v, 1 - u][side];
      points.push(x.toFixed(4) + "," + y.toFixed(4));
    }
  }
  return "M" + points.join(" ") + "Z";
}
const edges = projects.map((_, j) => tornEdge(j));
export function Drawing() {
  return (
    <svg
      className="sweeps"
      aria-hidden
      viewBox="0 0 1340 1347"
      preserveAspectRatio="none"
    >
      <defs>
        {edges.map((d, j) => (
          <clipPath key={j} id={"edge-" + j} clipPathUnits="objectBoundingBox">
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <path d="M-34 380C176 199 641 76 727 167C827 270 51 543 14 524C71 581 251 508 376 464C677 318 747 204 711 177C635 118 215 211 -34 402Z" />
      <path d="M93 365C-43 569 55 560 399 410L382 455C-68 649 -57 587 93 365ZM793 492Q1171 317 1380 465L1375 414Q1162 299 793 492Z" />
      <path d="M-30 1134C39 875 413 752 463 794C526 847 48 1115 38 1106C53 1134 323 945 582 844C855 735 961 741 892 838C833 1012 409 1020 482 1057C542 1095 1178 649 1377 854L1377 808C1157 648 477 1061 491 1045C479 1004 1020 879 896 782C773 682 82 1190 35 1134C-13 1078 454 858 441 816C427 771 65 891 -30 1199Z" />
      <g fill="var(--lime)">
        <path d="M269 1232C443 1316 805 1326 962 1244C806 1345 416 1322 269 1232M901 1245Q989 1223 965 1249L924 1289L949 1249Q884 1256 901 1245" />
        {[
          [806, 124],
          [65, 1250],
        ].map(([x, y]) => (
          <path
            key={x}
            transform={`translate(${x} ${y})`}
            d="M0 39Q36 33 53 0Q40 36 65 32Q27 44 23 70Q31 37 0 39M37 56Q57 50 69 31Q62 50 81 47Q61 53 55 73Q56 55 37 56"
          />
        ))}
      </g>
    </svg>
  );
}
export function Print({ index }: { index: number }) {
  const p = projects[index],
    src = index < 2 ? projectImage(p.slug, index ? 1 : 12) : p.cover;
  return (
    <span className="boardArt" aria-hidden>
      <span className="stockPiece" />
      <span className="printFace">
        <Image
          src={src}
          fill
          alt=""
          sizes="(max-width:619px) 90vw,(max-width:999px) 43vw, min(28vw,510px)"
        />
      </span>
      <span className="tapeStrip" />
      {index === 2 && (
        <svg className="smile" viewBox="0 0 100 100">
          <path
            d="M53 6L66 35L98 39L74 61L80 94L50 77L19 94L26 60L3 36L37 34Z"
            stroke="white"
            strokeWidth="12"
            strokeLinejoin="round"
          />
          <path
            d="M53 6L66 35L98 39L74 61L80 94L50 77L19 94L26 60L3 36L37 34Z"
            fill="var(--lime)"
            stroke="#160d21"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M43 40v10m15-10v10M36 55q14 21 29 0"
            fill="none"
            stroke="#140b1b"
            strokeWidth="4"
          />
        </svg>
      )}
    </span>
  );
}
export function Details({ index }: { index: number }) {
  const p = projects[index];
  return (
    <>
      <span className="sticker" aria-hidden>
        <Mark id={"index-" + p.number} />
        <Mark className="inkLayer" id={"index-" + p.number} />
      </span>
      <span className="caption">
        <span className="titleText">{p.name}</span>
        <Mark id="outbound" />
      </span>
    </>
  );
}
