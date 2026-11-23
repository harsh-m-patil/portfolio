import {
  aiTools,
  databases,
  languages,
  technologies,
  tools,
} from "@/data/info";
import { Section } from "./section";
import { SkillBadge } from "./skill-badge";

const skillGroups = [
  { label: "Languages", skills: languages },
  { label: "Frameworks & technologies", skills: technologies },
  { label: "Databases", skills: databases },
  { label: "Developer tools", skills: tools },
  { label: "AI tools", skills: aiTools },
];

export function SkillsSection() {
  return (
    <Section id="skills" title="Skills">
      <div className="divide-y divide-border">
        {skillGroups.map(({ label, skills }) => (
          <div key={label} className="py-5 first:pt-0 last:pb-0">
            <h3 className="mb-3 text-sm font-semibold tracking-tight">
              {label}
            </h3>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2 md:grid-cols-3">
              {skills.map(({ name, icon }) => (
                <li key={name}>
                  <SkillBadge name={name} icon={icon} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
