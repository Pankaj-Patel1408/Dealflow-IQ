import mongoose, { Document, Model, Types } from 'mongoose';
import { PipelineStage, LeadSource, LossReason } from '../types/index.js';

export const PIPELINE_STAGES: PipelineStage[] = [
  'Lead', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost',
];

export const LOSS_REASONS: LossReason[] = [
  'Pricing', 'Skill Mismatch', 'Lost to Competition', 'Delayed Decision', 'Ghosted', 'Other',
];

export interface INoteSubdoc {
  _id: Types.ObjectId;
  text: string;
  author: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStageHistorySubdoc {
  _id: Types.ObjectId;
  stage: PipelineStage;
  changedBy?: Types.ObjectId;
  note?: string;
  createdAt: Date;
}

export interface ILeadDocument extends Document {
  clientName: string;
  company: string;
  contactEmail: string;
  contactPhone?: string;
  source: LeadSource;
  requirementSummary: string;
  skillTags: string[];
  estimatedDealValue: number;
  assignedTo?: Types.ObjectId;
  stage: PipelineStage;
  notes: INoteSubdoc[];
  stageHistory: IStageHistorySubdoc[];
  wonData?: {
    dealValue: number;
    successFactor: string;
    closedAt: Date;
  };
  lostData?: {
    reason: LossReason;
    closedAt: Date;
  };
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new mongoose.Schema<INoteSubdoc>(
  {
    text: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const stageHistorySchema = new mongoose.Schema<IStageHistorySubdoc>(
  {
    stage: { type: String, enum: PIPELINE_STAGES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String },
  },
  { timestamps: true }
);

const leadSchema = new mongoose.Schema<ILeadDocument>(
  {
    clientName: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true, lowercase: true },
    contactPhone: { type: String, trim: true },
    source: { type: String, enum: ['LinkedIn', 'Referral', 'Cold Outreach', 'Inbound', 'Other'] as LeadSource[], required: true },
    requirementSummary: { type: String, required: true },
    skillTags: [{ type: String, trim: true }],
    estimatedDealValue: { type: Number, default: 0 },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    stage: { type: String, enum: PIPELINE_STAGES, default: 'Lead' },
    notes: [noteSchema],
    stageHistory: [stageHistorySchema],
    wonData: {
      dealValue: { type: Number },
      successFactor: { type: String },
      closedAt: { type: Date },
    },
    lostData: {
      reason: { type: String, enum: LOSS_REASONS },
      closedAt: { type: Date },
    },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

leadSchema.pre('save', function (next) {
  if (this.isModified('notes') || this.isModified('stage')) {
    this.lastActivityAt = new Date();
  }
  next();
});

const Lead: Model<ILeadDocument> = mongoose.model<ILeadDocument>('Lead', leadSchema);
export default Lead;
