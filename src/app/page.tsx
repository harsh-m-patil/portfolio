import { IconBrandGithub, IconBrandLinkedin } from "@tabler/icons-react";
import { Mail, MapPin } from "lucide-react";
import Image from "next/image";
import { LocalTime } from "@/components/local-time";
import { Projects } from "@/components/projects";
import { Toolbox } from "@/components/toolbox";
import { Workstation } from "@/components/workstation";
import { Writing } from "@/components/writing";
import { location, socials, workExperience } from "@/data/profile";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="intro">
          <div className="location">
            <MapPin size={15} />
            {location}
            <LocalTime />
          </div>
          <h1>
            I’m Harsh, a<br />
            <em>software engineer</em>
            <br />
            at{" "}
            <a href="https://www.swiggy.com/">
              <Image src="/swiggy-com-logo.svg" alt="" width={46} height={46} />{" "}
              Swiggy
            </a>
            <span>.</span>
          </h1>
          <p className="bio">
            I work on ML infrastructure and build developer tools.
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
      <section id="experience">
        <h2>Experience</h2>
        {workExperience.map((job) => (
          <article className="job" key={job.company}>
            <h3>
              <Image src={job.logo} width={36} height={36} alt="" />
              {job.company}
            </h3>
            <ol>
              {job.roles.map((role) => (
                <li
                  key={role.title}
                  className="position"
                  aria-current={role.current ? "step" : undefined}
                >
                  <h4>{role.title}</h4>
                  <small>{role.period}</small>
                  <p>{role.highlight}</p>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </section>
      <Toolbox />
      <Writing />
    </>
  );
}
