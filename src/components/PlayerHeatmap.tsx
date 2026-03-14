"use client";

import { useMemo } from "react";
import * as d3 from "d3";
import Pitch, { PITCH_LENGTH, PITCH_WIDTH } from "./Pitch";
import type { PlayerAction } from "@/lib/types";

interface PlayerHeatmapProps {
  actions: PlayerAction[];
  selectedPlayer: string | null;
  selectedMatchId: number | null;
}

const BINS_X = 24;
const BINS_Y = 16;
const BIN_WIDTH = PITCH_LENGTH / BINS_X;
const BIN_HEIGHT = PITCH_WIDTH / BINS_Y;

export default function PlayerHeatmap({
  actions,
  selectedPlayer,
  selectedMatchId,
}: PlayerHeatmapProps) {
  const bins = useMemo(() => {
    const filtered = actions.filter((a) => {
      if (selectedPlayer !== null && a.player !== selectedPlayer) return false;
      if (selectedMatchId !== null && a.match_id !== selectedMatchId) return false;
      return true;
    });

    const grid: number[][] = Array.from({ length: BINS_X }, () =>
      Array(BINS_Y).fill(0)
    );

    filtered.forEach((a) => {
      const bx = Math.min(Math.floor(a.x / BIN_WIDTH), BINS_X - 1);
      const by = Math.min(Math.floor(a.y / BIN_HEIGHT), BINS_Y - 1);
      grid[bx][by]++;
    });

    const rects: { x: number; y: number; count: number }[] = [];
    let maxCount = 0;
    for (let i = 0; i < BINS_X; i++) {
      for (let j = 0; j < BINS_Y; j++) {
        if (grid[i][j] > 0) {
          rects.push({ x: i * BIN_WIDTH, y: j * BIN_HEIGHT, count: grid[i][j] });
          maxCount = Math.max(maxCount, grid[i][j]);
        }
      }
    }

    return { rects, maxCount };
  }, [actions, selectedPlayer, selectedMatchId]);

  const colorScale = d3
    .scaleSequential(d3.interpolateRgb("rgba(110, 231, 183, 0)", "#6EE7B7"))
    .domain([0, bins.maxCount || 1]);

  return (
    <div className="bg-ocean-surface rounded-lg p-3">
      <h3 className="text-mint text-xs font-semibold uppercase tracking-widest mb-3">
        Player Heatmap
        {selectedPlayer && (
          <span className="text-bright ml-2 normal-case tracking-normal">
            — {selectedPlayer}
          </span>
        )}
      </h3>
      {!selectedPlayer ? (
        <div className="flex items-center justify-center h-36 text-muted text-sm">
          Select a player to view heatmap
        </div>
      ) : (
        <Pitch half="full">
          {bins.rects.map((bin, i) => (
            <rect
              key={i}
              x={bin.x}
              y={bin.y}
              width={BIN_WIDTH}
              height={BIN_HEIGHT}
              fill={colorScale(bin.count)}
              rx={0.5}
            />
          ))}
        </Pitch>
      )}
    </div>
  );
}
