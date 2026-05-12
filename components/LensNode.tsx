"use client";

import { Handle, Position, type NodeProps } from "reactflow";
import { LENS_BY_ID, type LensId } from "@/lib/lenses";

export type LensNodeData = {
  lens: LensId;
  title: string;
  summary: string;
  loading: boolean;
  expanded: boolean;
  onDeepen: (nodeId: string) => void;
};

export function LensNode({ id, data }: NodeProps<LensNodeData>) {
  const lens = LENS_BY_ID[data.lens];
  return (
    <div
      className="rounded-xl bg-white shadow-sm border border-zinc-200 p-4 flex flex-col gap-2"
      style={{ width: 320, height: 200, borderTopWidth: 4, borderTopColor: lens.accent }}
    >
      <Handle type="target" position={Position.Top} className="!bg-zinc-300" />
      <div className="flex items-center justify-between">
        <span
          className="text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: lens.accent }}
        >
          {lens.label}
        </span>
        {data.expanded && (
          <span className="text-[10px] text-zinc-400">expanded</span>
        )}
      </div>
      <div className="text-sm font-semibold text-zinc-900 leading-snug line-clamp-2">
        {data.title}
      </div>
      <div className="text-xs text-zinc-600 leading-relaxed line-clamp-4 flex-1">
        {data.summary}
      </div>
      <button
        onClick={() => data.onDeepen(id)}
        disabled={data.loading || data.expanded}
        className="mt-auto self-start text-[11px] font-medium text-zinc-500 hover:text-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {data.loading
          ? "Thinking…"
          : data.expanded
          ? "Already expanded"
          : "Go deeper →"}
      </button>
      <Handle type="source" position={Position.Bottom} className="!bg-zinc-300" />
    </div>
  );
}
