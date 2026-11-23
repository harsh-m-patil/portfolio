"use client";

import type * as PageTree from "fumadocs-core/page-tree";
import { TreeContextProvider } from "fumadocs-ui/contexts/tree";
import type { ReactNode } from "react";

export interface DocsLayoutProps {
  tree: PageTree.Root;
  children: ReactNode;
}

export function DocsLayout({ tree, children }: DocsLayoutProps) {
  return (
    <TreeContextProvider tree={tree}>
      <div
        id="nd-docs-layout"
        className="mx-auto min-h-screen max-w-[50rem] [--fd-nav-height:0px]"
      >
        {children}
      </div>
    </TreeContextProvider>
  );
}
