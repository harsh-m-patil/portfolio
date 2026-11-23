import { unstable_cache } from "next/cache";

import snapshot from "@/data/github-activity.json";

export type GitHubContributionActivity = {
  date: string;
  count: number;
  level: number;
};

type GitHubContributionsResponse = {
  contributions: GitHubContributionActivity[];
};

export const GITHUB_USERNAME = "harsh-m-patil";

const GITHUB_CONTRIBUTIONS_URL = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`;

export const getGitHubContributions = unstable_cache(
  async () => {
    try {
      const res = await fetch(GITHUB_CONTRIBUTIONS_URL, {
        signal: AbortSignal.timeout(4500),
      });

      if (!res.ok) {
        return snapshot;
      }

      const data = (await res.json()) as GitHubContributionsResponse;
      return data.contributions?.length ? data.contributions : snapshot;
    } catch {
      return snapshot;
    }
  },
  ["github-contributions-with-snapshot"],
  { revalidate: 86400 },
);
