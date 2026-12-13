import { Bookshelf } from "@/components/writing";
import { pageMetadata } from "@/data/metadata";
import { name } from "@/data/profile";
import styles from "./shelf.module.css";

export const metadata = pageMetadata({
  title: `Writing | ${name}`,
  description:
    "Notes on coding agents, tokenization and web development, with interactive examples and code.",
  path: "/blogs",
  image: "/blogs/writing.png",
});

function Desk() {
  return (
    <svg
      className={styles.desk}
      viewBox="0 0 88 36"
      fill="#45352e"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <defs>
        <g id="notebook">
          <path d="M0 0h31v2h-1v3h1v2H0V6h-1V1h1z" />
          <path fill="currentColor" d="M0 1h30v1H5v3h25v1H0z" />
          <path fill="#fff0ce" d="M5 2h24v3H5z" />
          <path fill="#c6ad8c" d="M5 3h17v1H5z" />
        </g>
      </defs>
      <path fill="var(--ink)" opacity=".18" d="M0 35h88v1H0z" />
      {/* Terracotta planter */}
      <path
        fill="#3f6a46"
        d="M13 24v-9H8v-2H5v-3H3V6h5v1h3v2h2v3h1V6h2V3h3V1h4v5h-2v3h-3v2h-3v7h1v-3h3v-2h6v4h-2v2h-3v1h-5v4z"
      />
      <path
        fill="#93b65f"
        d="M4 7h4v1h3v2H7V9H4zM15 6h2V4h3V2h2v3h-3v2h-2v2h-2zM17 17h2v-2h5v1h-3v1z"
      />
      <path d="M5 22h18v4h-2v6h-1v3H8v-3H7v-6H5z" />
      <path fill="#d87549" d="M6 23h16v2H6zm2 3h12v6h-1v2H9v-2H8z" />
      <path fill="#ffb577" d="M7 23h10v1H7zm2 4h2v5H9z" />
      <use href="#notebook" x="28" y="28" color="#b3d5e9" />
      <use href="#notebook" x="31" y="21" color="#ffb481" />
      <use href="#notebook" x="29" y="14" color="#c4d5a2" />
      <path fill="#c74123" d="M51 17h3v9h-1v-1h-1v1h-1z" />
      {/* Enamel mug */}
      <path
        d="M65 20h15v2h4v1h1v6h-1v1h-4v3h-2v2H67v-2h-2zm15 4v4h3v-4z"
        fillRule="evenodd"
      />
      <path fill="#ffdf96" d="M66 22h13v10h-2v2h-9v-2h-2z" />
      <path fill="#fff7cf" d="M67 23h2v8h-2z" />
      <g className={styles.steam} fill="var(--muted)" opacity=".6">
        <path d="M70 18v-3h-2v-4h2V8h1v4h-2v2h2v4z" />
        <path d="M75 17v-3h-2v-3h2V7h1v5h-2v1h2v4z" />
      </g>
    </svg>
  );
}

export default function Blogs() {
  return (
    <div className={styles.library}>
      <div className={styles.masthead}>
        <h1>
          Writing<span>.</span>
        </h1>
        <Desk />
      </div>
      <Bookshelf index />
    </div>
  );
}
