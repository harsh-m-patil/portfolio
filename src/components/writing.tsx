import { loader } from "fumadocs-core/source";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { docs } from "@/.source";
import { Diagram } from "./diagram";

export const source = loader({
  baseUrl: "/blogs",
  source: docs.toFumadocsSource(),
});
export function Writing({ index = false }: { index?: boolean }) {
  const Title = index ? "h1" : "h2";
  return (
    <section id="writing">
      <Title>Writing</Title>
      <div className="shelf">
        {source.getPages().map(({ url, data, slugs }, i) => (
          <Link key={url} href={url} className="post">
            <div className="book">
              <div className="edition">
                Notes / {String(i + 1).padStart(2, "0")}
                <ArrowUpRight size={18} />
              </div>
              <h3>{data.title}</h3>
              <Diagram
                pattern={
                  slugs[0] === "agent-harness"
                    ? "orbit"
                    : slugs[0] === "cors"
                      ? "wave"
                      : "fan"
                }
              />
            </div>
            {index && <p>{data.description}</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}
