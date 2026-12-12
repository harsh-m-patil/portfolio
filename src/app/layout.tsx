import "@fontsource/instrument-serif/latin-400-italic.css";
import { Analytics } from "@vercel/analytics/next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { initialPalette } from "@/components/daylight";
import { Sky, Skyline } from "@/components/landscape";
import { ThemeSwitch } from "@/components/theme";
import { name, site, socials } from "@/data/profile";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: `${name} — Software Engineer`, template: `%s | ${name}` },
  description:
    "Software engineer from Kolhapur district, India. Projects, experience, and writing about developer tools and AI.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <script>{initialPalette}</script>
      </head>
      <body>
        <Sky />
        <header>
          <nav>
            <Link className="brand" href="/" aria-label={`${name} home`}>
              <Image
                src="/icon.svg"
                width={37}
                height={27}
                alt=""
                unoptimized
              />
              <span>{name}</span>
            </Link>
            <div className="links">
              <Link href="/#projects">Projects</Link>
              <Link href="/#experience">Experience</Link>
              <Link href="/blogs">Writing</Link>
            </div>
            <ThemeSwitch />
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <span>
            © {new Date().getFullYear()} {name}
          </span>
          <div>
            {socials.map((s) => (
              <a key={s.name} href={s.href}>
                {s.name}
              </a>
            ))}
          </div>
        </footer>
        <Skyline />

        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
