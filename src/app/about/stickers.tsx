import { Spark } from "@/project-art";

const black = "#1c0921",
  lilac = "#cf76d7",
  lime = "#d4fa22",
  paper = "#fff8e9";
const screen =
  "M14 35L36 22Q47 17 66 21L80 22L48 4L55 3L84 21L108 1L114 3L95 22L138 23Q159 23 160 46L161 109Q160 126 144 127L149 140H139L130 129L54 130L49 144H39L41 130H31L25 140H17L21 125Q2 120 4 102V56Q4 41 14 35";
const stub =
  "M14 8L177 6Q178 22 191 22V37Q175 45 191 56V72Q176 74 177 88L13 89Q12 75 1 74L2 58Q20 51 2 39V23Q15 22 14 8Z";
const wing =
  "M94 43Q55 27 24 32C-5 35 -3 59 33 84Q18 98 41 106Q62 112 67 137Q84 127 97 79Z";
function Border({ d }: { d: string }) {
  return (
    <>
      <path d={d} stroke={paper} strokeWidth="14" />
      <path d={d} fill={lilac} />
    </>
  );
}
function Television() {
  return (
    <svg
      className="decal television"
      viewBox="-6 -10 178 164"
      stroke={black}
      strokeLinejoin="round"
      strokeWidth="4"
      fill={black}
    >
      <Border d={screen} />
      <circle cx="49" cy="3" r="6" fill={lime} />
      <circle cx="114" cy="3" r="6" fill={lime} />
      <path
        d="M32 127Q21 49 37 24M10 59L24 54M10 65L24 60M10 71L24 66M10 77L24 72M10 83L24 78M10 89L24 84M10 95L24 90"
        fill="none"
        strokeWidth="2"
      />
      <rect
        x="41"
        y="32"
        width="91"
        height="86"
        rx="12"
        strokeWidth="2"
        fill="none"
      />
      <path d="M48 45Q54 35 87 36T123 45Q132 76 121 103Q116 113 86 113T50 103Q41 70 48 45" />
      <path
        fill={paper}
        stroke="none"
        d="M53 66Q51 42 71 43Q57 48 53 66M118 84Q121 107 94 106Q113 101 118 84"
      />
      <path
        className="play-glyph"
        fill={lime}
        stroke="none"
        d="M76 54Q76 51 80 53L107 71Q110 74 106 76L78 92Q75 94 75 90Z"
      />
      {[47, 70, 92].map((y) => (
        <circle
          key={y}
          cx="145"
          cy={y}
          r={y === 92 ? 4 : 8}
          fill={lime}
          strokeWidth="3"
        />
      ))}
      <path d="M142 50L148 43M141 74L148 66" strokeWidth="3" />
    </svg>
  );
}
function Ticket() {
  return (
    <svg
      className="decal ticket"
      viewBox="-18 -5 222 133"
      stroke={black}
      strokeWidth="4"
      strokeLinejoin="round"
    >
      <g transform="translate(-6 32) rotate(6 90 40)">
        <Border d={stub} />
        <path d="M141 6V88" strokeDasharray="6 5" />
      </g>
      <path d={stub} stroke={paper} strokeWidth="14" />
      <path d={stub} fill={lime} />
      <path d="M140 7V86" strokeDasharray="8 5" />
      <path
        fill={black}
        d="M82 15L94 39L124 39L100 55L108 80L82 64L54 81L65 54L42 38L73 38Z"
      />
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          strokeWidth={(i % 3) + 2}
          d={"M152 " + (23 + 5.4 * i) + "h22"}
        />
      ))}
      {Array.from({ length: 6 }, (_, i) =>
        Array.from({ length: 7 - i }, (_, j) => (
          <circle
            key={i + ":" + j}
            cx={22 + j * 5}
            cy={13 + i * 5}
            r="1.25"
            stroke="none"
            fill={black}
          />
        )),
      )}
    </svg>
  );
}
function Moth() {
  return (
    <svg
      className="decal moth"
      viewBox="-8 -5 216 154"
      fill={black}
      stroke={black}
      strokeWidth="3"
      strokeLinejoin="round"
    >
      {[false, true].map((side) => (
        <g
          key={String(side)}
          transform={side ? "translate(200) scale(-1 1)" : undefined}
        >
          <path
            d="M98 41Q94 16 54 8"
            fill="none"
            stroke={paper}
            strokeWidth="14"
          />
          <path d="M98 41Q94 16 54 8Q77 31 89 26" strokeWidth="1" />
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M${54 + i * 5} ${3 + i * 1.8}l8 12`}
              strokeWidth="1.5"
            />
          ))}
          <g className="wing">
            <Border d={wing} />
            <path d="M93 57L33 84L78 74L60 81M48 49Q61 29 80 38Q65 73 48 49M42 94Q55 80 70 92Q56 109 42 94" />
            <path
              fill={lime}
              d="M26 33Q-4 41 33 84Q21 95 37 101T67 134L72 115Q61 120 61 106Q49 111 48 101Q36 101 47 80Q42 83 39 73Q29 75 30 66Q20 67 24 59Q12 57 20 49Q13 42 26 33ZM54 44Q56 59 74 44Q61 66 49 48ZM44 94Q57 81 69 93Q55 104 44 94ZM77 87L79 95L86 96L79 99L76 107L74 99L68 97L74 94Z"
              strokeWidth="2"
            />
            <circle cx="56" cy="93" r="3" />
            <path
              d="M73 56L75 63L81 64L75 66L72 71L71 66L65 64L71 62Z"
              stroke="none"
            />
            {Array.from({ length: 6 }, (_, i) => (
              <path
                key={i}
                d={`M${28 + i * 3} ${43 + i * 6}l26 2`}
                strokeWidth="1.6"
                strokeDasharray="1.5 3"
              />
            ))}
          </g>
        </g>
      ))}
      <path d="M89 60Q88 27 101 35Q115 36 110 63L100 112Z" fill={lime} />
      <path
        d="M90 56L97 46L96 53L103 48L109 57M91 63Q99 69 109 63M92 74Q100 81 108 74M94 85Q100 91 106 85"
        strokeWidth="5"
        fill="none"
      />
    </svg>
  );
}
export function Stickers({ graph }: { graph: boolean }) {
  return (
    <div aria-hidden className="sticker-sheet">
      {graph && (
        <div className="squared">
          <i className="masking" />
        </div>
      )}
      <Television />
      <Ticket />
      <Moth />
      <Spark />
    </div>
  );
}
