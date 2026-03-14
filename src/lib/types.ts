export interface Match {
  match_id: number;
  date: string;
  home_team: string;
  away_team: string;
  home_score: number;
  away_score: number;
  arsenal_home: boolean;
}

export interface Shot {
  id: string;
  match_id: number;
  player: string;
  minute: number;
  x: number;
  y: number;
  xg: number;
  outcome: string;
  body_part: string;
  technique: string;
}

export interface Pass {
  id: string;
  match_id: number;
  passer: string;
  receiver: string;
  start_x: number;
  start_y: number;
  end_x: number;
  end_y: number;
  length: number;
  outcome: string;
}

export interface PlayerAction {
  match_id: number;
  player: string;
  action_type: string;
  x: number;
  y: number;
}
