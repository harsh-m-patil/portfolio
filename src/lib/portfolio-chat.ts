export const PORTFOLIO_AGENTS = ["claude", "codex", "pi"] as const;
export type PortfolioAgent = (typeof PORTFOLIO_AGENTS)[number];

export const AGENT_NAMES: Record<PortfolioAgent, string> = {
  claude: "Claude",
  codex: "Codex",
  pi: "Pi",
};

export type AgentTurn = { role: "user" | "assistant"; text: string };

export const MAX_TURN_LENGTH = 2000;
export const MAX_TURNS = 9;
