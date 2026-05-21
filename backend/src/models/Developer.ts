import mongoose, { Document, Model, Types } from 'mongoose';
import { AvailabilityStatus } from '../types/index.js';

export const AVAILABILITY_STATUSES: AvailabilityStatus[] = [
  'Free', 'In Project', 'Notice Period', 'Unavailable',
];

export interface IDeveloperDocument extends Document {
  userId: Types.ObjectId;
  jobTitle: string;
  skills: string[];
  experienceYears: number;
  bio?: string;
  availability: AvailabilityStatus;
  availableFrom?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const developerSchema = new mongoose.Schema<IDeveloperDocument>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    jobTitle: { type: String, trim: true, default: 'Software Developer' },
    skills: [{ type: String, trim: true }],
    experienceYears: { type: Number, default: 0 },
    bio: { type: String, trim: true },
    availability: { type: String, enum: AVAILABILITY_STATUSES, default: 'Free' },
    availableFrom: { type: Date },
  },
  { timestamps: true }
);

const Developer: Model<IDeveloperDocument> = mongoose.model<IDeveloperDocument>('Developer', developerSchema);
export default Developer;
