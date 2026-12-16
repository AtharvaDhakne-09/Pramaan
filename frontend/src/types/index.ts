export interface EvidenceItem {
  id: number;
  user_id: number;
  source_platform: string;
  category: string;
  title: string;
  description?: string;
  url?: string;
  verification_status: 'verified' | 'pending' | 'flagged';
  verified_at?: string;
  evidence_metadata?: Record<string, any>;
}

export interface VerifiedSkill {
  id: number;
  skill_name: string;
  domain: string;
  confidence_score: number; // 0-100
  evidence_count: number;
  evidence_ids: number[];
  strengths: string[];
  weak_areas: string[];
}

export interface GitHubStats {
  repo_name?: string;
  owner?: string;
  repo_url?: string;
  stars?: number;
  forks?: number;
  open_issues?: number;
  topics?: string[];
  languages?: Record<string, number>;
  user_commits?: number;
  total_commits?: number;
  additions?: number;
  deletions?: number;
  contribution_percentage?: number;
  is_top_contributor?: boolean;
}

export interface ProjectIntelligence {
  id: number;
  title: string;
  description?: string;
  repo_url?: string;
  technologies: string[];
  difficulty: string;
  architecture_notes?: string;
  innovation_score: number;
  documentation_rating: string;
  security_score: number;
  deployment_status: string;
  complexity_score: number;
  estimated_dev_hours: number;
  evidence_id?: number;
  ai_summary?: {
    analysis?: Record<string, any>;
    github_stats?: GitHubStats;
  };
}

export interface TimelineEvent {
  id: number;
  title: string;
  date_str: string;
  category: string;
  description?: string;
  impact_score: number;
  evidence_id?: number;
}

export interface ReputationSnapshot {
  id: number;
  month_year: string;
  reputation_score: number;
  trust_score: number;
  total_evidence_count: number;
}

export interface PublicPassportData {
  username: string;
  full_name: string;
  profile_photo?: string;
  country: string;
  bio?: string;
  college?: string;
  degree?: string;
  branch?: string;
  grad_year?: number;
  career_goal?: string;
  reputation_score: number;
  trust_score: number;
  learning_velocity: number;
  connected_platforms: string[];
  verified_skills: VerifiedSkill[];
  evidence_items: EvidenceItem[];
  projects: ProjectIntelligence[];
  timeline: TimelineEvent[];
  snapshots: ReputationSnapshot[];
}

export interface CandidateSummary {
  id: number;
  username: string;
  full_name: string;
  profile_photo?: string;
  college?: string;
  degree?: string;
  career_goal?: string;
  reputation_score: number;
  trust_score: number;
  verified_skills_count: number;
  top_skills: string[];
}
