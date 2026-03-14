"use client";

interface PlayerSelectorProps {
  players: string[];
  selectedPlayer: string | null;
  onChange: (player: string | null) => void;
}

export default function PlayerSelector({ players, selectedPlayer, onChange }: PlayerSelectorProps) {
  return (
    <select
      value={selectedPlayer ?? "all"}
      onChange={(e) => onChange(e.target.value === "all" ? null : e.target.value)}
      className="bg-ocean-surface text-muted border border-ice/30 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-ice"
    >
      <option value="all">All Players</option>
      {players.map((player) => (
        <option key={player} value={player}>
          {player}
        </option>
      ))}
    </select>
  );
}
