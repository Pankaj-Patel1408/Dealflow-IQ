import { Request } from 'express';
import { Types } from 'mongoose';

export type UserRole = 'sales' | 'developer';
export type PipelineStage = 'Lead' | 'Qualified' | 'Proposal Sent' | 'Negotiation' | 'Won' | 'Lost';
export type LeadSource = 'LinkedIn' | 'Referral' | 'Cold Outreach' | 'Inbound' | 'Other';
export type LossReason = 'Pricing' | 'Skill Mismatch' | 'Lost to Competition' | 'Delayed Decision' | 'Ghosted' | 'Other';
export type AvailabilityStatus = 'Free' | 'In Project' | 'Notice Period' | 'Unavailable';

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

export interface INote {
  _id: Types.ObjectId;
  text: string;
  author: Types.ObjectId | IUser;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStageHistory {
  _id: Types.ObjectId;
  stage: PipelineStage;
  changedBy?: Types.ObjectId | IUser;
  note?: string;
  createdAt: Date;
}

export interface IWonData {
  dealValue: number;
  successFactor: string;
  closedAt: Date;
}

export interface ILostData {
  reason: LossReason;
  closedAt: Date;
}

export interface ILead {
  _id: Types.ObjectId;
  clientName: string;
  company: string;
  contactEmail: string;
  contactPhone?: string;
  source: LeadSource;
  requirementSummary: string;
  skillTags: string[];
  estimatedDealValue: number;
  assignedTo?: Types.ObjectId | IUser;
  stage: PipelineStage;
  notes: INote[];
  stageHistory: IStageHistory[];
  wonData?: IWonData;
  lostData?: ILostData;
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDeveloper {
  _id: Types.ObjectId;
  userId: Types.ObjectId | IUser;
  jobTitle: string;
  skills: string[];
  experienceYears: number;
  bio?: string;
  availability: AvailabilityStatus;
  availableFrom?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthRequest extends Request {
  user?: IUser;
}
