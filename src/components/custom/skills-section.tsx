import { skillGroups } from "@/data/info";
import { Section } from "./section";
import { SkillBadge } from "./skill-badge";

export function SkillsSection() {
  return (
    <Section id="skills" title="Stack">
      <dl className="stack-list">
        {skillGroups.map(({ label, skills }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <ul className="flex flex-wrap gap-1.5">
                {skills.map(({ name, icon }) => (
                  <li key={name}>
                    <SkillBadge name={name} icon={icon} />
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
