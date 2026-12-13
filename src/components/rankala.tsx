import { LocationPreview } from "./location-preview";

export function Rankala() {
  return (
    <LocationPreview>
      <svg viewBox="0 0 144 76" shapeRendering="crispEdges" aria-hidden="true">
        <defs>
          <linearGradient id="dusk" x2="0" y2="1">
            <stop stopColor="#bc88a9" />
            <stop offset=".64" stopColor="#ffac78" />
            <stop offset="1" stopColor="#ffdb93" />
          </linearGradient>
          <linearGradient id="water" x2="0" y2="1">
            <stop stopColor="#ee9b77" />
            <stop offset="1" stopColor="#75648a" />
          </linearGradient>
          <g id="tower">
            <path d="M0 0v-14h-1v-2h1v-2h2v-2h1v-2h1v2h1v2h2v2h1v2H7V0z" />
            <path fill="#ffc686" d="M1-12h1v3H1zm2 0h1v3H3zm2 0h1v3H5z" />
          </g>
          <path id="bird" d="M0 0h2v1h2V0h2v1H4v1H2V1H0z" />
        </defs>
        <path fill="url(#dusk)" d="M0 0h144v48H0z" />
        <circle cx="100" cy="35" r="10" fill="#fff2b2" />
        <path
          fill="#ffdab0"
          d="M10 13h16v-2h7v2h6v1H10zM111 21h16v-2h5v2h12v1h-33zM86 32h10v1H86z"
        />
        <g className="birds" fill="#563654">
          <use href="#bird" x="66" y="18" />
          <use href="#bird" x="75" y="14" />
          <use href="#bird" x="81" y="20" />
        </g>
        <path
          fill="#a56579"
          d="M0 39h48v-2h17v3h8v2h11v2h25v-3h6v-2h6v-3h19v2h4v10H0z"
        />
        {/* Palace silhouette on the western shore. */}
        <g fill="#462e51">
          <path d="M0 39h9v-5h11v-3h16v3h11v7h8v2h7v3h62v-2h5v-2h4v-2h6v-2h5v10H0z" />
          <use href="#tower" x="9" y="44" />
          <use href="#tower" x="40" y="44" />
          <use href="#tower" transform="translate(23 43) scale(1.4)" />
          <path fill="#ffb569" d="M18 36h2v3h-2zm18 0h2v3h-2zM27 36h2v5h-2z" />
        </g>
        <path fill="url(#water)" d="M0 48h144v28H0z" />
        <path
          fill="#59395a"
          opacity=".55"
          d="M0 48h62v2H47v2h-4v2h5v1H34v2h-8v2H13v-2H0zM125 48h19v7h-9v-3h-10zM17 61h13v1H17zM0 64h11v1H0z"
        />
        <g className="reflections" fill="#ffdf93">
          <path d="M91 49h17v1H91zm4 5h16v1H95zm-6 5h12v1H89zm10 6h7v1h-7z" />
          <path d="M88 51h15v1H88zm6 5h11v1H94zm2 6h14v1H96zm-4 7h10v1H92z" />
        </g>
        <path
          fill="#ffc590"
          d="M9 52h9v1H9zm15 3h6v1h-6zm25 5h19v1H49zm-9 8h7v1h-7zm78-13h9v1h-9zm6 13h14v1h-14z"
        />
      </svg>
      <figcaption className="postcard-caption">
        Rankala Lake <span lang="mr">कोल्हापूर</span>
      </figcaption>
    </LocationPreview>
  );
}
