"use client";

import { Handle, Position, type NodeProps } from "reactflow";

export type RootNodeData = {
  question: string;
};

export function RootNode({ data }: NodeProps<RootNodeData>) {
  return (
    <div
      className="rounded-2xl bg-zinc-900 text-white p-5 flex flex-col justify-center"
      style={{ width: 480, height: 120 }}
    >
      <div className="text-[10px] uppercase tracking-widest text-zinc-400 mb-1">
        Question
      </div>
      <div className="text-base font-medium leading-snug">{data.question}</div>
      <Handle type="source" position={Position.Bottom} className="!bg-zinc-600" />
    </div>
  );
}
