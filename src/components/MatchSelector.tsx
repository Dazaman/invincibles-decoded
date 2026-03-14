"use client";

import type { Match } from "@/lib/types";

interface MatchSelectorProps {
  matches: Match[];
  selectedMatchId: number | null;
  onChange: (matchId: number | null) => void;
}

function formatMatch(match: Match): string {
  const opponent = match.arsenal_home ? match.away_team : match.home_team;
  const venue = match.arsenal_home ? "H" : "A";
  const arsenalScore = match.arsenal_home ? match.home_score : match.away_score;
  const opponentScore = match.arsenal_home ? match.away_score : match.home_score;
  const date = new Date(match.date);
  const monthDay = date.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
  return `vs ${opponent} (${venue}) ${arsenalScore}-${opponentScore} — ${monthDay}`;
}

export default function MatchSelector({ matches, selectedMatchId, onChange }: MatchSelectorProps) {
  return (
    <select
      value={selectedMatchId ?? "all"}
      onChange={(e) => onChange(e.target.value === "all" ? null : Number(e.target.value))}
      className="bg-ocean-surface text-muted border border-mint/30 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-mint"
    >
      <option value="all">All Matches</option>
      {matches.map((match) => (
        <option key={match.match_id} value={match.match_id}>
          {formatMatch(match)}
        </option>
      ))}
    </select>
  );
}
