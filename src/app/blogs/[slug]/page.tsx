import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditionArt, source } from "@/components/writing";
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
  const { data } = await article(props);
  return {
    title: data.title,
    description: data.description,
    openGraph: { images: data.imageUrl ? [data.imageUrl] : [] },
  };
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
