export interface TailorCvInput {
  jobDescription: string;
  cvText: string;
}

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
