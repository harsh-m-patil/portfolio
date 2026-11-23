import { skillGroups } from "@/data/info";
import { Section } from "./section";
import { SkillBadge } from "./skill-badge";

export function SkillsSection() {
  return (
    <Section id="skills" title="Skills">
      <dl className="divide-y divide-border">
        {skillGroups.map(({ label, skills }) => (
          <div
            key={label}
            className="grid gap-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[8rem_1fr]"
          >
            <dt className="text-sm leading-9 text-muted-foreground">{label}</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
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
