import Image from "next/image";
import { workExperience } from "@/data/profile";

export function Experience() {
  return (
    <section id="experience">
      <h2>Experience</h2>
      {workExperience.map(({ company, logo, location, roles }) => (
        <article className="job" key={company}>
          <header>
            <Image src={logo} width={36} height={36} alt="" />
            <h3>{company}</h3>
            <span>{location}</span>
          </header>
          <ol>
            {roles.map((role) => (
              <li
                className="position"
                key={role.title}
                aria-current={role.current ? "step" : undefined}
              >
                <div>
                  <h4>{role.title}</h4>
                  <small>{role.period}</small>
                  <small>{role.type}</small>
                </div>
                <div className="contributions">
                  <p>{role.highlight}</p>
                  <ul>
                    {role.contributions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </section>
  );
}
