"use client";

import { useState, useEffect } from "react";
import type { Match, Shot, Pass, PlayerAction } from "@/lib/types";

interface DataState<T> {
  data: T[] | null;
  loading: boolean;
  error: string | null;
}

function useJsonData<T>(path: string): DataState<T> {
  const [state, setState] = useState<DataState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    fetch(path)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status}`);
        return res.json();
      })
      .then((data: T[]) => setState({ data, loading: false, error: null }))
      .catch((err) =>
        setState({ data: null, loading: false, error: err.message })
      );
  }, [path]);

  return state;
}

export function useMatches() {
  return useJsonData<Match>("/data/matches.json");
}

export function useShots() {
  return useJsonData<Shot>("/data/shots.json");
}

export function usePasses() {
  return useJsonData<Pass>("/data/passes.json");
}

export function usePlayerActions() {
  return useJsonData<PlayerAction>("/data/player_actions.json");
}
