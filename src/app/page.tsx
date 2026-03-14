"use client";

import { useState, useMemo } from "react";
import { useMatches, useShots, usePasses, usePlayerActions } from "@/hooks/useData";
import MatchSelector from "@/components/MatchSelector";
import PlayerSelector from "@/components/PlayerSelector";
import ShotMap from "@/components/ShotMap";
import PassingNetwork from "@/components/PassingNetwork";
import PlayerHeatmap from "@/components/PlayerHeatmap";

export default function Dashboard() {
  const { data: matches, loading: loadingMatches } = useMatches();
  const { data: shots, loading: loadingShots } = useShots();
  const { data: passes, loading: loadingPasses } = usePasses();
  const { data: actions, loading: loadingActions } = usePlayerActions();

  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);

  const players = useMemo(() => {
    if (!actions) return [];
    const unique = [...new Set(actions.map((a) => a.player))];
    return unique.sort();
  }, [actions]);

  const loading = loadingMatches || loadingShots || loadingPasses || loadingActions;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-mint text-sm animate-pulse">Loading data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-bright text-2xl font-bold">
              The Invincibles Decoded
            </h1>
            <p className="text-muted text-sm mt-1">
              Arsenal 2003/04 — 49 games unbeaten
            </p>
          </div>
          <div className="flex gap-3">
            {matches && (
              <MatchSelector
                matches={matches}
                selectedMatchId={selectedMatchId}
                onChange={setSelectedMatchId}
              />
            )}
            <PlayerSelector
              players={players}
              selectedPlayer={selectedPlayer}
              onChange={setSelectedPlayer}
            />
          </div>
        </div>

        {/* Dashboard grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          {shots && (
            <ShotMap
              shots={shots}
              selectedMatchId={selectedMatchId}
              selectedPlayer={selectedPlayer}
            />
          )}
          {passes && (
            <PassingNetwork
              passes={passes}
              selectedMatchId={selectedMatchId}
            />
          )}
        </div>
        <div>
          {actions && (
            <PlayerHeatmap
              actions={actions}
              selectedPlayer={selectedPlayer}
              selectedMatchId={selectedMatchId}
            />
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-muted/50 text-xs">
          Data from{" "}
          <a
            href="https://github.com/statsbomb/open-data"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mint/50 hover:text-mint transition-colors"
          >
            StatsBomb Open Data
          </a>
          {" "}· Built by{" "}
          <a
            href="https://github.com/Dazaman"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mint/50 hover:text-mint transition-colors"
          >
            Danial Azam
          </a>
        </div>
      </div>
    </div>
  );
}
