import type { PhrasingContent, RootContent } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";
import { BOLD, fg, ITALIC, link, paint, UNDERLINE, width } from "./ansi";

type Style = { codes?: number[]; href?: string };
type Span = Style & { text: string };
const colorCode = { codes: [fg.cyan] };
const options = { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] };
const STRIKETHROUGH = 9;

export function terminalText(text: string) {
  return text.replace(/\p{Cc}/gu, (char) => {
    if (char === "\n") return char;
    return char === "\t" ? "  " : "";
  });
}

function safeHref(href: string | undefined, baseUrl: string) {
  if (!href || /\p{Cc}/u.test(href)) return;
  try {
    const url = new URL(href, baseUrl);
    if (["http:", "https:", "mailto:"].includes(url.protocol)) return url.href;
  } catch {
    return;
  }
}

function styled(text: string, { codes = [], href }: Style) {
  const label = paint(text, ...codes);
  return href ? link(href, label) : label;
}

function wrapSpans(spans: Span[], columns: number, preserveWhitespace = false) {
  const lines: string[] = [];
  let line = "";
  let used = 0;
  let space = false;
  let word: Span[] = [];

  function newline() {
    lines.push(line);
    line = "";
    used = 0;
    space = false;
  }

  function flushWord() {
    if (!word.length) return;
    const size = word.reduce((sum, part) => sum + width(part.text), 0);
    if (used && used + Number(space) + size > columns && !preserveWhitespace) {
      newline();
    }
    if (space && used) {
      line += " ";
      used++;
    }
    for (const part of word) {
      let fragment = "";
      for (const char of part.text) {
        const size = width(char);
        if (used && used + size > columns) {
          if (fragment) line += styled(fragment, part);
          newline();
          fragment = "";
        }
        fragment += char;
        used += size;
      }
      if (fragment) line += styled(fragment, part);
    }
    word = [];
    space = false;
  }

  for (const span of spans) {
    for (const piece of span.text.split(/(\n|[^\S\n]+)/)) {
      if (!piece) continue;
      if (piece === "\n") {
        flushWord();
        newline();
      } else if (!preserveWhitespace && /^\s+$/.test(piece)) {
        flushWord();
        space = true;
      } else {
        word.push({ ...span, text: piece });
      }
    }
  }
  flushWord();
  lines.push(line);
  return lines;
}

export function renderMarkdown(
  text: string,
  columns: number,
  baseUrl: string,
): string[] {
  const tree = fromMarkdown(text, options);
  const definitions = new Map<string, string>();

  function collectDefinitions(nodes: RootContent[]) {
    for (const node of nodes) {
      if (node.type === "definition" && !definitions.has(node.identifier)) {
        definitions.set(node.identifier, node.url);
      } else if (
        node.type === "blockquote" ||
        node.type === "footnoteDefinition"
      ) {
        collectDefinitions(node.children);
      } else if (node.type === "list") {
        for (const item of node.children) collectDefinitions(item.children);
      }
    }
  }
  collectDefinitions(tree.children);

  function inline(nodes: PhrasingContent[], style: Style = {}): Span[] {
    return nodes.flatMap((node): Span[] => {
      switch (node.type) {
        case "text":
        case "html":
          return [
            { ...style, text: terminalText(node.value).replaceAll("\n", " ") },
          ];
        case "inlineCode":
          return [{ ...style, ...colorCode, text: terminalText(node.value) }];
        case "break":
          return [{ ...style, text: "\n" }];
        case "strong":
        case "emphasis":
        case "delete": {
          const code = {
            strong: BOLD,
            emphasis: ITALIC,
            delete: STRIKETHROUGH,
          }[node.type];
          return inline(node.children, {
            ...style,
            codes: [...(style.codes ?? []), code],
          });
        }
        case "link":
        case "linkReference": {
          const href = safeHref(
            node.type === "link" ? node.url : definitions.get(node.identifier),
            baseUrl,
          );
          return inline(
            node.children,
            href
              ? {
                  ...style,
                  href,
                  codes: [...(style.codes ?? []), fg.blue, UNDERLINE],
                }
              : style,
          );
        }
        case "image":
        case "imageReference":
          return [{ ...style, text: terminalText(node.alt ?? "") }];
        case "footnoteReference":
          return [
            {
              ...style,
              text: `[${terminalText(node.label ?? node.identifier)}]`,
            },
          ];
        default:
          return [];
      }
    });
  }

  function blocks(nodes: RootContent[], cols: number): string[] {
    return nodes.reduce<string[]>((lines, node) => {
      const block = renderBlock(node, cols);
      if (block.length) {
        if (lines.length) lines.push("");
        lines.push(...block);
      }
      return lines;
    }, []);
  }

  function renderBlock(node: RootContent, cols: number): string[] {
    switch (node.type) {
      case "paragraph":
        return wrapSpans(inline(node.children), cols);
      case "heading":
        return wrapSpans(inline(node.children, { codes: [BOLD] }), cols);
      case "code":
      case "html": {
        const prefix = paint("│ ", fg.gray);
        return wrapSpans(
          [{ ...colorCode, text: terminalText(node.value) }],
          Math.max(2, cols - 2),
          true,
        ).map((line) => prefix + line);
      }
      case "blockquote":
        return blocks(node.children, Math.max(2, cols - 2)).map(
          (line) => paint("│ ", fg.gray) + line,
        );
      case "list":
        return node.children.flatMap((item, index) => {
          const marker = node.ordered ? `${(node.start ?? 1) + index}.` : "•";
          const task =
            item.checked == null ? "" : item.checked ? "[x] " : "[ ] ";
          const prefix = `${marker} ${task}`;
          const indent = " ".repeat(prefix.length);
          const children = blocks(
            item.children,
            Math.max(2, cols - prefix.length),
          );
          return (children.length ? children : [""]).map(
            (line, i) => (i ? indent : paint(prefix, fg.gray)) + line,
          );
        });
      case "table":
        return node.children.flatMap((row, i) => {
          const spans = row.children.flatMap((cell, j) => [
            ...(j ? [{ text: " │ ", codes: [fg.gray] }] : []),
            ...inline(cell.children, i ? {} : { codes: [BOLD] }),
          ]);
          return wrapSpans(spans, cols);
        });
      case "thematicBreak":
        return [paint("─".repeat(Math.min(cols, 24)), fg.gray)];
      case "footnoteDefinition": {
        const label = `[${terminalText(node.label ?? node.identifier)}]`;
        return [paint(label, fg.gray), ...blocks(node.children, cols)];
      }
      default:
        return [];
    }
  }

  return blocks(tree.children, Math.max(2, columns));
}
