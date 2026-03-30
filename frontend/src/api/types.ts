export interface TailoredCv {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string | null;
  github: string | null;
  professional_summary: string;
  technical_skills: Record<string, string[]>;
  experience: TailoredExperience[];
  education: TailoredEducation[];
  additional: {
    courses: string[];
    languages: string[];
  };
}

export interface TailoredExperience {
  title: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface TailoredEducation {
  degree: string;
  institution: string;
  period: string;
  notes: string | null;
}

export interface TailoringNotes {
  changes_made: string[];
  match_score: number;
  match_explanation: string;
}

export interface TailorCvResult {
  tailored_cv: TailoredCv;
  tailoring_notes: TailoringNotes;
}

export interface RankingEntry {
  rank: number;
  /** 1-based slot in the Rank form (CV #1, CV #2, …); set by the API. */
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

export interface RankCvItem {
  id: string;
  content: string;
}
