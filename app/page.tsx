"use client";

import { useCallback, useEffect, useState } from "react";
import { QuestionBar } from "@/components/QuestionBar";
import { TopBar } from "@/components/TopBar";
import { TreeView } from "@/components/TreeView";
import { LENSES, type LensId } from "@/lib/lenses";
import { treeToMarkdown } from "@/lib/markdown";
import { loadTree, saveTree } from "@/lib/store";
import { addNode, newTree, pathFromRoot, type Tree } from "@/lib/tree";

type RootResponse = {
  nodes: { lens: LensId; title: string; summary: string }[];
  error?: string;
};

type DeepenResponse = {
  children: { title: string; summary: string }[];
  error?: string;
};

export default function Home() {
  const [tree, setTree] = useState<Tree | null>(null);
  const [rootLoading, setRootLoading] = useState(false);
  const [loadingNodeIds, setLoadingNodeIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = loadTree();
    if (stored) setTree(stored);
  }, []);

  useEffect(() => {
    saveTree(tree);
  }, [tree]);

  const handleAsk = useCallback(async (question: string) => {
    setError(null);
    setRootLoading(true);
    const fresh = newTree(question);
    setTree(fresh);

    try {
      const res = await fetch("/api/expand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "root", question }),
      });
      const data = (await res.json()) as RootResponse;
      if (!res.ok || data.error) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const order = LENSES.map((l) => l.id);
      const sorted = [...data.nodes].sort(
        (a, b) => order.indexOf(a.lens) - order.indexOf(b.lens)
      );

      setTree((prev) => {
        if (!prev) return prev;
        const next: Tree = JSON.parse(JSON.stringify(prev));
        for (const n of sorted) {
          addNode(next, {
            parentId: null,
            lens: n.lens,
            title: n.title,
            summary: n.summary,
            depth: 0,
          });
        }
        return next;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRootLoading(false);
    }
  }, []);

  const handleDeepen = useCallback(
    async (nodeId: string) => {
      if (!tree) return;
      setError(null);
      setLoadingNodeIds((prev) => {
        const next = new Set(prev);
        next.add(nodeId);
        return next;
      });

      try {
        const node = tree.nodes[nodeId];
        if (!node) throw new Error("Node not found");
        const path = pathFromRoot(tree, nodeId).map((n) => ({
          title: n.title,
          summary: n.summary,
        }));

        const res = await fetch("/api/expand", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "deepen",
            rootQuestion: tree.question,
            lens: node.lens,
            path,
          }),
        });
        const data = (await res.json()) as DeepenResponse;
        if (!res.ok || data.error) {
          throw new Error(data.error || `Request failed (${res.status})`);
        }

        setTree((prev) => {
          if (!prev) return prev;
          const next: Tree = JSON.parse(JSON.stringify(prev));
          const parent = next.nodes[nodeId];
          if (!parent) return prev;
          for (const child of data.children) {
            addNode(next, {
              parentId: nodeId,
              lens: parent.lens,
              title: child.title,
              summary: child.summary,
              depth: parent.depth + 1,
            });
          }
          return next;
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoadingNodeIds((prev) => {
          const next = new Set(prev);
          next.delete(nodeId);
          return next;
        });
      }
    },
    [tree]
  );

  const handleNew = () => {
    if (!tree) return;
    if (!confirm("Start a new tree? The current one will be cleared.")) return;
    setTree(null);
    setError(null);
  };

  const handleExport = () => {
    if (!tree) return;
    const md = treeToMarkdown(tree);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `branches-${new Date(tree.createdAt).toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasTree = tree !== null && Object.keys(tree.nodes).length > 0;

  return (
    <div className="flex flex-col h-screen">
      <TopBar hasTree={hasTree} onNew={handleNew} onExport={handleExport} />
      {!tree ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 bg-zinc-50">
          <div className="text-center max-w-xl">
            <h1 className="text-3xl font-semibold tracking-tight mb-3">
              Think in branches, not threads.
            </h1>
            <p className="text-zinc-600 text-sm leading-relaxed">
              Ask a hard question. Get five framings instead of one answer.
              Drill into any of them.
            </p>
          </div>
          <QuestionBar onSubmit={handleAsk} disabled={rootLoading} />
          {rootLoading && (
            <div className="text-xs text-zinc-500">
              Generating five lenses…
            </div>
          )}
          {error && (
            <div className="text-xs text-red-600 max-w-xl text-center">
              {error}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 relative bg-zinc-50">
          <TreeView
            tree={tree}
            loadingNodeIds={loadingNodeIds}
            onDeepen={handleDeepen}
          />
          {rootLoading && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 text-xs text-zinc-500 bg-white border border-zinc-200 rounded-full px-3 py-1.5 shadow-sm">
              Generating five lenses…
            </div>
          )}
          {error && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2 max-w-md text-center">
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
