"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  type Edge,
  type Node,
  ReactFlowProvider,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import { LensNode, type LensNodeData } from "./LensNode";
import { RootNode, type RootNodeData } from "./RootNode";
import { layoutTree } from "@/lib/layout";
import type { Tree } from "@/lib/tree";

const nodeTypes = {
  root: RootNode,
  lens: LensNode,
};

type Props = {
  tree: Tree;
  loadingNodeIds: Set<string>;
  onDeepen: (nodeId: string) => void;
};

function TreeViewInner({ tree, loadingNodeIds, onDeepen }: Props) {
  const { fitView } = useReactFlow();
  const lastNodeCountRef = useRef(0);

  const { nodes, edges } = useMemo(() => {
    const rfNodes: Node[] = [];
    const rfEdges: Edge[] = [];

    rfNodes.push({
      id: "__root__",
      type: "root",
      position: { x: 0, y: 0 },
      data: { question: tree.question } as RootNodeData,
      draggable: false,
    });

    for (const id of Object.keys(tree.nodes)) {
      const node = tree.nodes[id];
      const data: LensNodeData = {
        lens: node.lens,
        title: node.title,
        summary: node.summary,
        loading: loadingNodeIds.has(id),
        expanded: node.children.length > 0,
        onDeepen,
      };
      rfNodes.push({
        id,
        type: "lens",
        position: { x: 0, y: 0 },
        data: data as unknown as Record<string, unknown>,
      });
      const sourceId = node.parentId === null ? "__root__" : node.parentId;
      rfEdges.push({
        id: `${sourceId}->${id}`,
        source: sourceId,
        target: id,
        type: "smoothstep",
        style: { stroke: "#d4d4d8", strokeWidth: 1.5 },
      });
    }

    const laidOut = layoutTree(rfNodes, rfEdges);
    return { nodes: laidOut, edges: rfEdges };
  }, [tree, loadingNodeIds, onDeepen]);

  useEffect(() => {
    if (nodes.length !== lastNodeCountRef.current) {
      lastNodeCountRef.current = nodes.length;
      requestAnimationFrame(() => {
        fitView({ padding: 0.15, duration: 400 });
      });
    }
  }, [nodes.length, fitView]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      fitView
      minZoom={0.2}
      maxZoom={1.5}
      proOptions={{ hideAttribution: true }}
      nodesDraggable={false}
      nodesConnectable={false}
    >
      <Background gap={24} size={1} color="#e4e4e7" />
      <Controls showInteractive={false} />
    </ReactFlow>
  );
}

export function TreeView(props: Props) {
  return (
    <ReactFlowProvider>
      <TreeViewInner {...props} />
    </ReactFlowProvider>
  );
}
