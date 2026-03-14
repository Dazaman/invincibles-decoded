"use client";

import { useMemo, useState } from "react";
import * as d3 from "d3";
import Pitch from "./Pitch";
import type { Pass } from "@/lib/types";

interface PassingNetworkProps {
  passes: Pass[];
  selectedMatchId: number | null;
}

interface PlayerNode {
  name: string;
  shortName: string;
  avgX: number;
  avgY: number;
  passCount: number;
}

interface PassEdge {
  source: string;
  target: string;
  count: number;
}

function abbreviateName(name: string): string {
  const parts = name.split(" ");
  if (parts.length === 1) return name;
  return `${parts[0][0]}. ${parts[parts.length - 1]}`;
}

export default function PassingNetwork({ passes, selectedMatchId }: PassingNetworkProps) {
  const [hoveredPlayer, setHoveredPlayer] = useState<string | null>(null);

  const { nodes, edges, maxPasses, maxEdgeCount } = useMemo(() => {
    if (selectedMatchId === null) return { nodes: [], edges: [], maxPasses: 0, maxEdgeCount: 0 };

    const matchPasses = passes.filter(
      (p) => p.match_id === selectedMatchId && p.outcome === "Complete"
    );

    const playerPasses = d3.group(matchPasses, (p) => p.passer);
    const nodes: PlayerNode[] = [];
    playerPasses.forEach((playerPassList, name) => {
      nodes.push({
        name,
        shortName: abbreviateName(name),
        avgX: d3.mean(playerPassList, (p) => p.start_x) ?? 0,
        avgY: d3.mean(playerPassList, (p) => p.start_y) ?? 0,
        passCount: playerPassList.length,
      });
    });

    const edgeMap = new Map<string, number>();
    matchPasses.forEach((p) => {
      const [a, b] = [p.passer, p.receiver].sort();
      const key = `${a}|||${b}`;
      edgeMap.set(key, (edgeMap.get(key) || 0) + 1);
    });

    const edges: PassEdge[] = [];
    edgeMap.forEach((count, key) => {
      if (count < 4) return;
      const [source, target] = key.split("|||");
      edges.push({ source, target, count });
    });

    const maxPasses = d3.max(nodes, (n) => n.passCount) ?? 1;
    const maxEdgeCount = d3.max(edges, (e) => e.count) ?? 1;

    return { nodes, edges, maxPasses, maxEdgeCount };
  }, [passes, selectedMatchId]);

  const nodeRadiusScale = d3.scaleSqrt().domain([0, maxPasses]).range([3, 10]);
  const edgeWidthScale = d3.scaleLinear().domain([4, maxEdgeCount]).range([0.5, 4]);

  return (
    <div className="bg-ocean-surface rounded-lg p-3">
      <h3 className="text-mint text-xs font-semibold uppercase tracking-widest mb-3">
        Passing Network
      </h3>
      {selectedMatchId === null ? (
        <div className="flex items-center justify-center h-[280px] text-muted text-sm">
          Select a match to view passing network
        </div>
      ) : (
        <Pitch half="full">
          {edges.map((edge) => {
            const sourceNode = nodes.find((n) => n.name === edge.source);
            const targetNode = nodes.find((n) => n.name === edge.target);
            if (!sourceNode || !targetNode) return null;
            const isHighlighted =
              hoveredPlayer === null ||
              hoveredPlayer === edge.source ||
              hoveredPlayer === edge.target;
            return (
              <line
                key={`${edge.source}-${edge.target}`}
                x1={sourceNode.avgX}
                y1={sourceNode.avgY}
                x2={targetNode.avgX}
                y2={targetNode.avgY}
                stroke="#6EE7B7"
                strokeWidth={edgeWidthScale(edge.count)}
                strokeOpacity={isHighlighted ? 0.5 : 0.08}
              />
            );
          })}
          {nodes.map((node) => {
            const isHighlighted = hoveredPlayer === null || hoveredPlayer === node.name;
            return (
              <g
                key={node.name}
                onMouseEnter={() => setHoveredPlayer(node.name)}
                onMouseLeave={() => setHoveredPlayer(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={node.avgX}
                  cy={node.avgY}
                  r={nodeRadiusScale(node.passCount)}
                  fill="#6EE7B7"
                  fillOpacity={isHighlighted ? 0.8 : 0.2}
                  stroke="#6EE7B7"
                  strokeWidth={0.5}
                  strokeOpacity={0.6}
                />
                <text
                  x={node.avgX}
                  y={node.avgY - nodeRadiusScale(node.passCount) - 2}
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize={2.5}
                  opacity={isHighlighted ? 0.9 : 0.3}
                >
                  {node.shortName}
                </text>
              </g>
            );
          })}
        </Pitch>
      )}
    </div>
  );
}
