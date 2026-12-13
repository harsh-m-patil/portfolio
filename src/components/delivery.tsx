import { SwiggyLink } from "./swiggy-link";

export function Delivery() {
  return (
    <SwiggyLink>
      <svg viewBox="0 0 144 76" shapeRendering="crispEdges" aria-hidden="true">
        <defs>
          <linearGradient id="evening" x2="0" y2="1">
            <stop stopColor="#9576ac" />
            <stop offset=".6" stopColor="#ff9672" />
            <stop offset="1" stopColor="#ffe292" />
          </linearGradient>
          <g id="apartment">
            <path d="M0 0h4v-3h5v3h4v24H0z" />
            <path
              fill="#ffcd83"
              d="M2 3h2v2H2zm6 0h3v2H8zM5 8h2v2H5zm3 5h3v2H8z"
            />
          </g>
          <g id="street-tree">
            <path d="M0 0v-12h-3v-3h-2v-2h3v3h3v-6h2v5h3v-2h2v3H6v2H3V0z" />
            <path d="M-10-16v-6h3v-3h6v-3h8v3h3v2h4v6h-3v2H5v-2H0v2h-6v-1z" />
          </g>
          <g id="wheel">
            <circle r="4" fill="#271f38" />
            <circle r="2" fill="#dcae99" />
            <path fill="#56405a" d="M-1-1h2v2h-2z" />
          </g>
        </defs>
        <path fill="url(#evening)" d="M0 0h144v48H0z" />
        <circle cx="100" cy="23" r="12" fill="#fff0ac" />
        <path
          fill="#ffcf9b"
          d="M8 13h11v-2h9v2h6v1H8zm31 6h15v1H39zm65 1h12v-2h8v2h8v1h-28z"
        />
        <g fill="#ab6176">
          <path d="M0 18h9v8h7v-4h9v9h18v-5h9v3h7v-8h9v9h9v-4h9v5h19v-4h14v-9h7v6h18v24H0z" />
          <use href="#apartment" x="29" y="17" />
          <use href="#apartment" x="129" y="12" />
        </g>
        {/* Metro viaduct and train */}
        <path
          fill="#664264"
          d="M0 33h144v4H0zm22 4h12v2h-3v9h-6v-9h-3zm83 0h12v2h-3v9h-6v-9h-3z"
        />
        <g className="metro">
          <path fill="#ffdab3" d="M47 25h48v8H43v-4z" />
          <path
            fill="#553856"
            d="M46 27h5v3h-8zm8 0h6v3h-6zm8 0h6v3h-6zm10 0h6v3h-6zm8 0h6v3h-6zm8 0h5v3h-5z"
          />
          <path fill="#a95377" d="M43 31h52v1H43zm26-6h2v8h-2z" />
        </g>
        <g fill="#42304f">
          <use href="#street-tree" x="10" y="53" />
          <use href="#street-tree" x="133" y="53" />
          <path d="M0 45h16v-3h7v4h14v-2h8v2h49v-2h8v-2h6v4h10v-3h12v1h14v9H0z" />
        </g>
        <path fill="#d38881" d="M0 53h144v3H0z" />
        <path fill="#61435f" d="M0 56h144v20H0z" />
        <path stroke="#f9bb91" strokeDasharray="13 11" d="M0 70h144" />
        <g className="scooter">
          <ellipse cx="73" cy="65" rx="21" ry="2" fill="#392942" />
          <use href="#wheel" x="62" y="61" />
          <use href="#wheel" x="84" y="61" />
          <path
            fill="#ffe5ba"
            d="M55 59v-4h3v-3h12v6h7l3-8h-2v-3h6v3h-2l3 7h3v2h-7v2H69v-2z"
          />
          <path
            fill="#ff590b"
            d="M54 41h11v11H54zm13 10v-9h2v-2h5v3h2v3h5v2h-7v-2h-2v5z"
          />
          <path fill="#ffaf54" d="M54 41h11v2H54zm13 2h2v7h-2z" />
          <path
            fill="#fff5d7"
            d="M58 44h3v1h-2v1h2v2h-1v1h-1v-1h-1v-1h2v-1h-2zM83 47h2v3h-2z"
          />
          <path
            fill="#33263f"
            d="M58 51h9v-2h8v2h2v7h-4v-5H58zm10-15h9v3h-3v2h-5v-2h-1z"
          />
          <path fill="#ff6716" d="M67 37v-4h2v-2h6v2h2v2h-5v2z" />
          <path fill="#ffbf76" d="M69 32h5v1h-5zm4 5h3v2h-3z" />
        </g>
      </svg>
    </SwiggyLink>
  );
}
