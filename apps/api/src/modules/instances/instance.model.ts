import mongoose, { Document, Schema, Types } from 'mongoose';

export type InstanceStatus = 'in_progress' | 'awaiting_approval' | 'completed' | 'rejected' | 'cancelled';

export interface IHistoryEntry {
  stepOrder: number;
  actorId: Types.ObjectId;
  action: string;
  comment?: string;
  attachments?: string[];
  timestamp: Date;
}

export interface IAttachment {
  filename: string;
  url: string;
  mimeType: string;
  uploadedBy: Types.ObjectId;
  uploadedAt: Date;
}

export interface IGeneratedDocument {
  templateId: Types.ObjectId;
  fileUrl: string;
  generatedAt: Date;
}

export interface IProcedureInstance extends Document {
  procedure: Types.ObjectId;
  procedureVersion: number;
  initiatedBy: Types.ObjectId;
  subject?: Types.ObjectId;
  currentStepOrder: number;
  status: InstanceStatus;
  history: IHistoryEntry[];
  attachments: IAttachment[];
  generatedDocuments: IGeneratedDocument[];
  participants: Types.ObjectId[];
  dueDate?: Date;
  completedAt?: Date;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const HistoryEntrySchema = new Schema<IHistoryEntry>(
  {
    stepOrder: { type: Number, required: true },
    actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    comment: { type: String },
    attachments: [String],
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const AttachmentSchema = new Schema<IAttachment>(
  {
    filename: { type: String, required: true },
    url: { type: String, required: true },
    mimeType: { type: String, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const GeneratedDocumentSchema = new Schema<IGeneratedDocument>(
  {
    templateId: { type: Schema.Types.ObjectId, ref: 'DocumentTemplate', required: true },
    fileUrl: { type: String, required: true },
    generatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ProcedureInstanceSchema = new Schema<IProcedureInstance>(
  {
    procedure: { type: Schema.Types.ObjectId, ref: 'Procedure', required: true },
    procedureVersion: { type: Number, required: true },
    initiatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: Schema.Types.ObjectId, ref: 'User' },
    currentStepOrder: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ['in_progress', 'awaiting_approval', 'completed', 'rejected', 'cancelled'],
      default: 'in_progress',
    },
    history: [HistoryEntrySchema],
    attachments: [AttachmentSchema],
    generatedDocuments: [GeneratedDocumentSchema],
    participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    dueDate: { type: Date },
    completedAt: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ProcedureInstanceSchema.index({ initiatedBy: 1, status: 1 });
ProcedureInstanceSchema.index({ procedure: 1 });
ProcedureInstanceSchema.index({ status: 1 });

export const ProcedureInstance = mongoose.model<IProcedureInstance>(
  'ProcedureInstance',
  ProcedureInstanceSchema
);
