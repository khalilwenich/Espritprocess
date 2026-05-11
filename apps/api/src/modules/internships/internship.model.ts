import mongoose, { Document, Schema, Types } from 'mongoose';

export type InternshipType = 'summer' | 'final_project' | 'mandatory';
export type InternshipStatus =
  | 'proposed'
  | 'pending_validation'
  | 'active'
  | 'completed'
  | 'cancelled';

export interface ICompanySupervisor {
  name: string;
  email: string;
  phone: string;
  position: string;
}

export interface IEvaluation {
  score: number;
  comments: string;
  submittedAt: Date;
}

export interface IInternship extends Document {
  student: Types.ObjectId;
  company: Types.ObjectId;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  type: InternshipType;
  status: InternshipStatus;
  pedagogicalSupervisor?: Types.ObjectId;
  companySupervisor: ICompanySupervisor;
  conventionUrl?: string;
  midTermEvaluation?: IEvaluation;
  finalReport?: { fileUrl: string; submittedAt: Date };
  finalEvaluation?: IEvaluation;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CompanySupervisorSchema = new Schema<ICompanySupervisor>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    position: { type: String },
  },
  { _id: false }
);

const EvaluationSchema = new Schema<IEvaluation>(
  {
    score: { type: Number, min: 0, max: 20 },
    comments: { type: String },
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const InternshipSchema = new Schema<IInternship>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    type: { type: String, enum: ['summer', 'final_project', 'mandatory'], required: true },
    status: {
      type: String,
      enum: ['proposed', 'pending_validation', 'active', 'completed', 'cancelled'],
      default: 'proposed',
    },
    pedagogicalSupervisor: { type: Schema.Types.ObjectId, ref: 'User' },
    companySupervisor: { type: CompanySupervisorSchema, required: true },
    conventionUrl: { type: String },
    midTermEvaluation: { type: EvaluationSchema },
    finalReport: {
      fileUrl: { type: String },
      submittedAt: { type: Date },
    },
    finalEvaluation: { type: EvaluationSchema },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

InternshipSchema.index({ student: 1, status: 1 });
InternshipSchema.index({ company: 1 });

export const Internship = mongoose.model<IInternship>('Internship', InternshipSchema);
