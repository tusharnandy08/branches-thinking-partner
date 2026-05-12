"use client";

export function TopBar({
  hasTree,
  onNew,
  onExport,
}: {
  hasTree: boolean;
  onNew: () => void;
  onExport: () => void;
}) {
  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-zinc-200 bg-white">
      <div className="flex items-baseline gap-2">
        <span className="text-lg font-semibold tracking-tight">Branches</span>
        <span className="text-xs text-zinc-500">
          a tree-shaped thinking partner
        </span>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onExport}
          disabled={!hasTree}
          className="text-xs px-3 py-1.5 rounded-md border border-zinc-200 text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Export markdown
        </button>
        <button
          onClick={onNew}
          disabled={!hasTree}
          className="text-xs px-3 py-1.5 rounded-md border border-zinc-200 text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          New tree
        </button>
      </div>
    </header>
  );
}
