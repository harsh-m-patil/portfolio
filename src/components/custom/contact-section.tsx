import { socials } from "@/data/info";

export function ContactSection() {
  return (
    <nav id="contact" className="social-strip" aria-label="Social profiles">
      {socials
        .filter((social) => social.href.startsWith("https:"))
        .map(({ name, href, icon }) => (
          <a href={href} key={href} aria-label={name} title={name}>
            {icon}
          </a>
        ))}
    </nav>
  );
}
