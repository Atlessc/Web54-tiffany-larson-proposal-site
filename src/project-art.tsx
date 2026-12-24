export function Meximodo() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 723 172"
      fill="currentColor"
      className="folio-word"
    >
      <g transform="translate(0 28) rotate(-3)" fillRule="evenodd">
        <path d="M5 56C11 37 59 5 73 11C91 17 61 69 71 64C91 49 142 -3 160 1C181 6 117 101 134 124C146 143 108 150 104 126Q100 107 131 43C116 58 82 100 67 106C47 114 43 99 53 66C32 112 27 147 8 143C-9 137 16 107 46 46C28 51 3 73 5 56" />
        <path d="M164 90C148 121 194 102 222 76Q232 70 229 81C204 114 168 135 147 117C122 97 169 36 202 45C231 54 198 85 164 90M172 75Q195 67 193 60Q187 56 172 75" />
        <path d="M242 84C235 72 215 53 228 46Q241 39 257 68C279 48 295 38 300 46Q304 52 266 86C277 103 300 111 286 124Q270 139 250 101C230 121 213 144 205 132Q200 126 242 84" />
        <path d="M309 53C314 40 338 41 328 60C318 78 312 117 297 113Q280 106 309 53M320 31C304 21 328 -5 342 12C351 22 334 39 320 31" />
        <path d="M342 55Q345 40 364 49Q370 52 362 71C388 43 407 40 403 78C430 44 457 35 451 62C446 84 429 110 439 126Q446 145 423 139Q404 129 426 80C408 93 399 121 387 117Q374 114 382 77C360 94 351 132 333 122Q319 117 342 55" />
        <path d="M459 122C424 110 467 35 506 47C551 60 493 133 459 122M470 99C479 110 518 61 496 67Q477 75 470 99" />
        <path d="M568 54Q588 -5 606 3C627 12 574 87 592 113C605 136 569 140 565 111L564 98C540 124 522 130 512 116C496 89 547 36 568 54M536 98C542 101 566 75 560 70Q548 64 536 98" />
        <path d="M617 129C576 122 610 40 661 47C716 56 660 132 617 129M625 105C637 116 685 58 655 69Q630 79 625 105" />
      </g>
    </svg>
  );
}
export function Swoop() {
  return (
    <svg aria-hidden className="folio-swoop" viewBox="0 0 710 80">
      <path
        fill="currentColor"
        d="M6 69C123 24 622 -10 688 20Q730 40 663 63Q650 66 664 57C816 -21 186 41 14 78Q-2 82 6 69"
      />
    </svg>
  );
}
export function Smile() {
  return (
    <svg aria-hidden viewBox="0 0 110 110" className="folio-smile">
      <path
        d="M57 9 70 39 101 41 77 63 83 98 55 81 22 100 31 64 7 40 42 38Z"
        fill="#d4ff21"
        stroke="white"
        strokeLinejoin="round"
        strokeWidth="15"
      />
      <path
        d="M57 9 70 39 101 41 77 63 83 98 55 81 22 100 31 64 7 40 42 38Z"
        fill="#d4ff21"
        stroke="#140b1b"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <path
        d="M47 45v7m15-7v7M42 60Q54 76 69 60"
        fill="none"
        strokeLinecap="round"
        strokeWidth="4"
        stroke="#140b1b"
      />
    </svg>
  );
}
export function Spark() {
  return (
    <svg aria-hidden viewBox="0 0 95 85" className="folio-star">
      <path
        fill="currentColor"
        d="M62 0Q47 40 78 37Q46 41 32 79Q42 42 0 46Q43 38 62 0M82 36Q76 57 95 55Q74 58 65 84Q71 60 49 63Q72 58 82 36"
      />
    </svg>
  );
}
export function Spiral({ slug }: { slug: string }) {
  const loops: Record<string, string> = {
    stonecrop:
      "M-35 220C268 120 308 -82 403 53S-223 525 109 377S1129 336 955 644S219 965 87 663",
    "stepping-stones":
      "M-30 172Q285 -70 311 42T82 304C-50 407 54 765 281 651S617 423 902 539S745 927 498 782Q352 701 136 833",
    logos:
      "M-15 122Q598 -61 389 56T22 410Q-8 658 259 477T970 283Q1083 718 747 762T120 798",
    "personal-projects":
      "M-50 206Q178 77 350 42C477 16 -212 326 117 684S1120 414 922 320S409 817 752 849Q923 864 980 735",
    blaseball:
      "M-41 189Q302 18 388 69L86 222C-136 478 190 851 401 784L853 567Q1047 432 965 661Q837 813 538 845",
  };
  return (
    <svg aria-hidden className="folio-spiral" viewBox="0 0 1000 900">
      <path
        d={
          loops[slug] ??
          "M-18 197C320 8 591 -47 407 62C276 122 -24 218 31 398C100 625 1106 511 948 687C824 826 415 879 204 727"
        }
        stroke="currentColor"
        fill="none"
        pathLength="1"
        strokeDasharray="1 1"
        strokeWidth="16"
        strokeLinecap="round"
      />
    </svg>
  );
}
