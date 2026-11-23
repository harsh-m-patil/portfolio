import Image from "next/image";
import { workExperience } from "@/data/info";
import { Section } from "./section";

export function WorkExperienceSection() {
  return (
    <Section id="work" title="Work experience">
      <ol className="space-y-6">
        {workExperience.map(({ company, iconUrl, location, roles }) => (
          <li
            key={company}
            className="border-b border-border pb-5 last:border-b-0 last:pb-0"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Image
                src={iconUrl}
                width={36}
                height={36}
                alt=""
                className="size-9 rounded-lg bg-white object-cover ring-1 ring-border"
              />
              <h3 className="text-lg font-semibold tracking-tight">
                {company}
              </h3>
              <p className="ml-auto text-xs text-muted-foreground">
                {location}
              </p>
            </div>

            <ol className="ml-[17px] mt-4">
              {roles.map(
                ({
                  title,
                  type,
                  period,
                  current,
                  highlight,
                  contributions,
                }) => (
                  <li
                    key={title}
                    className="relative border-l border-border pb-5 pl-5 last:pb-0 sm:pl-6"
                  >
                    <span
                      aria-hidden="true"
                      data-current={current || undefined}
                      className="absolute top-1.5 left-0 size-2 -translate-x-1/2 rounded-full border border-muted-foreground bg-background ring-4 ring-background sm:top-2 data-current:border-orange-600 data-current:bg-orange-500"
                    />

                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h4 className="text-sm font-semibold tracking-tight sm:text-base">
                        {title}
                      </h4>
                      <p className="font-mono text-xs text-muted-foreground">
                        {period}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{type}</p>

                    <p className="mt-3 text-sm leading-relaxed font-medium">
                      {highlight}
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted-foreground marker:text-muted-foreground/60">
                      {contributions.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </li>
                ),
              )}
            </ol>
          </li>
        ))}
      </ol>
    </Section>
  );
}
