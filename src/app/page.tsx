import { IconBrandGithub, IconBrandLinkedin } from "@tabler/icons-react";
import { Mail } from "lucide-react";
import { Delivery } from "@/components/delivery";
import { Experience } from "@/components/experience";
import { LocalTime } from "@/components/local-time";
import { Projects } from "@/components/projects";
import { Rankala } from "@/components/rankala";
import { Toolbox } from "@/components/toolbox";
import { Workstation } from "@/components/workstation";
import { Writing } from "@/components/writing";
import { pageMetadata } from "@/data/metadata";
import { name, socials } from "@/data/profile";

export const metadata = pageMetadata({
  title: `${name} — Software Engineer`,
  description:
    "Software engineer on Swiggy’s ML platform team in Bengaluru. Explore my projects, experience and writing on developer tools and AI.",
  path: "/",
  image: "/portfolio.png",
});

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="intro">
          <div className="location">
            <Rankala />
            <LocalTime />
          </div>
          <h1>
            I’m Harsh, a<br />
            <em>software engineer</em>
            <br />
            at <Delivery />
            <span>.</span>
          </h1>
          <p className="bio">
            I build ML infrastructure and developer tools in Bengaluru. I
            studied computer science at IIIT Sri City.
          </p>
          <div className="actions">
            <a href={socials[0].href}>
              <Mail size={16} />
              Get in touch
            </a>
            <a aria-label="GitHub" href={socials[1].href}>
              <IconBrandGithub size={18} />
            </a>
            <a aria-label="LinkedIn" href={socials[2].href}>
              <IconBrandLinkedin size={19} />
            </a>
          </div>
        </div>
        <div className="art">
          <Workstation />
        </div>
      </section>
      <Projects />
      <Experience />
      <Toolbox />
      <Writing />
    </>
  );
}
