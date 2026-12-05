export type PaneKind = "readme" | "claude" | "shell";

export type Leaf = { type: "pane"; id: string; kind: PaneKind };
export type Split = {
  type: "split";
  id: string;
  dir: "row" | "col";
  sizes: number[];
  children: LayoutNode[];
};
export type LayoutNode = Leaf | Split;

export type Direction = "L" | "R" | "U" | "D";

export const LAYOUTS = [
  "even-horizontal",
  "even-vertical",
  "main-horizontal",
  "main-vertical",
  "tiled",
] as const;
export type LayoutName = (typeof LAYOUTS)[number];

const MIN_SIZE = 8;

let seq = 0;
export function uid(prefix: string) {
  seq += 1;
  return `${prefix}${seq}`;
}

export const pane = (id: string, kind: PaneKind): Leaf => ({
  type: "pane",
  id,
  kind,
});

export function split(
  id: string,
  dir: Split["dir"],
  children: LayoutNode[],
  sizes = even(children.length),
): Split {
  return { type: "split", id, dir, sizes, children };
}

function even(count: number) {
  return Array.from({ length: count }, () => 100 / count);
}

export function leaves(node: LayoutNode): Leaf[] {
  return node.type === "pane" ? [node] : node.children.flatMap(leaves);
}

/** Identity of a split's shape; changes when its children change. */
export function splitKey(node: Split) {
  return `${node.id}:${node.children.map((child) => child.id).join(",")}`;
}

function contains(node: LayoutNode, id: string): boolean {
  return node.type === "pane"
    ? node.id === id
    : node.children.some((child) => contains(child, id));
}

function mapLeaves(
  node: LayoutNode,
  fn: (leaf: Leaf) => LayoutNode,
): LayoutNode {
  if (node.type === "pane") return fn(node);
  return { ...node, children: node.children.map((c) => mapLeaves(c, fn)) };
}

export function splitPane(
  node: LayoutNode,
  targetId: string,
  dir: Split["dir"],
  added: Leaf,
): LayoutNode {
  if (node.type === "pane") {
    return node.id === targetId
      ? split(uid("s"), dir, [node, added], [50, 50])
      : node;
  }
  const index = node.children.findIndex(
    (child) => child.type === "pane" && child.id === targetId,
  );
  if (index >= 0 && node.dir === dir) {
    const half = node.sizes[index] / 2;
    return {
      ...node,
      children: node.children.toSpliced(index + 1, 0, added),
      sizes: node.sizes.toSpliced(index, 1, half, half),
    };
  }
  return {
    ...node,
    children: node.children.map((child) =>
      splitPane(child, targetId, dir, added),
    ),
  };
}

export function removePane(
  node: LayoutNode,
  targetId: string,
): LayoutNode | null {
  if (node.type === "pane") return node.id === targetId ? null : node;
  const index = node.children.findIndex((child) => contains(child, targetId));
  if (index < 0) return node;
  const next = removePane(node.children[index], targetId);
  if (next) {
    return { ...node, children: node.children.with(index, next) };
  }
  const children = node.children.toSpliced(index, 1);
  if (children.length === 1) return children[0];
  const freed = node.sizes[index];
  const neighbour = index > 0 ? index - 1 : 0;
  const sizes = node.sizes.toSpliced(index, 1);
  return {
    ...node,
    children,
    sizes: sizes.with(neighbour, sizes[neighbour] + freed),
  };
}

export function swapPanes(node: LayoutNode, a: string, b: string) {
  const all = leaves(node);
  const first = all.find((leaf) => leaf.id === a);
  const second = all.find((leaf) => leaf.id === b);
  if (!first || !second) return node;
  return mapLeaves(node, (leaf) =>
    leaf.id === a ? second : leaf.id === b ? first : leaf,
  );
}

/** Shifts every pane one slot forward (or back), keeping the shape. */
export function rotatePanes(node: LayoutNode, step: 1 | -1) {
  const all = leaves(node);
  let index = 0;
  return mapLeaves(node, () => {
    const from = (index - step + all.length) % all.length;
    index += 1;
    return all[from];
  });
}

export function setSizes(
  node: LayoutNode,
  splitId: string,
  sizes: number[],
): LayoutNode {
  if (node.type === "pane") return node;
  if (node.id === splitId) return { ...node, sizes };
  return {
    ...node,
    children: node.children.map((child) => setSizes(child, splitId, sizes)),
  };
}

/** Moves the border of `paneId` in `direction`, like `resize-pane -L/-R/-U/-D`. */
export function resizePane(
  node: LayoutNode,
  paneId: string,
  direction: Direction,
  amount: number,
): LayoutNode {
  const axis = direction === "L" || direction === "R" ? "row" : "col";
  const sign = direction === "R" || direction === "D" ? 1 : -1;

  function visit(current: LayoutNode): LayoutNode | null {
    if (current.type === "pane") return null;
    const index = current.children.findIndex((c) => contains(c, paneId));
    if (index < 0) return null;
    const inner = visit(current.children[index]);
    if (inner) {
      return { ...current, children: current.children.with(index, inner) };
    }
    if (current.dir !== axis || current.children.length < 2) return null;
    const border =
      sign > 0
        ? index < current.children.length - 1
          ? index
          : index - 1
        : index > 0
          ? index - 1
          : index;
    const left = current.sizes[border];
    const right = current.sizes[border + 1];
    const delta = Math.max(
      MIN_SIZE - left,
      Math.min(right - MIN_SIZE, sign * amount),
    );
    if (delta === 0) return null;
    return {
      ...current,
      sizes: current.sizes
        .with(border, left + delta)
        .with(border + 1, right - delta),
    };
  }

  return visit(node) ?? node;
}

export function applyLayout(name: LayoutName, panes: Leaf[]): LayoutNode {
  if (panes.length === 1) return panes[0];
  const [main, ...rest] = panes;
  const restNode = (dir: Split["dir"]) =>
    rest.length === 1 ? rest[0] : split(uid("s"), dir, rest);
  switch (name) {
    case "even-horizontal":
      return split(uid("s"), "row", panes);
    case "even-vertical":
      return split(uid("s"), "col", panes);
    case "main-horizontal":
      return split(uid("s"), "col", [main, restNode("row")], [60, 40]);
    case "main-vertical":
      return split(uid("s"), "row", [main, restNode("col")], [60, 40]);
    case "tiled": {
      const columns = Math.ceil(Math.sqrt(panes.length));
      const rows: LayoutNode[] = [];
      for (let i = 0; i < panes.length; i += columns) {
        const row = panes.slice(i, i + columns);
        rows.push(row.length === 1 ? row[0] : split(uid("s"), "row", row));
      }
      return rows.length === 1 ? rows[0] : split(uid("s"), "col", rows);
    }
  }
}
