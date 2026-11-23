import { ArrowUp } from "lucide-react";
import { socials } from "@/data/info";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="hatch" aria-hidden="true" />
      <div className="footer-title">
        <strong>harshmpatil.xyz</strong>
        <a href="#top" aria-label="Back to top">
          <ArrowUp size={17} />
        </a>
      </div>
      <dl className="footer-grid">
        <div>
          <dt>Built by</dt>
          <dd>Harshwardhan Patil</dd>
        </div>
        <div>
          <dt>Source code</dt>
          <dd>
            <a href="https://github.com/harsh-m-patil/portfolio">GitHub</a>
          </dd>
        </div>
        <div>
          <dt>Typeface</dt>
          <dd>Geist</dd>
        </div>
        <div>
          <dt>Built with</dt>
          <dd>Next.js · React · MDX</dd>
        </div>
        <div>
          <dt>Elsewhere</dt>
          <dd>
            {socials
              .filter((s) => s.href.startsWith("https:"))
              .map((s) => (
                <a key={s.href} href={s.href}>
                  {s.name}{" "}
                </a>
              ))}
          </dd>
        </div>
        <div>
          <dt>Contact</dt>
          <dd>
            <a href="mailto:humpatil1@gmail.com">Email me</a>
          </dd>
        </div>
      </dl>
    </footer>
  );
}
