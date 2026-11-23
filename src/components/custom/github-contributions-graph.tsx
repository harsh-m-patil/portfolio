"use client";

import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
} from "@/components/ui/contribution-graph";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { GitHubContributionActivity } from "@/lib/github-contributions";
import { Section } from "./section";

type GitHubContributionsGraphProps = {
  contributions: GitHubContributionActivity[];
};

export function GitHubContributionsGraph({
  contributions,
}: GitHubContributionsGraphProps) {
  if (contributions.length === 0) {
    return (
      <Section id="github" title="GitHub activity">
        <p className="text-sm text-muted-foreground">
          Couldn&apos;t load contributions right now.
        </p>
      </Section>
    );
  }

  return (
    <Section id="github" title="GitHub activity">
      <div className="min-w-0">
        <p className="mb-2 font-mono text-xs text-muted-foreground">
          Last 12 months
        </p>
        <ContributionGraph
          className="pt-1"
          data={contributions}
          blockSize={8}
          blockMargin={1}
          blockRadius={1}
        >
          <ContributionGraphCalendar
            className="px-1 text-[11px]"
            title="GitHub Contributions"
          >
            {({ activity, dayIndex, weekIndex }) => (
              <Tooltip>
                <TooltipTrigger asChild>
                  <g>
                    <ContributionGraphBlock
                      activity={activity}
                      dayIndex={dayIndex}
                      weekIndex={weekIndex}
                    />
                  </g>
                </TooltipTrigger>
                <TooltipContent side="top" className="font-mono">
                  {activity.count} contribution
                  {activity.count === 1 ? "" : "s"} on{" "}
                  {new Date(activity.date).toLocaleDateString("en-GB")}
                </TooltipContent>
              </Tooltip>
            )}
          </ContributionGraphCalendar>
          <ContributionGraphFooter className="px-1 pt-3 text-xs">
            <ContributionGraphTotalCount>
              {({ totalCount, year }) => (
                <div className="text-muted-foreground">
                  {totalCount.toLocaleString("en")} contributions in {year} on{" "}
                  <a
                    className="font-medium underline underline-offset-4"
                    href="https://github.com/harsh-m-patil"
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub
                  </a>
                  .
                </div>
              )}
            </ContributionGraphTotalCount>
            <ContributionGraphLegend align="end" />
          </ContributionGraphFooter>
        </ContributionGraph>
      </div>
    </Section>
  );
}
