import { LensId } from "./lenses";

export type BranchNode = {
  id: string;
  parentId: string | null;
  lens: LensId;
  title: string;
  summary: string;
  depth: number;
  children: string[];
};

export type Tree = {
  id: string;
  question: string;
  createdAt: number;
  nodes: Record<string, BranchNode>;
  rootChildren: string[];
};

export function newTree(question: string): Tree {
  return {
    id: cryptoRandomId(),
    question,
    createdAt: Date.now(),
    nodes: {},
    rootChildren: [],
  };
}

export function addNode(
  tree: Tree,
  node: Omit<BranchNode, "id" | "children">
): BranchNode {
  const id = cryptoRandomId();
  const full: BranchNode = { ...node, id, children: [] };
  tree.nodes[id] = full;
  if (node.parentId === null) {
    tree.rootChildren.push(id);
  } else {
    tree.nodes[node.parentId]?.children.push(id);
  }
  return full;
}

export function pathFromRoot(tree: Tree, nodeId: string): BranchNode[] {
  const out: BranchNode[] = [];
  let cur: BranchNode | undefined = tree.nodes[nodeId];
  while (cur) {
    out.unshift(cur);
    cur = cur.parentId ? tree.nodes[cur.parentId] : undefined;
  }
  return out;
}

function cryptoRandomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
