import { Fort } from "./fort";

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <svg
        aria-hidden="true"
        viewBox="0 0 360 52"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <defs>
          <path id="cloud" d="M0 10V8h4V6h5V3h3V1h8v2h3v2h4v2h4v1h3v2z" />
          <path id="spark" d="M0-2h1v2h2v1H1v2H0V1h-2V0h2z" />
          <linearGradient
            id="mist"
            x2="0"
            y2="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(0 22) scale(1 30)"
          >
            <stop stopColor="var(--ridge)" stopOpacity=".62" />
            <stop offset="1" stopColor="var(--ridge)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="foothills" href="#mist">
            <stop stopColor="var(--foothills)" stopOpacity=".75" />
            <stop offset=".48" stopColor="var(--foothills)" stopOpacity=".47" />
            <stop offset="1" stopColor="var(--foothills)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Flat-topped Sahyadri ridges fade into the grid. */}
        <g fill="url(#foothills)">
          <path
            fill="url(#mist)"
            d="M0 30H12V28H18V24H22V20H39V22H42V27H46V30H51V32H61V34H77V37H91V39H115V43H138V46H223V43H241V39H252V36H266V33H279V29H287V25H300V28H306V32H320V28H328V24H339V20H355V24H360V52H0Z"
          />
          <path d="M0 25H8V27H10V32H15V34H22V37H39V35H49V31H53V29H66V32H69V36H74V39H82V41H99V45H117V48H249V45H275V42H292V38H311V35H317V31H328V33H331V37H343V34H351V31H360V52H0Z" />
        </g>
        <g fill="var(--cloud)">
          <use href="#cloud" transform="translate(-12 13) scale(1.45)" />
          <use href="#cloud" x="29" y="25" />
          <use href="#cloud" transform="translate(93 13) scale(.6)" />
          <use href="#cloud" transform="translate(187 19) scale(.88)" />
          <use href="#cloud" transform="translate(268 28) scale(.7)" />
          <use href="#cloud" transform="translate(311 16) scale(1.22)" />
          <use href="#cloud" x="337" y="11" />
          <path d="M3 30h17v1H3zM27 24h6v1h-6zM97 21h14v1H97zM211 28h11v1h-11zM291 33h7v1h-7zM330 31h13v1h-13z" />
        </g>
        <g className="stars" fill="var(--spark)">
          <use href="#spark" x="33" y="10" />
          <use href="#spark" x="151" y="19" />
          <use href="#spark" x="318" y="8" />
          <path d="M10 7h1v1h-1zM20 12h1v1h-1zM81 24h1v1h-1zM130 7h1v1h-1zM172 10h1v1h-1zM209 5h1v1h-1zM246 26h1v1h-1zM303 16h1v1h-1zM347 6h1v1h-1z" />
        </g>
      </svg>
    </div>
  );
}

export function Skyline() {
  return (
    <Fort>
      <svg aria-hidden="true" viewBox="0 0 360 46" shapeRendering="crispEdges">
        <defs>
          <clipPath id="arch">
            <path d="M174 30V21h2v-2h2v-2h4v2h2v2h2v9z" />
          </clipPath>
          <g id="gate-leaf">
            <path fill="var(--near)" d="M0 0h6v13H0z" />
            <path fill="var(--mid)" d="M1 5h4v1H1zm0 5h4v1H1z" opacity=".6" />
            <path fill="#ffbf5b" d="M4 7h1v2H4z" />
          </g>
          <radialGradient id="torchlight">
            <stop stopColor="#ffa333" stopOpacity=".85" />
            <stop offset="1" stopColor="#ff8121" stopOpacity="0" />
          </radialGradient>
          <g id="mashal">
            <circle r="9" fill="url(#torchlight)" />
            <path fill="#ff691e" d="M-2 1v-3h1v-2h1v2h1v1h1v2z" />
            <path fill="#ffec89" d="M-1 1v-2h2v2z" />
          </g>
          <pattern
            id="rampart"
            width="5"
            height="3"
            patternUnits="userSpaceOnUse"
          >
            <rect width="3" height="3" fill="var(--mid)" />
          </pattern>
          <g id="bastion">
            <path d="M0 0h16v4h-1v11H1V4H0zM0-3h3v3H0zm6 0h4v3H6zm7 0h3v3h-3z" />
            <path fill="var(--near)" d="M0 3h16v1H0zM4 6h1v3H4zm7 0h1v3h-1z" />
          </g>
          <g id="tree">
            <path d="M0 11V6h2V3h3V1h6v2h3v3h2v5h-3v2H3v-2z" />
            <path d="M7 8h2v10H7z" fill="var(--near)" />
          </g>
        </defs>
        <path
          fill="var(--far)"
          d="M0 17h17v-3h29v3h8v3h7v3h12v3h20v-3h9v-3h18v3h8v3h15v4h76v-3h9v-4h10v-4h9v-3h26v3h10v4h20v-3h11v-3h8v-4h10v-3h28v36H0z"
        />
        <g fill="var(--mid)">
          <path d="M0 28h23v3h20v3h18v3h30v-3h14v-3h12v-3h10v-3h106v3h10v3h12v3h18v3h30v-3h13v-3h15v-3h29v18H0z" />
          {/* Panhala-inspired fort walls and central arched gate */}
          <path d="M134 21h92v9h-92zM168 15h24v13h-24zM166 13h28v3h-28z" />
          <path fill="url(#rampart)" d="M135 19h90v2h-90zM168 11h24v2h-24z" />
          <use href="#bastion" x="129" y="18" />
          <use href="#bastion" x="215" y="18" />
          <path
            fill="var(--near)"
            d="M148 24h17v1h-17zm47 0h17v1h-17zM179 1h1v12h-1z"
          />
          <g clipPath="url(#arch)">
            <path fill="#ffe498" d="M174 17h12v13h-12z" />
            <use className="gate-leaf" href="#gate-leaf" x="174" y="17" />
            <g transform="translate(360 0) scale(-1 1)">
              <use className="gate-leaf" href="#gate-leaf" x="174" y="17" />
            </g>
          </g>
          <path fill="var(--near)" d="M136 14h2v2h-2zM222 14h2v2h-2z" />
          <g className="torches">
            <use href="#mashal" x="137" y="13" />
            <use href="#mashal" x="223" y="13" />
          </g>
          {/* Keep the hoist fixed as the wave travels out to the fork. */}
          <g className="flag" fill="#ff7324">
            <rect x="180" y="1" width="2" height="5" />
            <path d="M182 1h2v5h-2z" />
            <path d="M184 1h1v5h-1zM185 1h2v3h-2zM185 5h2v1h-2z" />
            <path d="M187 2h5v1h-3v1h-2zM187 5h2v1h-2z" />
          </g>
        </g>

        <g fill="var(--near)">
          <path d="M0 44h108v-3h16v-3h13v-3h13v-3h15v-3h30v3h15v3h13v3h13v3h16v3h108v2H0z" />
          {[
            -3, 10, 21, 38, 54, 77, 90, 109, 119, 132, 209, 226, 242, 264, 285,
            305, 321, 339, 350,
          ].map((x) => (
            <use key={x} href="#tree" x={x} y={28 + (Math.abs(x) % 7)} />
          ))}
        </g>
        <g className="steps" fill="#ffbd60">
          <path d="M175 29h10v1h-10zM174 31h12v1h-12z" />
          <path d="M173 34h14v1h-14zM171 37h18v1h-18z" />
          <path d="M169 40h22v1h-22zM166 44h28v1h-28z" />
        </g>
      </svg>
    </Fort>
  );
}
