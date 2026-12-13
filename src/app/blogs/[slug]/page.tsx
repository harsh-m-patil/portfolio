import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditionArt, source } from "@/components/writing";
import { pageMetadata } from "@/data/metadata";
import { name, socials } from "@/data/profile";
import styles from "./reader.module.css";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return source.getPages().map((p) => ({ slug: p.slugs[0] }));
}
async function article({ params }: Props) {
  const { slug } = await params;
  return source.getPage([slug]) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { data, url } = await article(props);
  return pageMetadata({
    title: `${data.title} | ${name}`,
    description: data.description ?? "",
    path: url,
    image: data.imageUrl,
    published: data.published,
  });
}

export default async function Post(props: Props) {
  const { data, slugs, url } = await article(props);
  const pages = source.getPages();
  const index = pages.findIndex((page) => page.url === url);
  const next = pages[(index + 1) % pages.length];
  const sections = data.toc.filter(({ depth }) => depth === 2);
  const Body = data.body;

  return (
    <article className={styles.reader}>
      <header className={styles.heading}>
        <Link href="/blogs" className={styles.back}>
          <ArrowLeft size={16} /> All writing
        </Link>
        <div className={styles.stamp} data-paper={index % 3}>
          <EditionArt slug={slugs[0]} />
          Notes / {String(index + 1).padStart(2, "0")}
        </div>
        <div className={styles.title}>
          <h1>{data.title}</h1>
          <p>{data.description}</p>
          <time dateTime={data.published}>
            {new Date(data.published).toLocaleDateString("en-US", {
              dateStyle: "long",
              timeZone: "UTC",
            })}
          </time>
        </div>
      </header>
      <div className={styles.columns}>
        {sections.length > 1 && (
          <aside className={styles.contents}>
            <h2>On this page</h2>
            <ol>
              {sections.map(({ url, title }) => (
                <li key={url}>
                  <a href={url}>{title}</a>
                </li>
              ))}
            </ol>
          </aside>
        )}
        <div className={styles.prose}>
          <Body
            components={{
              Callout: ({
                title,
                children,
              }: {
                title?: string;
                children: React.ReactNode;
              }) => (
                <aside className={styles.callout}>
                  {title && <strong>{title}</strong>}
                  {children}
                </aside>
              ),
              img: ({ src, alt }) =>
                src ? (
                  <Image
                    src={src}
                    alt={alt ?? ""}
                    sizes="(max-width: 740px) 94vw, 680px"
                    {...(typeof src === "string" && {
                      width: 800,
                      height: 450,
                    })}
                  />
                ) : null,
            }}
          />
        </div>
      </div>
      <aside className={styles.author} aria-label="About the author">
        <p>
          I’m <Link href="/">{name}</Link>. I work on Swiggy’s ML platform and
          build developer tools.
        </p>
        <a href={socials[1].href}>GitHub</a>
        <a href={socials[2].href}>LinkedIn</a>
        <a href={socials[0].href}>Email me</a>
      </aside>
      {next.url !== url && (
        <Link className={styles.next} href={next.url}>
          <span>Next note</span>
          {next.data.title}
          <ArrowRight size={28} />
        </Link>
      )}
    </article>
  );
}
