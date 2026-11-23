import { ArrowUpRight } from "lucide-react";
import { socials } from "@/data/info";
import { Section } from "./section";

export function ContactSection() {
  return (
    <Section id="contact" title="Contact">
      <ul className="flex flex-wrap gap-2.5">
        {socials.map(({ name, href, icon }) => (
          <li key={name}>
            <a
              href={href}
              target={href.startsWith("https:") ? "_blank" : undefined}
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span aria-hidden="true">{icon}</span>
              {name}
              {href.startsWith("https:") ? (
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 text-muted-foreground"
                />
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
