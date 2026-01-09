export type Language = 'en' | 'tr';

export type SearchMode = 
  | 'movie' 
  | 'series' 
  | 'series_analysis' 
  | 'actor' 
  | 'director' 
  | 'mvp' 
  | 'analysis' 
  | 'comparison' 
  | 'abstract' 
  | 'lyrics' 
  | 'import';

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface VibeMetrics {
  pace: number;
  dialogue: number;
  screenplay: number;
  cinematography: number;
}

export interface CriticalMetrics {
  substance: number;
  characters: number;
  acting: number;
  direction: number;
  technical: number;
  impact: number;
}

export interface MVP {
  name: string;
  role: string;
  reason: string;
}

export interface MovieImages {
  poster?: string;
  backdrop?: string;
}

export interface MovieRecommendation {
  title: string;
  year: string;
  director: string;
  cast: string[]; // Top 3
  connection: string; // Ebert-style commentary
  deal_breaker: string;
  mvp: MVP;
  metrics: VibeMetrics;
  critical_metrics: CriticalMetrics;
  images?: MovieImages; // Populated by TMDB
  media_type?: 'movie' | 'tv'; // Distinguish between Movie and TV Series
}

export interface ComparisonMetric {
  category: string;
  question: string;
  winner: 'A' | 'B' | 'Tie';
  value: number; // 1-10 scale magnitude
}

export interface ComparisonResult {
  movieA: string;
  movieB: string;
  metrics: ComparisonMetric[];
  verdict: string;
}

export interface RecommendationResponse {
  recommendations: MovieRecommendation[];
  comparison: ComparisonResult | null;
}