import { useId } from "react";

// Each filled brush silhouette has a separate, wider centreline for drawing it.
const brushes = {
  night: {
    box: "0 0 840 340",
    ink: "M0 132 C42 84 119 33 218 18 C115 42 35 98 0 141Z M0 270C35 307 104 322 218 269C119 324 33 318 0 276Z M548 94 C683 43 815 15 827 109 C836 178 742 239 663 281 C744 231 817 166 810 111 C803 45 700 40 548 104Z M589 78 Q775 12 819 83 Q772 15 589 81Z M823 150Q804 200 708 255Q796 199 823 150Z",
    line: "M219 18Q-50 73 -24 215Q-11 355 218 269L548 98C703 34 813 32 819 111Q826 192 663 281",
  },
  rear: {
    box: "0 0 680 245",
    ink: "M138 227C-86 260 16 121 294 60C493 12 639 -7 662 32C696 94 444 185 345 204C467 165 669 83 651 38C639 3 488 22 294 70C10 142 -54 240 135 217Q144 218 138 226Z M597 17Q694 19 646 76Q690 20 597 19Z",
    line: "M139 221C-69 251 6 133 294 65C488 17 639 -2 657 35C688 86 459 177 345 204",
  },
  front: {
    box: "0 0 475 145",
    ink: "M0 145C155 64 437 -29 461 15Q474 40 349 88Q475 28 445 20C399 4 167 72 14 145ZM177 70Q374 -6 443 9Q378 -1 177 73Z",
    line: "M0 145C166 69 433 -19 454 18Q467 36 349 88",
  },
  arrow: {
    box: "0 0 410 280",
    ink: "M314 6C409 13 443 97 330 137C228 172 112 151 22 255Q47 240 68 241Q73 242 65 246C46 250 24 263 10 274Q1 279 5 265Q15 232 29 214Q33 210 30 219Q22 238 19 250C102 147 223 161 322 119C397 88 380 25 314 6Z M343 10Q403 23 399 66Q400 26 343 13Z M134 176Q190 151 240 148Q183 157 134 179Z M17 254Q42 224 79 205Q44 226 17 257Z",
    line: "M308 4C407 19 417 100 325 129C213 167 92 156 12 266L29 215L8 271L74 241",
  },
};
export function Brush({ kind }: { kind: keyof typeof brushes }) {
  const id = useId(),
    b = brushes[kind];
  return (
    <svg aria-hidden className={"brush " + kind} viewBox={b.box}>
      <defs>
        <mask
          id={id}
          maskUnits="userSpaceOnUse"
          x="-50"
          y="-50"
          width="950"
          height="480"
        >
          <path
            className="nib"
            d={b.line}
            stroke="white"
            strokeWidth="45"
            fill="none"
            strokeLinecap="butt"
            pathLength="1"
            strokeDasharray="1 2"
          />
        </mask>
      </defs>
      <path fill="currentColor" d={b.ink} mask={"url(#" + id + ")"} />
    </svg>
  );
}
export function Spark({ solo = false }) {
  return (
    <svg
      aria-hidden
      className={"spark " + (solo ? "solo" : "pair")}
      viewBox="0 0 84 85"
      fill="currentColor"
    >
      <path d="M37 0C34 26 34 29 65 22C32 33 32 32 23 71C27 34 28 35 0 40C27 31 27 33 37 0Z" />
      {!solo && (
        <path d="M65 34Q60 54 83 50Q60 57 57 83Q59 57 39 64Q60 55 65 34Z" />
      )}
    </svg>
  );
}

// Coordinates follow the original 350:292 lettering, including the L terminal.
const strokes = [
  "M-14 33Q55 58 131 6",
  "M60 35Q48 103 30 151",
  "M116 65Q82 48 88 139",
  "M178 15L104 37L154 66L105 68L102 154",
  "M160 41Q126 84 132 152",
  "M176 72L216 80Q135 143 193 115L221 84L208 135",
  "M233 122Q239 64 230 56Q264 12 272 111L303 30",
  "M300 32Q279 116 342 24L306 143",
  "M23 184L79 159Q60 245 13 257L108 288",
  "M82 185L116 201Q42 256 117 224L114 268",
  "M137 251L143 177L179 183L225 149Q154 145 231 219L147 224",
  "M264 128Q220 199 266 186L238 124L307 145",
  "M286 145L275 227L346 130L320 230",
];
export function SignedName() {
  const id = useId();
  return (
    <h1 aria-label="Tiffany Larson">
      <div className="signatureHover">
        <svg
          aria-hidden
          className="signature"
          viewBox="0 0 350 292"
          overflow="visible"
        >
          <defs>
            <mask
              id={id}
              maskUnits="userSpaceOnUse"
              x="-25"
              y="-25"
              width="400"
              height="350"
            >
              {strokes.map((d, i) => (
                <path
                  key={i}
                  className="letterTrace"
                  d={d}
                  strokeWidth="65"
                  stroke="white"
                  strokeLinejoin="round"
                  strokeLinecap="butt"
                  fill="none"
                  pathLength="1"
                  strokeDasharray="1 2"
                />
              ))}
            </mask>
            <mask id={id + "-alpha"} style={{ maskType: "alpha" }}>
              <image href="/images/brand/brand.webp" width="350" height="292" />
            </mask>
          </defs>
          <g className="printRun" data-mask={"url(#" + id + ")"}>
            <rect
              className="registration"
              width="350"
              height="292"
              fill="var(--lime)"
              mask={"url(#" + id + "-alpha)"}
            />
            <rect
              className="keyInk"
              width="350"
              height="292"
              fill="var(--color-midnight)"
              mask={"url(#" + id + "-alpha)"}
            />
          </g>
        </svg>
        <span className="discipline" aria-hidden>
          Graphic
          <br />
          Designer
        </span>
      </div>
    </h1>
  );
}
