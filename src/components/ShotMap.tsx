"use client";

import { useState } from "react";
import * as d3 from "d3";
import Pitch from "./Pitch";
import type { Shot } from "@/lib/types";

interface ShotMapProps {
  shots: Shot[];
  selectedMatchId: number | null;
  selectedPlayer: string | null;
}

export default function ShotMap({ shots, selectedMatchId, selectedPlayer }: ShotMapProps) {
  const [tooltip, setTooltip] = useState<{
    shot: Shot;
    x: number;
    y: number;
  } | null>(null);

  const filtered = shots.filter((s) => {
    if (selectedMatchId !== null && s.match_id !== selectedMatchId) return false;
    if (selectedPlayer !== null && s.player !== selectedPlayer) return false;
    return true;
  });

  const radiusScale = d3.scaleSqrt().domain([0, 1]).range([2, 12]);
  const opacityScale = d3.scaleLinear().domain([0, 1]).range([0.4, 0.9]);

  return (
    <div className="bg-ocean-surface rounded-lg p-3">
      <h3 className="text-mint text-xs font-semibold uppercase tracking-widest mb-3">
        Shot Map
      </h3>
      <div className="relative">
        <Pitch half="attacking">
          {filtered.map((shot) => (
            <circle
              key={shot.id}
              cx={shot.x}
              cy={shot.y}
              r={radiusScale(shot.xg)}
              fill={shot.outcome === "Goal" ? "#6EE7B7" : "#7DD3FC"}
              opacity={opacityScale(shot.xg)}
              className="cursor-pointer transition-opacity"
              onMouseEnter={(e) => {
                const svgRect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                if (svgRect) {
                  setTooltip({
                    shot,
                    x: e.clientX - svgRect.left,
                    y: e.clientY - svgRect.top,
                  });
                }
              }}
              onMouseLeave={() => setTooltip(null)}
            />
          ))}
        </Pitch>

        {tooltip && (
          <div
            className="absolute pointer-events-none bg-ocean border border-mint/20 rounded px-3 py-2 text-xs z-10"
            style={{ left: tooltip.x + 10, top: tooltip.y - 10 }}
          >
            <div className="text-bright font-semibold">{tooltip.shot.player}</div>
            <div className="text-muted">
              {tooltip.shot.minute}&apos; — {tooltip.shot.outcome}
            </div>
            <div className="text-mint">xG: {tooltip.shot.xg.toFixed(2)}</div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 mt-3 text-xs text-muted">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-mint" />
          Goal
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-ice" />
          No Goal
        </div>
        <div className="text-muted/60">Bubble size = xG</div>
      </div>
    </div>
  );
}
