export interface Word {
  id: string;
  term: string;
  definition: string;
  category?: string;
  learned?: boolean;
  score?: number;
}

export type GameState = 'UPLOAD' | 'PLAYING' | 'RESULTS';
