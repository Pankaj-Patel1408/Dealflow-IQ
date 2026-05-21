export type UserRole = 'sales' | 'developer';
export type PipelineStage = 'Lead' | 'Qualified' | 'Proposal Sent' | 'Negotiation' | 'Won' | 'Lost';
export type LeadSource = 'LinkedIn' | 'Referral' | 'Cold Outreach' | 'Inbound' | 'Other';
export type LossReason = 'Pricing' | 'Skill Mismatch' | 'Lost to Competition' | 'Delayed Decision' | 'Ghosted' | 'Other';
export type AvailabilityStatus = 'Free' | 'In Project' | 'Notice Period' | 'Unavailable';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  _id: string;
  text: string;
  author: { _id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface StageHistory {
  _id: string;
  stage: PipelineStage;
  changedBy?: { _id: string; name: string } | null;
  note?: string;
  createdAt: string;
}

export interface WonData {
  dealValue: number;
  successFactor: string;
  closedAt: string;
}

export interface LostData {
  reason: LossReason;
  closedAt: string;
}

export interface Lead {
  _id: string;
  clientName: string;
  company: string;
  contactEmail: string;
  contactPhone?: string;
  source: LeadSource;
  requirementSummary: string;
  skillTags: string[];
  estimatedDealValue: number;
  assignedTo?: { _id: string; name: string; email: string } | null;
  stage: PipelineStage;
  notes: Note[];
  stageHistory: StageHistory[];
  wonData?: WonData;
  lostData?: LostData;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Developer {
  _id: string;
  userId: { _id: string; name: string; email: string } | null;
  jobTitle: string;
  skills: string[];
  experienceYears: number;
  bio?: string;
  availability: AvailabilityStatus;
  availableFrom?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  activeLeads: number;
  conversionRate: number;
  wonLeads: number;
  lostLeads: number;
  stageDistribution: Record<string, number>;
  lossReasons: { reason: string; count: number }[];
  successFactors: { factor: string; count: number }[];
  inactiveLeads: Pick<Lead, '_id' | 'clientName' | 'company' | 'stage' | 'lastActivityAt'>[];
  developerAvailability: Record<string, number>;
}

export interface Credentials {
  email: string;
  password: string;
  token?: string;
}
