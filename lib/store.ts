import type { Tree } from "./tree";

const KEY = "branches:current-tree";

export function saveTree(tree: Tree | null) {
  if (typeof window === "undefined") return;
  if (tree === null) {
    window.localStorage.removeItem(KEY);
    return;
  }
  window.localStorage.setItem(KEY, JSON.stringify(tree));
}

export function loadTree(): Tree | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Tree;
  } catch {
    return null;
  }
}
