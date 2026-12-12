import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { source } from "@/components/writing";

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
  const { data } = await article(props);
  const Body = data.body;
  return (
    <section className="article">
      <Link href="/blogs">
        <ArrowLeft size={16} />
        Writing
      </Link>
      <h1>{data.title}</h1>
      <Body
        components={{
          Callout: ({
            title,
            children,
          }: {
            title?: string;
            children: React.ReactNode;
          }) => (
            <aside>
              {title && <strong>{title}</strong>}
              {children}
            </aside>
          ),
          img: ({ src, alt }) =>
            src ? (
              <Image src={src} alt={alt ?? ""} width={800} height={450} />
            ) : null,
        }}
      />
    </section>
  );
}
