import { ChevronDown, CodeXml } from "lucide-react";
import Image from "next/image";
import { workExperience } from "@/data/info";
import { Section } from "./section";

export function WorkExperienceSection() {
  return (
    <Section id="work" title="Experience">
      <ol className="companies">
        {workExperience.map(({ company, location, roles }) => (
          <li key={company}>
            <div className="company">
              <Image
                src={company === "Swiggy" ? "/swiggy.jpeg" : "/talnex.png"}
                width={24}
                height={24}
                alt=""
              />
              <h3>{company}</h3>
              <span>{location}</span>
            </div>
            <ol className="roles">
              {roles.map((role) => (
                <li key={role.title} data-current={role.current || undefined}>
                  <details open={role.current}>
                    <summary>
                      <CodeXml className="role-symbol" size={22} />
                      <span>
                        <strong>{role.title}</strong>
                        <small>
                          {role.period} · {role.type}
                        </small>
                      </span>
                      <ChevronDown aria-hidden="true" size={16} />
                    </summary>
                    <div className="role-detail">
                      <p>{role.highlight}</p>
                      <ul>
                        {role.contributions.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </Section>
  );
}
