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
          Contribution history is unavailable.{" "}
          <a className="underline" href="https://github.com/harsh-m-patil">
            View GitHub profile
          </a>
          .
        </p>
      </Section>
    );
  }

  return (
    <Section id="github" title="GitHub activity">
      <div className="min-w-0">
        <p className="mb-2 font-mono text-xs text-muted-foreground">
          {contributions[0].date} –{" "}
          {contributions[contributions.length - 1].date}
        </p>
        <ContributionGraph
          className="w-full"
          data={contributions}
          blockSize={12}
          blockMargin={2}
          blockRadius={0}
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
              {({ totalCount }) => (
                <div className="text-muted-foreground">
                  {totalCount.toLocaleString("en")} contributions ·{" "}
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
