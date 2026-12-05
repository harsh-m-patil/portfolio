import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

export function baseOptions(): BaseLayoutProps {
  return {
    themeSwitch: { enabled: false },
    nav: {
      title: <span className="font-mono text-sm">❯_ harsh</span>,
      url: "/",
    },
    links: [
      { text: "portfolio", url: "/" },
      { text: "github", url: "https://github.com/harsh-m-patil" },
    ],
  };
}
