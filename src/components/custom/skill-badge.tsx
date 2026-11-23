import type { ReactNode } from "react";

type SkillBadgeProps = {
  name: string;
  icon: ReactNode;
};

export function SkillBadge({ name, icon }: SkillBadgeProps) {
  return (
    <span className="flex min-h-9 items-center gap-2 text-sm leading-tight">
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-muted/50 text-muted-foreground [&_svg]:size-4"
      >
        {icon}
      </span>
      <span className="min-w-0">{name}</span>
    </span>
  );
}
