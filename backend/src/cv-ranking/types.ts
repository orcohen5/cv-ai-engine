/** One CV in a batch ranking request. */
export interface RankCvItem {
  id: string;
  content: string;
}

export interface RankCvsInput {
  jobDescription: string;
  cvs: RankCvItem[];
}

export interface RankingEntry {
  rank: number;
  /** 1-based index matching the CV slot in the request (CV #1, CV #2, …). */
  cv_slot?: number;
  candidate_name: string;
  score: number;
  strengths: string[];
  weaknesses: string[];
  summary: string;
}

export interface RankCvsAnalysis {
  total_candidates: number;
  average_score: number;
  job_description_summary: string;
  key_requirements: string[];
  recommendation: string;
}

export interface RankCvsResult {
  rankings: RankingEntry[];
  analysis: RankCvsAnalysis;
}

/** Alias for API-style naming. */
export type RankCvsRequest = RankCvsInput;

/** Alias for API-style naming. */
export type RankCvsResponse = RankCvsResult;
