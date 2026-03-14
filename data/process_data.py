"""
Fetch Arsenal 2003/04 Invincibles season data from StatsBomb open data
and process into JSON files for the dashboard.

Usage: python process_data.py
Output: ../public/data/{matches,shots,passes,player_actions}.json
"""

import json
import os
from pathlib import Path

import pandas as pd
from statsbombpy import sb

OUTPUT_DIR = Path(__file__).parent.parent / "public" / "data"
COMPETITION_ID = 2  # Premier League
SEASON_ID = 44       # 2003/2004 season

ARSENAL = "Arsenal"

# StatsBomb event types to include in player_actions
ACTION_TYPES = {"Pass", "Shot", "Carry", "Dribble", "Ball Receipt*", "Clearance", "Interception"}


def safe_str(val, default="Unknown") -> str:
    """Extract string from a value that may be a dict (raw API) or string (flattened)."""
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return default
    if isinstance(val, dict):
        return val.get("name", default)
    return str(val)


def fetch_matches() -> pd.DataFrame:
    """Fetch all Arsenal 2003/04 PL matches."""
    matches = sb.matches(competition_id=COMPETITION_ID, season_id=SEASON_ID)
    # Filter to matches involving Arsenal
    arsenal_matches = matches[
        (matches["home_team"] == ARSENAL) | (matches["away_team"] == ARSENAL)
    ].copy()
    return arsenal_matches


def process_matches(matches: pd.DataFrame) -> list[dict]:
    """Transform matches into the output schema."""
    result = []
    for _, row in matches.iterrows():
        result.append({
            "match_id": int(row["match_id"]),
            "date": str(row["match_date"]),
            "home_team": row["home_team"],
            "away_team": row["away_team"],
            "home_score": int(row["home_score"]),
            "away_score": int(row["away_score"]),
            "arsenal_home": row["home_team"] == ARSENAL,
        })
    return sorted(result, key=lambda x: x["date"])


def process_events(matches: pd.DataFrame) -> tuple[list[dict], list[dict], list[dict]]:
    """Process all match events into shots, passes, and player_actions."""
    all_shots = []
    all_passes = []
    all_actions = []

    for match_id in matches["match_id"]:
        events = sb.events(match_id=int(match_id))

        # Filter to Arsenal events
        arsenal_events = events[events["team"] == ARSENAL]

        # Shots
        shots = arsenal_events[arsenal_events["type"] == "Shot"]
        for _, shot in shots.iterrows():
            loc = shot.get("location", [None, None])
            if loc is None or not isinstance(loc, list) or len(loc) < 2:
                continue
            all_shots.append({
                "id": str(shot["id"]),
                "match_id": int(match_id),
                "player": safe_str(shot["player"]),
                "minute": int(shot["minute"]),
                "x": float(loc[0]),
                "y": float(loc[1]),
                "xg": float(shot.get("shot_statsbomb_xg", 0)),
                "outcome": safe_str(shot.get("shot_outcome"), "Unknown"),
                "body_part": safe_str(shot.get("shot_body_part"), "Unknown"),
                "technique": safe_str(shot.get("shot_technique"), "Unknown"),
            })

        # Passes
        passes = arsenal_events[arsenal_events["type"] == "Pass"]
        for _, p in passes.iterrows():
            loc = p.get("location", [None, None])
            end_loc = p.get("pass_end_location", [None, None])
            if loc is None or end_loc is None:
                continue
            if not isinstance(loc, list) or not isinstance(end_loc, list):
                continue
            if len(loc) < 2 or len(end_loc) < 2:
                continue
            outcome = p.get("pass_outcome", "Complete")
            # StatsBomb: if pass_outcome is NaN, the pass was complete
            if pd.isna(outcome) if not isinstance(outcome, dict) else False:
                outcome = "Complete"
            else:
                outcome = safe_str(outcome, "Complete")
            all_passes.append({
                "id": str(p["id"]),
                "match_id": int(match_id),
                "passer": safe_str(p["player"]),
                "receiver": safe_str(p.get("pass_recipient"), "Unknown"),
                "start_x": float(loc[0]),
                "start_y": float(loc[1]),
                "end_x": float(end_loc[0]),
                "end_y": float(end_loc[1]),
                "length": float(p.get("pass_length", 0)),
                "outcome": outcome,
            })

        # Player actions for heatmap
        for _, event in arsenal_events.iterrows():
            event_type = event["type"]
            # Map StatsBomb "Ball Receipt*" to "Ball Receipt"
            action_type = event_type.replace("*", "")
            if event_type not in ACTION_TYPES:
                continue
            loc = event.get("location", [None, None])
            if loc is None or not isinstance(loc, list) or len(loc) < 2:
                continue
            all_actions.append({
                "match_id": int(match_id),
                "player": safe_str(event["player"]),
                "action_type": action_type,
                "x": float(loc[0]),
                "y": float(loc[1]),
            })

    return all_shots, all_passes, all_actions


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    print("Fetching matches...")
    matches = fetch_matches()
    print(f"Found {len(matches)} Arsenal matches")

    print("Processing matches...")
    matches_json = process_matches(matches)

    print("Processing events (this may take a few minutes)...")
    shots, passes, actions = process_events(matches)

    print(f"Processed: {len(shots)} shots, {len(passes)} passes, {len(actions)} actions")

    # Write JSON files
    for filename, data in [
        ("matches.json", matches_json),
        ("shots.json", shots),
        ("passes.json", passes),
        ("player_actions.json", actions),
    ]:
        path = OUTPUT_DIR / filename
        with open(path, "w") as f:
            json.dump(data, f, indent=2)
        print(f"Wrote {path} ({len(data)} records)")

    print("Done!")


if __name__ == "__main__":
    main()
