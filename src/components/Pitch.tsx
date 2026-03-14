"use client";

import { useRef, useEffect, type ReactNode } from "react";
import * as d3 from "d3";

interface PitchProps {
  half?: "full" | "attacking";
  children?: ReactNode;
  className?: string;
}

const PITCH_LENGTH = 120;
const PITCH_WIDTH = 80;
const PENALTY_AREA_LENGTH = 18;
const PENALTY_AREA_WIDTH = 44;
const GOAL_AREA_LENGTH = 6;
const GOAL_AREA_WIDTH = 20;
const PENALTY_SPOT = 12;
const CENTRE_CIRCLE_RADIUS = 10;
const CORNER_ARC_RADIUS = 1;
const GOAL_WIDTH = 8;
const PADDING = 4;

export default function Pitch({ half = "full", children, className }: PitchProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const xMin = half === "attacking" ? 60 : 0;
  const xMax = PITCH_LENGTH;
  const viewWidth = xMax - xMin + PADDING * 2;
  const viewHeight = PITCH_WIDTH + PADDING * 2;

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll(".pitch-markings").remove();

    const g = svg.append("g")
      .attr("class", "pitch-markings")
      .attr("transform", `translate(${PADDING - xMin}, ${PADDING})`);

    const strokeColor = "#6EE7B7";
    const strokeOpacity = 0.25;
    const strokeWidth = 0.5;

    const line = (x1: number, y1: number, x2: number, y2: number) =>
      g.append("line")
        .attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2)
        .attr("stroke", strokeColor).attr("stroke-opacity", strokeOpacity)
        .attr("stroke-width", strokeWidth);

    const rect = (x: number, y: number, w: number, h: number) =>
      g.append("rect")
        .attr("x", x).attr("y", y).attr("width", w).attr("height", h)
        .attr("fill", "none")
        .attr("stroke", strokeColor).attr("stroke-opacity", strokeOpacity)
        .attr("stroke-width", strokeWidth);

    // Pitch outline
    rect(0, 0, PITCH_LENGTH, PITCH_WIDTH);

    // Halfway line
    if (half === "full") {
      line(60, 0, 60, PITCH_WIDTH);
    }

    // Centre circle
    if (half === "full") {
      g.append("circle")
        .attr("cx", 60).attr("cy", 40)
        .attr("r", CENTRE_CIRCLE_RADIUS)
        .attr("fill", "none")
        .attr("stroke", strokeColor).attr("stroke-opacity", strokeOpacity)
        .attr("stroke-width", strokeWidth);
      g.append("circle")
        .attr("cx", 60).attr("cy", 40).attr("r", 0.5)
        .attr("fill", strokeColor).attr("fill-opacity", strokeOpacity);
    }

    // Left penalty area
    if (half === "full") {
      const paY = (PITCH_WIDTH - PENALTY_AREA_WIDTH) / 2;
      rect(0, paY, PENALTY_AREA_LENGTH, PENALTY_AREA_WIDTH);
      const gaY = (PITCH_WIDTH - GOAL_AREA_WIDTH) / 2;
      rect(0, gaY, GOAL_AREA_LENGTH, GOAL_AREA_WIDTH);
      g.append("circle")
        .attr("cx", PENALTY_SPOT).attr("cy", 40).attr("r", 0.5)
        .attr("fill", strokeColor).attr("fill-opacity", strokeOpacity);
    }

    // Right penalty area
    const rpaY = (PITCH_WIDTH - PENALTY_AREA_WIDTH) / 2;
    rect(PITCH_LENGTH - PENALTY_AREA_LENGTH, rpaY, PENALTY_AREA_LENGTH, PENALTY_AREA_WIDTH);
    const rgaY = (PITCH_WIDTH - GOAL_AREA_WIDTH) / 2;
    rect(PITCH_LENGTH - GOAL_AREA_LENGTH, rgaY, GOAL_AREA_LENGTH, GOAL_AREA_WIDTH);
    g.append("circle")
      .attr("cx", PITCH_LENGTH - PENALTY_SPOT).attr("cy", 40).attr("r", 0.5)
      .attr("fill", strokeColor).attr("fill-opacity", strokeOpacity);

    // Goals
    const goalY = (PITCH_WIDTH - GOAL_WIDTH) / 2;
    if (half === "full") {
      rect(-2, goalY, 2, GOAL_WIDTH);
    }
    rect(PITCH_LENGTH, goalY, 2, GOAL_WIDTH);

  }, [half, xMin]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      className={className}
      preserveAspectRatio="xMidYMid meet"
      style={{ width: "100%", maxHeight: half === "attacking" ? "400px" : "320px" }}
    >
      <g transform={`translate(${PADDING - xMin}, ${PADDING})`}>
        {children}
      </g>
    </svg>
  );
}

export { PITCH_LENGTH, PITCH_WIDTH, PADDING };
