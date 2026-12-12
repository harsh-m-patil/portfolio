import { loader } from "fumadocs-core/source";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { docs } from "@/.source";
import { Diagram } from "./diagram";

export const source = loader({
  baseUrl: "/blogs",
  source: docs.toFumadocsSource(),
});

export function EditionArt({ slug }: { slug: string }) {
  const pattern =
    slug === "agent-harness" ? "orbit" : slug === "cors" ? "wave" : "fan";
  return <Diagram pattern={pattern} />;
}

export function Bookshelf({ index = false }: { index?: boolean }) {
  const Title = index ? "h2" : "h3";
  return (
    <div className="shelf">
      {source.getPages().map(({ url, data, slugs }, i) => (
        <Link key={url} href={url} className="post">
          <div className="book">
            <div className="edition">
              Notes / {String(i + 1).padStart(2, "0")}
              <ArrowUpRight size={18} aria-hidden="true" />
            </div>
            <Title>{data.title}</Title>
            <EditionArt slug={slugs[0]} />
          </div>
          {index && <p>{data.description}</p>}
        </Link>
      ))}
    </div>
  );
}

export function Writing() {
  return (
    <section id="writing">
      <h2>Writing</h2>
      <Bookshelf />
    </section>
  );
}
