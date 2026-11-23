import type { ReactNode } from "react";

type SkillBadgeProps = {
  name: string;
  icon: ReactNode;
};

export function SkillBadge({ name, icon }: SkillBadgeProps) {
  return (
    <span className="skill-chip">
      <span aria-hidden="true">{icon}</span>
      <span className="min-w-0">{name}</span>
    </span>
  );
}
