
export type Lane = -1 | 0 | 1; // Left, Center, Right

export interface Obstacle {
  id: number;
  lane: Lane;
  z: number; // 0 to 100 (percentage of road depth)
  type: 'CAR' | 'BARRIER' | 'COIN';
  color: string;
}

export type GameStatus = 'START' | 'PLAYING' | 'GAMEOVER' | 'PAUSED';

export interface GameState {
  status: GameStatus;
  score: number;
  coins: number;
  speed: number;
  playerLane: Lane;
  obstacles: Obstacle[];
  aiComment?: string;
}
